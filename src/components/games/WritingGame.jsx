import { useRef, useState } from 'react';
import SafeImage from '../ui/SafeImage';
import { BASE_ASSETS } from '../../constants/gameData';
import { getSfxVolume } from '../../utils/soundManager';

const WritingGame = ({ challenge, onSuccess }) => {
    const [input, setInput] = useState('');
    const [isWrong, setIsWrong] = useState(false);
    const inputRef = useRef(null);
    const answer = challenge?.answer || '';
    const answerWithoutSpaces = answer.replace(/\s/g, '');

    const playMismatch = () => {
        const audio = new Audio(BASE_ASSETS.audio.mismatch);
        audio.volume = getSfxVolume();
        audio.play().catch(() => {});
    };

    const handleChange = (event) => {
        const value = event.target.value.toUpperCase().replace(/\s/g, '');
        setInput(value);

        if (value === answerWithoutSpaces) {
            onSuccess(value);
            setInput('');
            return;
        }

        if (value.length !== answerWithoutSpaces.length) return;

        setIsWrong(true);
        playMismatch();
        setTimeout(() => {
            setIsWrong(false);
            setInput('');
            setTimeout(() => inputRef.current?.focus(), 10);
        }, 500);
    };

    return (
        <>
            <div className="flex items-center justify-center gap-2">
                {challenge?.images?.map((image, index) => (
                    <span key={image} className="flex items-center gap-2">
                        {index > 0 && <span className="text-3xl text-yellow-400 font-bold">+</span>}
                        <SafeImage src={image} className="w-24 h-24 object-contain animate-bob" />
                    </span>
                ))}
            </div>
            <div className="relative w-full flex justify-center">
                <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={handleChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    autoFocus
                    maxLength={answerWithoutSpaces.length}
                    disabled={isWrong}
                />
                <div className={`flex gap-1 flex-wrap justify-center ${isWrong ? 'animate-shake' : ''}`}>
                    {answer.split('').map((character, index) => {
                        if (character === ' ') {
                            return <div key={index} className={answerWithoutSpaces.length > 6 ? 'w-7' : 'w-10'}></div>;
                        }

                        const inputIndex = answer.slice(0, index).replace(/\s/g, '').length;
                        return (
                            <div
                                key={index}
                                className={`${answerWithoutSpaces.length > 6 ? 'w-7 h-9 text-lg' : 'w-10 h-12 text-2xl'} border-b-4 flex items-center justify-center font-mono font-bold text-white bg-black/20 rounded-t ${isWrong ? 'border-red-500 bg-red-900/30' : inputIndex < input.length ? 'border-green-500' : 'border-gray-600'}`}
                            >
                                {input[inputIndex] || ''}
                            </div>
                        );
                    })}
                </div>
            </div>
        </>
    );
};

export default WritingGame;
