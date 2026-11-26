import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import BugReportModal from '../src/components/modals/BugReportModal.jsx';
import {
    buildReportForm,
    createBugReport,
    sendBugReport,
    isContactConfigured,
    getContact,
} from '../src/services/bugReport.js';
import { startErrorLog, stopErrorLog, getErrorLog } from '../src/services/errorLog.js';
import { exportAllSaves } from '../src/services/storage.js';
import { setNow } from '../src/services/clock.js';

// Tests du bug report (DEBT-15). On ne contacte jamais Discord : fetch est remplacé par un faux,
// et on regarde ce qui serait parti.

vi.mock('../src/config/bug-report.json', () => ({
    default: { contactName: 'Équipe test', webhookUrl: 'https://discord.test/api/webhooks/1/abc' },
}));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let root = null;

// Les fichiers joints au rapport : { 'report.txt': File, ... }
function attachedFiles(form) {
    const files = {};
    for (const [key, value] of form.entries()) {
        if (key.startsWith('files[')) files[value.name] = value;
    }
    return files;
}

function sentForm() {
    return fetch.mock.calls[0][1].body;
}

async function renderModal() {
    const div = document.createElement('div');
    document.body.appendChild(div);
    root = createRoot(div);
    await act(async () => root.render(<BugReportModal isOpen={true} onClose={() => {}} />));
}

function findButton(text) {
    return [...document.querySelectorAll('button')].find((button) => button.textContent === text);
}

// React n'écoute pas un simple changement de .value : on passe par le setter du navigateur
async function typeDescription(text) {
    const textarea = document.querySelector('textarea');
    const setValue = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
    await act(async () => {
        setValue.call(textarea, text);
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
    });
}

async function addScreenshot(file) {
    const input = document.querySelector('input[type="file"]');
    Object.defineProperty(input, 'files', { value: [file] });
    await act(async () => input.dispatchEvent(new Event('change', { bubbles: true })));
}

beforeEach(() => {
    localStorage.clear();
    setNow(Date.UTC(2026, 10, 23, 12));
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, status: 204 }));
});

afterEach(async () => {
    if (root) {
        await act(async () => root.unmount());
        root = null;
    }
    document.body.innerHTML = '';
    stopErrorLog();
    setNow(null);
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe('errorLog', () => {
    it('garde les console.error et console.warn, et les affiche quand même', () => {
        const shown = vi.spyOn(console, 'error').mockImplementation(() => {});
        vi.spyOn(console, 'warn').mockImplementation(() => {});
        startErrorLog();

        console.error('Sauvegarde cassée', new Error('boom'));
        console.warn('attention', { profil: 2 });

        expect(shown).toHaveBeenCalledWith('Sauvegarde cassée', expect.any(Error));
        expect(getErrorLog()).toContain('[2026-11-23T12:00:00.000Z] error: Sauvegarde cassée Error: boom');
        expect(getErrorLog()).toContain('warn: attention {"profil":2}');
    });

    it('garde aussi les plantages de la page', () => {
        startErrorLog();

        window.dispatchEvent(new ErrorEvent('error', { message: 'x is not defined' }));

        expect(getErrorLog()).toContain('crash: x is not defined');
    });

    it('garde seulement les 100 dernières lignes', () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        startErrorLog();

        for (let i = 1; i <= 105; i++) console.error(`erreur ${i}`);

        const lines = getErrorLog().split('\n');
        expect(lines).toHaveLength(100);
        expect(lines[0]).toContain('erreur 6');
    });

    it('stopErrorLog remet console comme avant', () => {
        const before = console.error;
        startErrorLog();
        stopErrorLog();

        expect(console.error).toBe(before);
        expect(getErrorLog()).toBe('');
    });
});

describe('le rapport', () => {
    it('contient la description et les infos pour retrouver le bug', async () => {
        localStorage.setItem('currentProfile_v1', '2');

        const form = buildReportForm({ description: 'Le boss ne meurt pas', withSave: false, withLogs: false });

        const message = JSON.parse(form.get('payload_json')).content;
        expect(message).toContain('Le boss ne meurt pas');
        expect(message).toContain('Date : 2026-11-23T12:00:00.000Z');
        expect(message).toContain('Version : ');
        expect(message).toContain('Langue : en');
        expect(message).toContain('Profil : 2');
        const files = attachedFiles(form);
        expect(Object.keys(files)).toEqual(['report.txt']);
        expect(await files['report.txt'].text()).toBe(message);
    });

    it('joint la save, les logs et les captures', async () => {
        localStorage.setItem('heroLanguage_v1', 'fr');
        vi.spyOn(console, 'error').mockImplementation(() => {});
        startErrorLog();
        console.error('boom');
        const capture = new File(['png'], 'capture.png', { type: 'image/png' });

        const files = attachedFiles(
            buildReportForm({ description: 'bug', screenshots: [capture], withSave: true, withLogs: true })
        );

        expect(Object.keys(files)).toEqual(['report.txt', 'save.json', 'logs.txt', 'capture.png']);
        const save = JSON.parse(await files['save.json'].text());
        expect(save).toEqual(exportAllSaves());
        expect(save.heroLanguage_v1).toBe('fr');
        expect(await files['logs.txt'].text()).toContain('error: boom');
    });

    it('sans erreur, logs.txt le dit', async () => {
        const files = attachedFiles(buildReportForm({ description: 'bug', withLogs: true }));

        expect(await files['logs.txt'].text()).toBe('Aucune erreur');
    });

    it('un message trop long est coupé pour Discord, report.txt garde tout', async () => {
        const long = 'a'.repeat(3000);

        const form = buildReportForm({ description: long });

        expect(JSON.parse(form.get('payload_json')).content).toHaveLength(1900);
        expect(await attachedFiles(form)['report.txt'].text()).toContain(long);
    });

    it('createBugReport prend l heure de clock.js, comme le reste du jeu (ADR 0003)', () => {
        const report = createBugReport('écran bloqué', { language: 'fr', profile: 2 });

        expect(report.sentAt).toBe('2026-11-23T12:00:00.000Z');
    });
});

describe('envoi (fetch remplacé par un faux)', () => {
    it('envoie le rapport en POST au webhook du contact', async () => {
        await sendBugReport({ description: 'bug', withSave: true, withLogs: true });

        expect(fetch).toHaveBeenCalledTimes(1);
        const [url, options] = fetch.mock.calls[0];
        expect(url).toBe('https://discord.test/api/webhooks/1/abc');
        expect(options.method).toBe('POST');
        expect(Object.keys(attachedFiles(options.body))).toEqual(['report.txt', 'save.json', 'logs.txt']);
    });

    it('Discord refuse : erreur', async () => {
        fetch.mockResolvedValue({ ok: false, status: 400 });

        await expect(sendBugReport({ description: 'bug' })).rejects.toThrow('Envoi refusé (400)');
    });

    it('pas de contact configuré : erreur, et rien n est envoyé', async () => {
        const contact = { contactName: 'Personne', webhookUrl: '' };

        expect(isContactConfigured(contact)).toBe(false);
        await expect(sendBugReport({ description: 'bug' }, contact)).rejects.toThrow('Aucun contact configuré');
        expect(fetch).not.toHaveBeenCalled();
    });

    it('le contact vient de src/config/bug-report.json', () => {
        expect(getContact().contactName).toBe('Équipe test');
        expect(isContactConfigured()).toBe(true);
    });
});

describe('la popup', () => {
    it('Envoyer est grisé tant que la description est vide', async () => {
        await renderModal();
        expect(findButton('Send').disabled).toBe(true);

        await typeDescription('Le jeu plante');

        expect(findButton('Send').disabled).toBe(false);
    });

    it('envoie le rapport avec la capture, puis dit merci', async () => {
        await renderModal();
        await typeDescription('Le boss ne meurt pas');
        await addScreenshot(new File(['png'], 'boss.png', { type: 'image/png' }));
        expect(document.body.textContent).toContain('1/5 screenshots');

        await act(async () => findButton('Send').click());

        expect(JSON.parse(sentForm().get('payload_json')).content).toContain('Le boss ne meurt pas');
        expect(Object.keys(attachedFiles(sentForm()))).toContain('boss.png');
        expect(document.body.textContent).toContain('Thanks! Your report was sent.');
    });

    it('décocher la save et les logs : ils ne partent pas', async () => {
        await renderModal();
        await typeDescription('bug');
        for (const box of document.querySelectorAll('input[type="checkbox"]')) {
            await act(async () => box.click());
        }

        await act(async () => findButton('Send').click());

        expect(Object.keys(attachedFiles(sentForm()))).toEqual(['report.txt']);
    });

    it('envoi raté : message d erreur', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        fetch.mockRejectedValue(new Error('pas internet'));
        await renderModal();
        await typeDescription('bug');

        await act(async () => findButton('Send').click());

        expect(document.body.textContent).toContain('Sending failed. Try again later.');
    });

    it('montre à qui le rapport est envoyé', async () => {
        await renderModal();

        expect(document.body.textContent).toContain('Sent to: Équipe test');
    });
});
