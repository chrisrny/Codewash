import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import SafeImage from '../ui/SafeImage';
import { BASE_ASSETS, DIFFICULTY_CONTENT } from '../../constants/gameData';
import { getSfxVolume, playClick } from '../../utils/soundManager';
import { t } from '../../i18n';
import { random } from '../../services/random';

const NOTE_BY_COLOR = {
    Pink: 'c4',
    Cyan: 'd4',
    Gold: 'e4',
    Brown: 'f4',
    Blue: 'g4',
    Red: 'a4',
    Green: 'b4',
    Black: 'g5',
};

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const lerp = (start, end, progress) => start + (end - start) * clamp(progress, 0, 1);

const getTempoDelays = (completedRounds, difficulty) => {
    const round = completedRounds + 1;
    const startingDelay = lerp(800, 200, (difficulty - 1) / 6);
    const maxRunwayRounds = lerp(10, 1, (difficulty - 1) / 6);
    const runwayProgress = maxRunwayRounds > 1 ? (round - 1) / (maxRunwayRounds - 1) : 1;
    const onDelay = clamp(lerp(startingDelay, 200, runwayProgress), 200, 800);

    return { onDelay, offDelay: Math.max(100, Math.round(onDelay * 0.35)) };
};

const PatternGame = ({ difficulty, onSuccess }) => {
    const [sequence, setSequence] = useState([]);
    const [playerIndex, setPlayerIndex] = useState(0);
    const [isShowingSequence, setIsShowingSequence] = useState(false);
    const [completedRounds, setCompletedRounds] = useState(0);
    const [litAxolotl, setLitAxolotl] = useState(null);
    const [isGameActive, setIsGameActive] = useState(false);
    const sessionStartedRef = useRef(false);

    const config = DIFFICULTY_CONTENT.patterns[difficulty] || DIFFICULTY_CONTENT.patterns[1];
    const colors = useMemo(() => {
        const allColors = Object.keys(BASE_ASSETS.axolotls);
        return allColors.slice(0, Math.min(config.axolotlCount || 2, allColors.length));
    }, [config.axolotlCount]);

    const playSound = (src) => {
        const audio = new Audio(src);
        audio.volume = getSfxVolume();
        audio.play().catch(() => {});
    };

    const playNote = useCallback((color) => {
        const note = NOTE_BY_COLOR[color];
        if (!note) {
            playClick();
            return;
        }

        const audio = new Audio(`assets/sounds/axolotl/${note}.wav`);
        audio.volume = getSfxVolume();
        audio.play().catch(playClick);
    }, []);

    const playSequence = useCallback(
        (nextSequence) => {
            setIsShowingSequence(true);
            setPlayerIndex(0);
            let index = 0;
            const { onDelay, offDelay } = getTempoDelays(completedRounds, difficulty);

            const playNext = () => {
                if (index >= nextSequence.length) {
                    setIsShowingSequence(false);
                    return;
                }

                setLitAxolotl(nextSequence[index]);
                playNote(nextSequence[index]);
                setTimeout(() => {
                    setLitAxolotl(null);
                    index++;
                    setTimeout(playNext, offDelay);
                }, onDelay);
            };

            setTimeout(playNext, 500);
        },
        [completedRounds, difficulty, playNote]
    );

    const startGame = useCallback(() => {
        const nextSequence = [colors[Math.floor(random() * colors.length)]];
        setSequence(nextSequence);
        setPlayerIndex(0);
        setCompletedRounds(0);
        setIsGameActive(true);
        playSequence(nextSequence);
    }, [colors, playSequence]);

    useEffect(() => {
        if (!sessionStartedRef.current) {
            sessionStartedRef.current = true;
            startGame();
        }
    }, [startGame]);

    const handleAxolotlClick = (color) => {
        if (isShowingSequence || !isGameActive) return;

        playNote(color);
        if (color !== sequence[playerIndex]) {
            playSound(BASE_ASSETS.audio.mismatch);
            setIsGameActive(false);
            return;
        }

        if (playerIndex !== sequence.length - 1) {
            setPlayerIndex(playerIndex + 1);
            return;
        }

        const newRounds = completedRounds + 1;
        setCompletedRounds(newRounds);
        setTimeout(() => onSuccess('WIN', Math.round(newRounds * 1.5)), 300);

        const nextSequence = config.resetSequence
            ? Array.from({ length: sequence.length + 1 }, () => colors[Math.floor(random() * colors.length)])
            : [...sequence, colors[Math.floor(random() * colors.length)]];
        setSequence(nextSequence);
        setPlayerIndex(0);
        setTimeout(() => playSequence(nextSequence), 800);
    };

    return (
        <div className="w-full flex flex-col items-center gap-1">
            <div className="text-white text-lg font-bold py-1">
                {t('patterns.round', { round: completedRounds })}{' '}
                {isShowingSequence && <span className="text-yellow-400 animate-pulse">{t('patterns.watch')}</span>}
                {!isShowingSequence && isGameActive && <span className="text-green-400">{t('patterns.yourTurn')}</span>}
            </div>
            <div className="relative w-[240px] h-[240px]">
                {colors.map((color, index) => {
                    const angle = (index * (360 / colors.length) - 90) * (Math.PI / 180);
                    const x = 120 + 85 * Math.cos(angle) - 40;
                    const y = 120 + 85 * Math.sin(angle) - 40;
                    const isLit = litAxolotl === color;

                    return (
                        <div
                            key={color}
                            onClick={() => handleAxolotlClick(color)}
                            className={`absolute w-[80px] h-[80px] cursor-pointer transition-all duration-200 rounded-full p-1 ${isLit ? 'scale-125 ring-4 ring-yellow-400 brightness-150 z-10' : 'hover:scale-110'} ${isShowingSequence ? 'pointer-events-none' : ''}`}
                            style={{ left: x, top: y }}
                        >
                            <SafeImage
                                src={BASE_ASSETS.axolotls[color]}
                                alt={color}
                                className="w-full h-full object-contain drop-shadow-lg"
                            />
                            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[10px] text-white bg-black/60 px-1 rounded">
                                {color}
                            </span>
                        </div>
                    );
                })}
            </div>
            {!isGameActive && (
                <div className="flex flex-col items-center gap-3">
                    <div className="text-red-400 text-lg font-bold animate-pulse">
                        {t('patterns.gameOver', { rounds: completedRounds })}
                    </div>
                    <button
                        onClick={startGame}
                        className="bg-blue-600 hover:bg-blue-500 text-white text-xl font-bold py-3 px-6 rounded shadow-[0_4px_0_#1e40af] active:shadow-none active:translate-y-[4px] transition-all"
                    >
                        {t('patterns.retry')}
                    </button>
                </div>
            )}
        </div>
    );
};

export default PatternGame;
