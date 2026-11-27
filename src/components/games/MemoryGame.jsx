import { useState } from 'react';
import SafeImage from '../ui/SafeImage';
import { BASE_ASSETS, DIFFICULTY_CONTENT, FRIENDLY_MOBS } from '../../constants/gameData';
import { getSfxVolume, playClick } from '../../utils/soundManager';
import { random } from '../../services/random';

const createCards = (pairCount) => {
    const shuffledMobs = [...Object.keys(FRIENDLY_MOBS)].sort(() => random() - 0.5);
    const selectedMobs = shuffledMobs.slice(0, pairCount);
    const deck = [...selectedMobs, ...selectedMobs].sort(() => random() - 0.5);
    return deck.map((color, id) => ({ id, color, img: FRIENDLY_MOBS[color] }));
};

const MemoryGame = ({ difficulty, themeData, onSuccess }) => {
    const memoryConfig = DIFFICULTY_CONTENT.memory[difficulty] || DIFFICULTY_CONTENT.memory[1];
    const memoryPairs = memoryConfig.pairs || 3;
    const memoryGridCols = memoryConfig.gridCols || 4;
    const [cards] = useState(() => createCards(memoryPairs));
    const [flippedIndices, setFlippedIndices] = useState([]);
    const [matchedPairs, setMatchedPairs] = useState([]);
    const [isProcessingMatch, setIsProcessingMatch] = useState(false);
    const [mismatchShake, setMismatchShake] = useState(false);

    const playSound = (src) => {
        const audio = new Audio(src);
        audio.volume = getSfxVolume();
        audio.play().catch(() => {});
    };

    const handleCardClick = (index) => {
        if (isProcessingMatch || flippedIndices.includes(index) || matchedPairs.includes(cards[index].color)) return;

        const newFlipped = [...flippedIndices, index];
        setFlippedIndices(newFlipped);
        playClick();

        if (newFlipped.length !== 2) return;

        setIsProcessingMatch(true);
        setTimeout(() => {
            if (cards[newFlipped[0]].color === cards[newFlipped[1]].color) {
                playSound(BASE_ASSETS.audio.match);
                const newMatched = [...matchedPairs, cards[newFlipped[0]].color];
                setMatchedPairs(newMatched);
                setFlippedIndices([]);
                setIsProcessingMatch(false);
                if (newMatched.length === memoryPairs) setTimeout(() => onSuccess('WIN'), 500);
                return;
            }

            playSound(BASE_ASSETS.audio.mismatch);
            setMismatchShake(true);
            setTimeout(() => {
                setMismatchShake(false);
                setFlippedIndices([]);
                setIsProcessingMatch(false);
            }, 500);
        }, 300);
    };

    return (
        <div
            className="flex-1 grid gap-2 bg-black/20 p-2 rounded items-center"
            style={{ gridTemplateColumns: `repeat(${memoryGridCols}, 1fr)` }}
        >
            {cards.map((card, index) => {
                const isFlipped = flippedIndices.includes(index);
                const isMatched = matchedPairs.includes(card.color);
                if (isMatched) return <div key={card.id} className="w-full aspect-[2/3]"></div>;

                return (
                    <div
                        key={card.id}
                        onClick={() => handleCardClick(index)}
                        className={`w-full aspect-[2/3] cursor-pointer transition-all duration-300 perspective-1000 relative transform-style-3d ${isFlipped ? 'rotate-y-180' : ''} ${mismatchShake && isFlipped ? 'animate-shake-flipped border-red-500' : ''}`}
                    >
                        <div
                            className="absolute inset-0 backface-hidden w-full h-full"
                            style={{ backfaceVisibility: 'hidden' }}
                        >
                            <SafeImage
                                src={themeData.assets.cardBack}
                                className="w-full h-full object-cover rounded border border-stone-600"
                            />
                        </div>
                        <div
                            className="absolute inset-0 backface-hidden w-full h-full rotate-y-180 bg-slate-800 rounded border border-white/20 flex items-center justify-center"
                            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                        >
                            <SafeImage src={card.img} className="w-full h-full object-contain p-1" />
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default MemoryGame;
