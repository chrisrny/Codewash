// Les calculs du combat, sortis d'App.jsx (DEBT-01, PR 4).
// Pas de React ici : on prend l'état d'une compétence et on renvoie le nouvel état.
// App.jsx garde l'affichage et les sons.
import {
    getRandomMob,
    getRandomFriendlyMob,
    getRandomMiniboss,
    getRandomBoss,
    getEncounterType,
    calculateDamage,
    calculateMobHealth,
    calculateXPReward,
    calculateXPToLevel,
} from './gameUtils';
import { getRandomAura } from './mobDisplayUtils';
import { addUniqueToArray } from './achievementUtils';

const CARD_MOB_SKILLS = ['reading', 'math', 'writing'];

// Les stats à changer pour chaque sorte de mob battu : [total, liste des mobs uniques, champ du mob]
const DEFEAT_STATS = {
    boss: ['totalBossesDefeated', 'uniqueBossesDefeated', 'currentBoss'],
    miniboss: ['totalMinibossesDefeated', 'uniqueMinibossesDefeated', 'currentMiniboss'],
    hostile: ['totalMobsDefeated', 'uniqueMobsDefeated', 'currentMob'],
};

// Ce que fait un bon coup. Le ménage, la mémoire et les miniboss meurent en un seul coup.
export function getHit(skillId, skill) {
    const difficulty = skill.difficulty || 1;
    const damage = calculateDamage(skill.level, difficulty);
    const isMiniboss = getEncounterType(skill.level) === 'miniboss';
    const isInstantDefeat = skillId === 'cleaning' || skillId === 'memory' || isMiniboss;
    const actualDamage = isInstantDefeat ? skill.mobHealth : damage;
    return {
        difficulty,
        damage,
        actualDamage,
        isInstantDefeat,
        willDefeatMob: skill.mobHealth - actualDamage <= 0,
        xpReward: calculateXPReward(difficulty, skill.level),
    };
}

// L'XP du mob est partagée entre les coups qu'il faut pour le tuer.
// Le coup qui tue donne ce qui reste, pour ne rien perdre avec les arrondis.
function getHitXp(skill, hit) {
    const damage = hit.isInstantDefeat ? skill.mobMaxHealth : hit.damage;
    const xpPerHit = Math.floor(hit.xpReward / Math.ceil(skill.mobMaxHealth / damage));
    if (skill.mobHealth - hit.actualDamage > 0) return xpPerHit;
    const hitsDealt = Math.ceil((skill.mobMaxHealth - skill.mobHealth) / damage);
    return hit.xpReward - hitsDealt * xpPerHit;
}

// Les mobs qui changent quand le mob est battu
export function getNewMobs(skillId, skill) {
    const mobs = {};
    if (skillId === 'memory') mobs.memoryMob = getRandomFriendlyMob();
    if (skillId === 'patterns') {
        mobs.patternMob = getRandomMob(skill.currentMob);
        mobs.patternMobAura = getRandomAura();
    }
    if (CARD_MOB_SKILLS.includes(skillId)) {
        mobs[skillId + 'Mob'] = getRandomMob(skill[skillId + 'Mob']);
        mobs[skillId + 'MobAura'] = getRandomAura();
    }
    const encounter = getEncounterType(skill.level);
    if (encounter === 'miniboss') {
        mobs.currentMiniboss = getRandomMiniboss();
        mobs.currentMinibossAura = getRandomAura();
    }
    if (encounter === 'boss') {
        mobs.currentBoss = getRandomBoss();
        mobs.currentBossAura = getRandomAura();
    }
    return mobs;
}

// Monter de niveau avec l'XP. Passer un niveau de boss (20, 40...) donne +1 difficulté (max 7) et un badge.
// Change skill directement. Renvoie si on a monté, et les niveaux où un badge a été gagné.
export function levelUp(skillId, skill) {
    const result = { leveledUp: false, badgeLevels: [] };
    const xpToLevel = calculateXPToLevel(skill.difficulty, skill.level);
    if (skill.xp < xpToLevel) return result;

    const oldLevel = skill.level;
    skill.level += Math.floor(skill.xp / xpToLevel);
    skill.xp = skill.xp % xpToLevel;
    result.leveledUp = true;
    // Le ménage ne change jamais de difficulté tout seul
    if (skillId === 'cleaning') return result;

    for (let lvl = oldLevel; lvl < skill.level; lvl++) {
        if (lvl === 0 || lvl % 20 !== 0) continue;
        const tier = lvl / 20;
        if (skill.difficulty < 7) skill.difficulty++;
        if (tier <= 7 && !skill.earnedBadges.includes(tier)) {
            skill.earnedBadges.push(tier);
            result.badgeLevels.push(lvl);
        }
    }
    return result;
}

// Le mob est battu : nouveaux mobs, niveau rendu après une mort, montée de niveau, et un mob neuf plein de vie
function defeatMob(skillId, current, skill) {
    Object.assign(skill, getNewMobs(skillId, current));
    const levelRestored = Boolean(current.lostLevel);
    if (levelRestored) {
        skill.level += 1;
        skill.lostLevel = false;
        skill.recoveryDifficulty = null;
    }
    const { leveledUp, badgeLevels } = levelUp(skillId, skill);
    skill.mobMaxHealth = calculateMobHealth(skill.difficulty);
    skill.mobHealth = skill.mobMaxHealth;
    if (skill.level % 20 !== 0) skill.currentMob = getRandomMob(current.currentMob);
    return { skill, defeated: true, levelRestored, leveledUp, badgeLevels };
}

// Le nouvel état de la compétence après un bon coup (hit vient de getHit)
export function applyHit(skillId, current, hit) {
    const skill = {
        ...current,
        xp: current.xp + getHitXp(current, hit),
        mobHealth: current.mobHealth - hit.actualDamage,
        difficulty: current.difficulty || 1,
        earnedBadges: [...(current.earnedBadges || [])],
    };
    if (skill.mobHealth > 0) return { skill, defeated: false };
    return defeatMob(skillId, current, skill);
}

// Les stats après avoir battu le mob de cette compétence (boss, miniboss ou mob normal)
export function addDefeatToStats(stats, skill) {
    const [total, unique, mobField] = DEFEAT_STATS[getEncounterType(skill.level)];
    return {
        ...stats,
        battlesThisSession: (stats.battlesThisSession || 0) + 1,
        [total]: (stats[total] || 0) + 1,
        [unique]: addUniqueToArray(stats[unique] || [], skill[mobField]),
    };
}

// Mort : la compétence perd un niveau (pas sous 1). Le prochain mob battu le rendra.
export function loseLevel(skill) {
    return {
        ...skill,
        level: Math.max(1, skill.level - 1),
        lostLevel: skill.level > 1,
        recoveryDifficulty: Math.max(1, (skill.difficulty || 1) - 1),
    };
}
