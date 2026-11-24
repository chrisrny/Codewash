import { useEffect, useRef } from 'react';
import { HOMOPHONES } from '../../constants/gameData';
import { t } from '../../i18n';

const MIN_SPOKEN_TEXT_LENGTH = 2;

const shouldIgnoreSpokenText = (spokenText) =>
    !spokenText || spokenText === t('reading.listening') || spokenText === t('reading.micOff');

const isWrongPronunciation = (spokenText, answer) => {
    const homophones = HOMOPHONES[answer];
    return spokenText !== answer && !homophones?.includes(spokenText) && spokenText.length >= MIN_SPOKEN_TEXT_LENGTH;
};

const ReadingGame = ({ challenge, isListening, spokenText, isWrong, onWrongChange }) => {
    const previousSpokenTextRef = useRef('');

    useEffect(() => {
        if (shouldIgnoreSpokenText(spokenText)) return;
        if (spokenText === previousSpokenTextRef.current) return;

        if (isWrongPronunciation(spokenText, challenge?.answer)) {
            onWrongChange(true);
            setTimeout(() => onWrongChange(false), 500);
        }
        previousSpokenTextRef.current = spokenText;
    }, [challenge?.answer, onWrongChange, spokenText]);

    const word = challenge?.question.replace('Write: ', '') || '';

    return (
        <>
            <span
                className="text-white font-bold tracking-wider px-2"
                style={{
                    fontSize: 'clamp(1rem, 8vw, 2.5rem)',
                    maxWidth: '100%',
                    wordBreak: 'break-word',
                    textAlign: 'center',
                    lineHeight: '1.2',
                }}
            >
                {word}
            </span>
            <div className={`absolute bottom-1 text-xs ${isWrong ? 'text-red-400' : 'text-gray-400'}`}>
                {spokenText || (isListening ? t('reading.listening') : t('reading.micOff'))}
            </div>
        </>
    );
};

export default ReadingGame;
