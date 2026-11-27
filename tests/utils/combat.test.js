import { describe, it, expect } from 'vitest';
import { calculateXPToLevel } from '../../src/utils/gameUtils.js';
import { getHit, getNewMobs, levelUp, loseLevel } from '../../src/utils/combat.js';

// Tests des fonctions de combat.js (DEBT-01, PR 4).
// Le vrai jeu est déjà testé dans tests/combat.test.jsx : ici, ce qu'on ne voit pas facilement dans le jeu
// (ménage, mémoire, motifs, cas limites).

describe('combat.js', () => {
    it('ménage, mémoire et miniboss meurent en un coup, les autres prennent les dégâts', () => {
        const skill = { level: 3, difficulty: 2, mobHealth: 150, mobMaxHealth: 180 };

        expect(getHit('math', skill).actualDamage).toBe(36);
        expect(getHit('cleaning', skill).actualDamage).toBe(150);
        expect(getHit('memory', skill).actualDamage).toBe(150);
        expect(getHit('math', { ...skill, level: 10 }).actualDamage).toBe(150);
    });

    it('mémoire et motifs : leur mob change quand il est battu', () => {
        expect(Object.keys(getNewMobs('memory', { level: 1 }))).toEqual(['memoryMob']);

        const mobs = getNewMobs('patterns', { level: 1, currentMob: 'Zombie' });
        expect(Object.keys(mobs)).toEqual(['patternMob', 'patternMobAura']);
        expect(mobs.patternMob).not.toBe('Zombie');
    });

    it('le ménage monte de niveau mais garde sa difficulté, même après un niveau de boss', () => {
        const skill = { level: 20, xp: calculateXPToLevel(1, 20), difficulty: 1, earnedBadges: [] };

        expect(levelUp('cleaning', skill)).toEqual({ leveledUp: true, badgeLevels: [] });
        expect(skill).toMatchObject({ level: 21, xp: 0, difficulty: 1, earnedBadges: [] });
    });

    it('badge déjà gagné : pas de nouveau toast, et la difficulté reste à 7 au maximum', () => {
        const skill = { level: 140, xp: calculateXPToLevel(7, 140), difficulty: 7, earnedBadges: [7] };

        expect(levelUp('math', skill)).toEqual({ leveledUp: true, badgeLevels: [] });
        expect(skill).toMatchObject({ level: 141, difficulty: 7, earnedBadges: [7] });
    });

    it('mort au niveau 1 : on reste au niveau 1, et il n y a pas de niveau à regagner', () => {
        expect(loseLevel({ level: 1, difficulty: 1 })).toEqual({
            level: 1,
            difficulty: 1,
            lostLevel: false,
            recoveryDifficulty: 1,
        });
    });
});
