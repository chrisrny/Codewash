import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import App from '../src/App.jsx';
import { setRandom } from '../src/services/random.js';
import { getReadingWord } from '../src/utils/gameUtils.js';
import {
    isSpeechAvailable,
    cleanSpokenText,
    isCorrectWord,
    startRecognition,
    stopRecognition,
} from '../src/services/speech.js';

// Tests du micro (DEBT-16). Le navigateur de test n'a pas de micro,
// donc on met un faux SpeechRecognition dans window.

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
window.HTMLMediaElement.prototype.play = () => Promise.resolve();
window.HTMLMediaElement.prototype.pause = () => {};

class FakeRecognition {
    constructor() {
        FakeRecognition.last = this;
    }
    start() {
        this.started = true;
        if (this.onstart) this.onstart();
    }
    stop() {
        this.stopped = true;
    }
}

let root = null;

async function renderApp() {
    const div = document.createElement('div');
    document.body.appendChild(div);
    root = createRoot(div);
    await act(async () => {
        root.render(<App />);
    });
}

async function click(text) {
    const button = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === text);
    await act(async () => button.click());
}

// Ce que le faux micro "entend"
async function say(text) {
    await act(async () => FakeRecognition.last.onresult({ results: [[{ transcript: text }]] }));
}

function readingMobHealth() {
    return JSON.parse(localStorage.getItem('heroSkills_v23_p1')).skills.reading.mobHealth;
}

function pageText() {
    return document.body.textContent;
}

beforeEach(() => {
    localStorage.clear();
    setRandom(() => 0);
    FakeRecognition.last = null;
    window.webkitSpeechRecognition = FakeRecognition;
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(async () => {
    if (root) {
        await act(async () => root.unmount());
        root = null;
    }
    document.body.innerHTML = '';
    delete window.webkitSpeechRecognition;
    setRandom(null);
    vi.restoreAllMocks();
});

describe('speech.js', () => {
    it('micro disponible avec webkitSpeechRecognition ou SpeechRecognition, sinon non', () => {
        expect(isSpeechAvailable()).toBe(true);

        delete window.webkitSpeechRecognition;
        expect(isSpeechAvailable()).toBe(false);

        window.SpeechRecognition = FakeRecognition;
        expect(isSpeechAvailable()).toBe(true);
        delete window.SpeechRecognition;
    });

    it('nettoie le texte entendu : majuscules, sans ponctuation', () => {
        expect(cleanSpokenText('Sun.')).toBe('SUN');
        expect(cleanSpokenText('hello, world!')).toBe('HELLO WORLD');
    });

    it('bon mot, ou un mot qui se dit pareil', () => {
        expect(isCorrectWord('SUN', 'SUN')).toBe(true);
        expect(isCorrectWord('SON', 'SUN')).toBe(true);
        expect(isCorrectWord('MOON', 'SUN')).toBe(false);
        expect(isCorrectWord('CAT', 'CAT')).toBe(true);
    });

    it('startRecognition règle la langue, lance le micro et renvoie le texte nettoyé', () => {
        const events = { onStart: vi.fn(), onEnd: vi.fn(), onError: vi.fn(), onText: vi.fn() };

        const recognition = startRecognition('fr-FR', events);
        recognition.onresult({ results: [[{ transcript: 'bonjour' }], [{ transcript: 'Soleil.' }]] });
        recognition.onerror({ error: 'no-speech' });

        expect(recognition.lang).toBe('fr-FR');
        expect(recognition.continuous).toBe(true);
        expect(events.onStart).toHaveBeenCalled();
        expect(events.onText).toHaveBeenCalledWith('SOLEIL');
        expect(events.onError).toHaveBeenCalledWith('no-speech');
    });

    it('startRecognition sans micro renvoie null', () => {
        delete window.webkitSpeechRecognition;

        expect(startRecognition('en-US', {})).toBe(null);
    });

    it('stopRecognition éteint le micro, et ne plante pas si stop() plante ou sans micro', () => {
        const recognition = new FakeRecognition();
        stopRecognition(recognition);
        expect(recognition.stopped).toBe(true);

        const broken = {
            stop: () => {
                throw new Error('déjà arrêté');
            },
        };
        expect(() => stopRecognition(broken)).not.toThrow();
        expect(() => stopRecognition(null)).not.toThrow();
    });

    it('si start() plante, le jeu ne plante pas', () => {
        window.webkitSpeechRecognition = class extends FakeRecognition {
            start() {
                throw new Error('déjà lancé');
            }
        };

        expect(() => startRecognition('en-US', {})).not.toThrow();
    });
});

describe('micro dans le jeu (caractérisation)', () => {
    it('lancer le combat de lecture allume le micro en anglais', async () => {
        await renderApp();

        await click('Enchant!');

        expect(FakeRecognition.last.started).toBe(true);
        expect(FakeRecognition.last.lang).toBe('en-US');
        expect(FakeRecognition.last.continuous).toBe(true);
        expect(pageText()).toContain('Listening...');
    });

    it('arrêter le micro affiche son état inactif', async () => {
        await renderApp();
        await click('Enchant!');
        const micButton = document.querySelector('button.border-red-500');

        await act(async () => micButton.click());

        expect(pageText()).toContain('Mic Off');
    });

    it('dire le bon mot (minuscules, avec un point) : le mob perd de la vie', async () => {
        await renderApp();
        await click('Enchant!');
        const before = readingMobHealth();

        await say(getReadingWord(1).toLowerCase() + '.');

        expect(readingMobHealth()).toBeLessThan(before);
    });

    it('dire un mauvais mot : le mot entendu s affiche et le mob garde sa vie', async () => {
        await renderApp();
        await click('Enchant!');
        const before = readingMobHealth();

        await say('banana');

        expect(pageText()).toContain('BANANA');
        expect(readingMobHealth()).toBe(before);
    });

    it('micro refusé par le navigateur : le jeu le dit', async () => {
        await renderApp();
        await click('Enchant!');

        await act(async () => FakeRecognition.last.onerror({ error: 'not-allowed' }));

        expect(pageText()).toContain('Mic permission denied');
    });

    it('pas de micro dans le navigateur : pas de crash, le bouton du micro le dit', async () => {
        delete window.webkitSpeechRecognition;
        await renderApp();
        await click('Enchant!');

        expect(FakeRecognition.last).toBe(null);
        await click('Tap to Speak');
        expect(pageText()).toContain('Mic not available');
    });
});

// DEBT-24 : le micro gardait le handleSuccessHit du début du combat.
// Contre un boss, un mauvais mot tuait le joueur au lieu de soigner le boss, et la mort n'enlevait pas de niveau.
describe('micro pendant un combat (DEBT-24)', () => {
    function saveReading(fields) {
        localStorage.setItem('heroSkills_v23_p1', JSON.stringify({ skills: { reading: fields } }));
    }

    it('mauvais mot contre un boss : le boss reprend toute sa vie et le joueur ne meurt pas', async () => {
        saveReading({ level: 20, xp: 0, difficulty: 1, mobHealth: 12, mobMaxHealth: 60 });
        await renderApp();
        await click('Enchant!');

        await say('banana');
        expect(readingMobHealth()).toBe(60);

        for (let i = 0; i < 10; i++) await say(`faux${i}`);
        expect(pageText()).not.toContain('YOU DIED');
    });

    it('mort au micro : la lecture perd un niveau, comme en maths', async () => {
        saveReading({ level: 5, xp: 0, difficulty: 1, mobHealth: 60, mobMaxHealth: 60 });
        await renderApp();
        await click('Enchant!');

        for (let i = 0; i < 10; i++) await say(`faux${i}`);

        const reading = JSON.parse(localStorage.getItem('heroSkills_v23_p1')).skills.reading;
        expect(pageText()).toContain('YOU DIED');
        expect(reading.level).toBe(4);
        expect(reading.lostLevel).toBe(true);
    });
});
