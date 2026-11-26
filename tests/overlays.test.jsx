import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import App from '../src/App.jsx';
import { setRandom } from '../src/services/random.js';
import { setLanguage } from '../src/i18n/index.js';
import { Backdrop, LootBoxToast, DeathOverlay, LevelRestoredOverlay } from '../src/components/ui/GameOverlays.jsx';

// Tests des petits affichages d'App.jsx (DEBT-01, PR 3 du découpage) :
// le fond noir des menus et du combat, le toast des niveaux, YOU DIED et LEVEL RESTORED.

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
window.HTMLMediaElement.prototype.play = () => Promise.resolve();
window.HTMLMediaElement.prototype.pause = () => {};

class FakeRecognition {
    constructor() {
        FakeRecognition.last = this;
    }
    start() {
        if (this.onstart) this.onstart();
    }
    stop() {
        this.stopped = true;
    }
}

let root = null;

async function render(element) {
    const div = document.createElement('div');
    document.body.appendChild(div);
    root = createRoot(div);
    await act(async () => root.render(element));
}

async function click(element) {
    await act(async () => element.click());
}

function buttonWithText(text) {
    return [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === text);
}

// Les boutons du haut n'ont pas de texte, juste une icône lucide
function buttonWithIcon(name) {
    return document.querySelector(`svg.lucide-${name}`).closest('button');
}

function backdrops() {
    return document.querySelectorAll('div.fixed.inset-0.bg-black\\/50');
}

function pageText() {
    return document.body.textContent;
}

beforeEach(() => {
    localStorage.clear();
    setRandom(() => 0);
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

describe('dans le vrai jeu (caractérisation)', () => {
    it('sans menu ni combat : pas de fond noir', async () => {
        await render(<App />);

        expect(backdrops()).toHaveLength(0);
    });

    it('ouvrir les réglages met un fond noir, cliquer dessus les ferme', async () => {
        await render(<App />);

        await click(buttonWithIcon('settings'));
        expect(backdrops()).toHaveLength(1);

        await click(backdrops()[0]);
        expect(backdrops()).toHaveLength(0);
    });

    it('pareil pour les cosmétiques et le menu', async () => {
        await render(<App />);

        for (const icon of ['sparkles', 'menu']) {
            await click(buttonWithIcon(icon));
            expect(backdrops()).toHaveLength(1);

            await click(backdrops()[0]);
            expect(backdrops()).toHaveLength(0);
        }
    });

    it('pendant un combat, cliquer sur le fond noir arrête le combat et le micro', async () => {
        await render(<App />);
        await click(buttonWithText('Enchant!'));
        expect(backdrops()).toHaveLength(1);

        await click(backdrops()[0]);

        expect(backdrops()).toHaveLength(0);
        expect(FakeRecognition.last.stopped).toBe(true);
    });

    it('10 mauvaises réponses : écran YOU DIED', async () => {
        await render(<App />);
        await click(buttonWithText('Enchant!'));
        expect(pageText()).not.toContain('YOU DIED');

        for (let i = 0; i < 10; i++) {
            await act(async () => FakeRecognition.last.onresult({ results: [[{ transcript: `faux${i}` }]] }));
        }

        expect(pageText()).toContain('YOU DIED');
        expect(pageText()).toContain('Level -1');
        expect(pageText()).toContain('Take a moment to rest...');
    });
});

describe('les composants seuls', () => {
    it('Backdrop : cliquer appelle onClick, et en combat il prend tout l écran', async () => {
        const onClick = vi.fn();
        await render(<Backdrop fullScreen onClick={onClick} />);

        await click(backdrops()[0]);

        expect(onClick).toHaveBeenCalledTimes(1);
        expect(backdrops()[0].style.minWidth).toBe('100vw');
    });

    it('Backdrop d un menu : pas de style en plus', async () => {
        await render(<Backdrop onClick={() => {}} />);

        expect(backdrops()[0].getAttribute('style')).toBe(null);
    });

    it('LootBoxToast : le niveau, la compétence, ce qu on a gagné et le badge', async () => {
        const lootBox = { level: 20, skillName: 'Enchanting Table', item: 'New Rank!', img: 'badge.png' };

        await render(<LootBoxToast lootBox={lootBox} />);

        expect(pageText()).toContain('LEVEL 20 REACHED!');
        expect(pageText()).toContain('Enchanting Table');
        expect(pageText()).toContain('Unlocked');
        expect(pageText()).toContain('New Rank!');
        expect(document.querySelector('img').getAttribute('alt')).toBe('Badge');
    });

    it('DeathOverlay et LevelRestoredOverlay : leurs textes', async () => {
        await render(
            <>
                <DeathOverlay />
                <LevelRestoredOverlay />
            </>
        );

        expect(pageText()).toContain('YOU DIED');
        expect(pageText()).toContain('LEVEL RESTORED!');
        expect(pageText()).toContain('Welcome back, hero!');
    });

    it('en français aussi', async () => {
        setLanguage('fr');
        await render(
            <LootBoxToast lootBox={{ level: 40, skillName: 'Maths', item: 'Nouveau rang !', img: 'b.png' }} />
        );

        expect(pageText()).toContain('NIVEAU 40 ATTEINT !');
        setLanguage('en');
    });
});
