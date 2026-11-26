import React from 'react';
import { Gift } from 'lucide-react';
import SafeImage from './SafeImage';
import { t } from '../../i18n';

// Petits affichages sortis d'App.jsx (DEBT-01). Le JSX est le même qu'avant, juste déplacé.

// Pour le combat, le fond prend tout l'écran même en plein écran
const FULL_SCREEN_STYLE = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    minWidth: '100vw',
    minHeight: '100vh',
};

// Fond noir derrière un menu ou un combat : cliquer dessus le ferme
export const Backdrop = ({ onClick, fullScreen = false }) => (
    <div
        className="fixed inset-0 bg-black/50 z-40"
        style={fullScreen ? FULL_SCREEN_STYLE : undefined}
        onClick={onClick}
    />
);

// « NIVEAU 20 ATTEINT ! » en bas de l'écran, quand on gagne un badge ou un bonus
export const LootBoxToast = ({ lootBox }) => (
    <div className="fixed bottom-8 left-1/2 z-50 animate-toast w-full max-w-2xl pointer-events-none transform -translate-x-1/2">
        <div className="bg-black/80 border-4 border-yellow-500 rounded-full p-4 px-12 flex items-center justify-between shadow-[0_0_30px_rgba(255,215,0,0.6)] backdrop-blur-md mx-4">
            <div className="flex items-center gap-4">
                <div className="bg-yellow-500/20 p-3 rounded-full border-2 border-yellow-400">
                    <Gift size={32} className="text-yellow-300 animate-bounce" />
                </div>
                <div className="text-left">
                    <h2 className="text-2xl text-yellow-400 font-bold leading-none mb-1">
                        {t('loot.levelReached', { level: lootBox.level })}
                    </h2>
                    <p className="text-stone-300 text-sm">{lootBox.skillName}</p>
                </div>
            </div>
            <div className="text-right pl-8 border-l-2 border-stone-600 flex items-center gap-4">
                <SafeImage src={lootBox.img} alt={t('loot.badgeAlt')} className="w-12 h-12 object-contain" />
                <div>
                    <p className="text-stone-400 text-xs uppercase tracking-wider">{t('loot.unlocked')}</p>
                    <p className="text-2xl text-green-400 font-bold">{lootBox.item}</p>
                </div>
            </div>
        </div>
    </div>
);

// Écran rouge « YOU DIED » quand le joueur n'a plus de vie
export const DeathOverlay = () => (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-red-900/60 animate-pulse pointer-events-none">
        <div className="text-center">
            <h1
                className="text-8xl font-bold text-red-500 drop-shadow-[0_0_20px_rgba(255,0,0,0.8)]"
                style={{ textShadow: '4px 4px 0 #000, -2px -2px 0 #000' }}
            >
                {t('death.title')}
            </h1>
            <p className="text-2xl text-red-300 mt-4">{t('death.levelLost')}</p>
            <p className="text-lg text-stone-400 mt-2">{t('death.rest')}</p>
        </div>
    </div>
);

// « LEVEL RESTORED! » quand on regagne le niveau perdu
export const LevelRestoredOverlay = () => (
    <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
        <div className="text-center animate-bounce">
            <h1
                className="text-6xl font-bold text-green-400 drop-shadow-[0_0_20px_rgba(0,255,0,0.8)]"
                style={{ textShadow: '4px 4px 0 #000' }}
            >
                {t('restored.title')}
            </h1>
            <p className="text-2xl text-yellow-400 mt-4">{t('restored.welcome')}</p>
        </div>
    </div>
);
