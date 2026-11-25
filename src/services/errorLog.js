// Garde les dernières erreurs du jeu, pour les joindre au bug report (DEBT-15).
// startErrorLog() est lancé une fois dans main.jsx.
import { now } from './clock';

const MAX_LINES = 100;
let lines = [];
let originalError = null;
let originalWarn = null;

function toText(value) {
    if (value instanceof Error) return value.stack || value.message;
    if (typeof value === 'object') {
        try {
            return JSON.stringify(value);
        } catch {
            return String(value);
        }
    }
    return String(value);
}

export function addErrorLine(type, values) {
    lines.push(`[${new Date(now()).toISOString()}] ${type}: ${values.map(toText).join(' ')}`);
    if (lines.length > MAX_LINES) lines.shift();
}

export function logError(error) {
    addErrorLine('error', [error]);
}

export function clearErrorLog() {
    lines = [];
}

function onCrash(event) {
    addErrorLine('crash', [event.message]);
}

function onPromiseCrash(event) {
    addErrorLine('crash', [event.reason]);
}

// console.error et console.warn marchent comme avant, mais on garde une copie
export function startErrorLog() {
    if (originalError) return;
    originalError = console.error;
    originalWarn = console.warn;
    console.error = (...values) => {
        addErrorLine('error', values);
        originalError(...values);
    };
    console.warn = (...values) => {
        addErrorLine('warn', values);
        originalWarn(...values);
    };
    window.addEventListener('error', onCrash);
    window.addEventListener('unhandledrejection', onPromiseCrash);
}

// Remet console comme avant et vide les logs (pour les tests)
export function stopErrorLog() {
    if (originalError) {
        console.error = originalError;
        console.warn = originalWarn;
        originalError = null;
        originalWarn = null;
    }
    window.removeEventListener('error', onCrash);
    window.removeEventListener('unhandledrejection', onPromiseCrash);
    lines = [];
}

export function getErrorLog() {
    return lines.join('\n');
}
