import { useRef, useState } from 'react';
import { BASE_ASSETS } from '../../constants/gameData';
import { getSfxVolume } from '../../utils/soundManager';

const MathGame = ({ challenge, onSuccess, onFailure }) => {
    const [input, setInput] = useState('');
    const [isWrong, setIsWrong] = useState(false);
    const inputRef = useRef(null);
    const answer = String(challenge?.answer);

    const playMismatch = () => {
        const audio = new Audio(BASE_ASSETS.audio.mismatch);
        audio.volume = getSfxVolume();
        audio.play().catch(() => {});
    };

    const handleChange = (event) => {
        const value = event.target.value.replace(/[^0-9-]/g, '');
        setInput(value);

        if (value === answer) {
            onSuccess(value);
            setInput('');
            return;
        }

        if (value.length !== answer.length) return;

        setIsWrong(true);
        playMismatch();
        onFailure();
        setTimeout(() => {
            setIsWrong(false);
            setInput('');
            setTimeout(() => inputRef.current?.focus(), 10);
        }, 500);
    };

    return (
        <div className="relative w-full flex justify-center">
            <input
                ref={inputRef}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={input}
                onChange={handleChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
                autoFocus
                maxLength={answer.length}
                disabled={isWrong}
            />
            <div className={`flex gap-2 ${isWrong ? 'animate-shake' : ''}`}>
                {answer.split('').map((_, index) => (
                    <div
                        key={index}
                        className={`w-10 h-12 border-b-4 flex items-center justify-center text-2xl font-mono font-bold text-white bg-black/20 rounded-t ${isWrong ? 'border-red-500 bg-red-900/30' : index < input.length ? 'border-green-500' : 'border-gray-600'}`}
                    >
                        {input[index] || ''}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MathGame;
