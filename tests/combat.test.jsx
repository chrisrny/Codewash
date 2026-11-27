import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import App from '../src/App.jsx';
import { setRandom } from '../src/services/random.js';
import { calculateXPReward, generateMathProblem } from '../src/utils/gameUtils.js';

// Tests de caractérisation du combat (DEBT-01, PR 4).
// Écrits avant de sortir le combat d'App.jsx : ils doivent passer avant et après.
// Les bons coups passent par le bouton "Skip / Manual Success" de la lecture,
// les mauvaises réponses par le jeu de maths.

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
window.HTMLMediaElement.prototype.play = () => Promise.resolve();
window.HTMLMediaElement.prototype.pause = () => {};

let root = null;

async function renderApp() {
    const div = document.createElement('div');
    document.body.appendChild(div);
    root = createRoot(div);
    await act(async () => root.render(<App />));
}

function button(text) {
    return [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === text);
}

async function click(element) {
    await act(async () => element.click());
}

function pageText() {
    return document.body.textContent;
}

function readSave() {
    return JSON.parse(localStorage.getItem('heroSkills_v23_p1'));
}

// Une save du profil 1 avec une compétence déjà avancée
function saveSkill(id, fields) {
    localStorage.setItem('heroSkills_v23_p1', JSON.stringify({ skills: { [id]: fields } }));
}

// L'XP déjà gagnée après 4 coups sur 5
function xpAfter4Hits(level) {
    return 4 * Math.floor(calculateXPReward(1, level) / 5);
}

async function hit() {
    await click(button('Skip / Manual Success'));
}

async function startReadingBattle() {
    await renderApp();
    await click(button('Enchant!'));
}

// On clique sur la carte pour la mettre au centre, puis on lance le combat
async function startBattle(action) {
    await renderApp();
    const cards = [...document.querySelectorAll('div[class*="transition-all duration-500"]')];
    await click(cards.find((card) => card.textContent.includes(action)));
    await click(button(action));
}

function backdrops() {
    return document.querySelectorAll('div.fixed.inset-0.bg-black\\/50');
}

async function wait(ms) {
    await act(async () => vi.advanceTimersByTime(ms));
}

// Les cartes du jeu de mémoire, rangées par image : { image: [carte, carte] }
function memoryPairs() {
    const cards = [...document.querySelectorAll('.aspect-\\[2\\/3\\].cursor-pointer')];
    return cards.reduce((pairs, card) => {
        const image = card.querySelectorAll('img')[1].getAttribute('src');
        (pairs[image] ||= []).push(card);
        return pairs;
    }, {});
}

// Taper une réponse fausse de la bonne longueur. On vide le champ avant, sinon React ne voit pas de changement.
async function answerWrong(difficulty) {
    const answer = generateMathProblem(difficulty).answer;
    const wrong = (answer[0] === '9' ? '8' : '9') + answer.slice(1);
    const input = document.querySelector('input[inputmode="numeric"]');
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    for (const value of ['', wrong]) {
        await act(async () => {
            setValue.call(input, value);
            input.dispatchEvent(new Event('input', { bubbles: true }));
        });
    }
}

beforeEach(() => {
    localStorage.clear();
    setRandom(() => 0);
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(async () => {
    if (root) {
        await act(async () => root.unmount());
        root = null;
    }
    document.body.innerHTML = '';
    setRandom(null);
    vi.useRealTimers();
    vi.restoreAllMocks();
});

describe('combat dans le vrai jeu (caractérisation)', () => {
    it('un bon coup : le mob perd 12 PV et le joueur gagne 1/5 de l XP du mob', async () => {
        await startReadingBattle();

        await hit();

        const reading = readSave().skills.reading;
        expect(reading.mobHealth).toBe(48);
        expect(reading.xp).toBe(20);
        expect(reading.level).toBe(1);
    });

    it('5 bons coups : le mob meurt, niveau 2, un nouveau mob plein de vie, et les stats le comptent', async () => {
        await startReadingBattle();
        const before = readSave().skills.reading;

        for (let i = 0; i < 5; i++) await hit();

        const { skills, stats } = readSave();
        expect(skills.reading.level).toBe(2);
        expect(skills.reading.xp).toBe(0);
        expect(skills.reading.mobHealth).toBe(60);
        expect(skills.reading.mobMaxHealth).toBe(60);
        expect(skills.reading.currentMob).not.toBe(before.currentMob);
        expect(skills.reading.readingMob).not.toBe(before.readingMob);
        expect(stats.totalMobsDefeated).toBe(1);
        expect(stats.uniqueMobsDefeated).toEqual([before.currentMob]);
        expect(stats.battlesThisSession).toBe(1);
    });

    it('miniboss au niveau 10 : il meurt en un seul coup', async () => {
        saveSkill('reading', { level: 10, xp: 0, difficulty: 1, mobHealth: 60, mobMaxHealth: 60 });
        await startReadingBattle();
        const miniboss = readSave().skills.reading.currentMiniboss;

        await hit();

        const { skills, stats } = readSave();
        expect(skills.reading.level).toBe(11);
        expect(skills.reading.mobHealth).toBe(60);
        expect(stats.totalMinibossesDefeated).toBe(1);
        expect(stats.uniqueMinibossesDefeated).toEqual([miniboss]);
        expect(stats.totalMobsDefeated).toBe(0);
    });

    it('boss du niveau 20 battu : difficulté 2, badge 1, mob plus fort et toast New Rank!', async () => {
        saveSkill('reading', { level: 20, xp: xpAfter4Hits(20), difficulty: 1, mobHealth: 12, mobMaxHealth: 60 });
        await startReadingBattle();
        const boss = readSave().skills.reading.currentBoss;

        await hit();

        const { skills, stats } = readSave();
        expect(skills.reading.level).toBe(21);
        expect(skills.reading.xp).toBe(0);
        expect(skills.reading.difficulty).toBe(2);
        expect(skills.reading.earnedBadges).toEqual([1]);
        expect(skills.reading.mobHealth).toBe(180);
        expect(skills.reading.mobMaxHealth).toBe(180);
        expect(stats.totalBossesDefeated).toBe(1);
        expect(stats.uniqueBossesDefeated).toEqual([boss]);
        expect(pageText()).toContain('New Rank!');
    });

    it('niveau perdu à la mort : le prochain mob battu le rend, avec LEVEL RESTORED', async () => {
        saveSkill('reading', {
            level: 5,
            xp: xpAfter4Hits(5),
            difficulty: 1,
            mobHealth: 12,
            mobMaxHealth: 60,
            lostLevel: true,
            recoveryDifficulty: 1,
        });
        await startReadingBattle();

        await hit();

        const reading = readSave().skills.reading;
        expect(reading.level).toBe(6);
        expect(reading.xp).toBe(calculateXPReward(1, 5));
        expect(reading.lostLevel).toBe(false);
        expect(reading.recoveryDifficulty).toBe(null);
        expect(pageText()).toContain('LEVEL RESTORED!');
    });

    it('mauvaise réponse contre un boss : il reprend toute sa vie, et le joueur ne meurt jamais', async () => {
        saveSkill('math', { level: 20, xp: 0, difficulty: 1, mobHealth: 12, mobMaxHealth: 60 });
        await startBattle('Calculate!');

        await answerWrong(1);
        expect(readSave().skills.math.mobHealth).toBe(60);

        for (let i = 0; i < 10; i++) await answerWrong(1);
        expect(pageText()).not.toContain('YOU DIED');
    });

    it('10 mauvaises réponses en maths : YOU DIED, un niveau perdu, la mort comptée, et le combat s arrête 2 s après', async () => {
        vi.useFakeTimers();
        saveSkill('math', { level: 5, xp: 0, difficulty: 2, mobHealth: 180, mobMaxHealth: 180 });
        await startBattle('Calculate!');

        for (let i = 0; i < 9; i++) await answerWrong(2);
        expect(pageText()).not.toContain('YOU DIED');
        await answerWrong(2);

        const { skills, stats } = readSave();
        expect(pageText()).toContain('YOU DIED');
        expect(skills.math.level).toBe(4);
        expect(skills.math.lostLevel).toBe(true);
        expect(skills.math.recoveryDifficulty).toBe(1);
        expect(skills.math.difficulty).toBe(2);
        expect(stats.totalDeaths).toBe(1);

        await wait(2000);
        expect(pageText()).not.toContain('YOU DIED');
        expect(backdrops()).toHaveLength(0);
    });

    it('mémoire : toutes les paires trouvées, le mob meurt d un coup et le combat s arrête', async () => {
        vi.useFakeTimers();
        await startBattle('Match!');
        expect(backdrops()).toHaveLength(1);

        for (const [first, second] of Object.values(memoryPairs())) {
            await click(first);
            await click(second);
            await wait(300);
        }
        await wait(500);

        const { skills, stats } = readSave();
        expect(skills.memory.level).toBe(2);
        expect(skills.memory.mobHealth).toBe(60);
        expect(stats.totalMobsDefeated).toBe(1);
        expect(backdrops()).toHaveLength(0);
    });
});
