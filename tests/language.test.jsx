import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import App from '../src/App.jsx';
import { setLanguage } from '../src/i18n/index.js';

// Tests du changement de langue dans le vrai jeu : la liste des langues dans les réglages,
// le clic sur une langue, et la langue gardée dans la sauvegarde.

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// jsdom ne sait pas jouer de son
window.HTMLMediaElement.prototype.play = () => Promise.resolve();
window.HTMLMediaElement.prototype.pause = () => {};

let root = null;

async function renderApp() {
    const div = document.createElement('div');
    document.body.appendChild(div);
    root = createRoot(div);
    await act(async () => {
        root.render(<App />);
    });
}

function findButton(text) {
    return [...document.querySelectorAll('button')].find((button) => button.textContent === text);
}

function pageText() {
    return document.body.textContent;
}

beforeEach(() => {
    localStorage.clear();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(async () => {
    if (root) {
        await act(async () => root.unmount());
        root = null;
    }
    document.body.innerHTML = '';
    setLanguage('en');
    vi.restoreAllMocks();
});

describe('langue du jeu', () => {
    it('sans choix : le jeu est en anglais', async () => {
        await renderApp();

        expect(pageText()).toContain('Settings');
        expect(pageText()).not.toContain('Réglages');
    });

    it('les réglages montrent un bouton par langue', async () => {
        await renderApp();

        expect(findButton('English')).toBeDefined();
        expect(findButton('Français')).toBeDefined();
    });

    it('cliquer sur Français : tout le jeu passe en français et le choix est sauvegardé', async () => {
        await renderApp();

        await act(async () => findButton('Français').click());

        expect(localStorage.getItem('heroLanguage_v1')).toBe('fr');
        expect(pageText()).toContain('Réglages');
        expect(pageText()).toContain('Thèmes et cosmétiques');
        expect(pageText()).not.toContain('Settings');
    });

    it('langue sauvegardée : le jeu démarre directement en français', async () => {
        localStorage.setItem('heroLanguage_v1', 'fr');

        await renderApp();

        expect(pageText()).toContain('Réglages');
        expect(document.querySelector('[aria-label="Plein écran"]')).not.toBeNull();
    });

    it('revenir en anglais marche aussi', async () => {
        localStorage.setItem('heroLanguage_v1', 'fr');
        await renderApp();

        await act(async () => findButton('English').click());

        expect(localStorage.getItem('heroLanguage_v1')).toBe('en');
        expect(pageText()).toContain('Settings');
    });

    it('fermer le rapport de bug referme la fenêtre', async () => {
        await renderApp();
        await act(async () => document.querySelector('svg.lucide-bug').closest('button').click());

        expect(pageText()).toContain('Discovered a bug?');
        await act(async () => findButton('Close').click());
        expect(pageText()).not.toContain('Discovered a bug?');
    });
});
