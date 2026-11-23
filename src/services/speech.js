// Le micro (reconnaissance vocale) passe par ici (DEBT-16).
// Chrome, Edge et Electron ont webkitSpeechRecognition. Firefox n'a pas de reconnaissance vocale :
// dans ce cas isSpeechAvailable() renvoie false et le jeu affiche un message.
import { HOMOPHONES } from '../constants/gameData';

function getRecognitionClass() {
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export function isSpeechAvailable() {
    return getRecognitionClass() !== null;
}

// "Sun." -> "SUN"
export function cleanSpokenText(text) {
    return text.toUpperCase().replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, '');
}

// Le bon mot, ou un mot qui se dit pareil (HOMOPHONES)
export function isCorrectWord(spoken, answer) {
    return spoken === answer || (HOMOPHONES[answer] || []).includes(spoken);
}

// Allume le micro. events = { onStart, onEnd, onError, onText }
// Renvoie le micro (pour l'éteindre avec stopRecognition), ou null s'il n'y a pas de micro.
export function startRecognition(lang, events) {
    const Recognition = getRecognitionClass();
    if (!Recognition) return null;

    const recognition = new Recognition();
    recognition.lang = lang;
    recognition.continuous = true;
    recognition.onstart = events.onStart;
    recognition.onend = events.onEnd;
    recognition.onerror = (event) => events.onError(event.error);
    recognition.onresult = (event) => {
        const last = event.results[event.results.length - 1];
        events.onText(cleanSpokenText(last[0].transcript));
    };

    try {
        recognition.start();
        console.log('[Speech Recognition] Start command issued');
    } catch (error) {
        console.error('[Speech Recognition] Failed to start:', error);
    }
    return recognition;
}

export function stopRecognition(recognition) {
    if (!recognition) return;
    try {
        recognition.stop();
        console.log('[Speech Recognition] Stopped');
    } catch (error) {
        console.warn('[Speech Recognition] Error stopping:', error);
    }
}
