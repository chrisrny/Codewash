import { useEffect, useRef, useState } from 'react';
import { t } from '../../i18n';
import { random } from '../../services/random';

const QUESTION_COUNT = 10;

const decodeText = (value) => decodeURIComponent(value);

const parseQuestions = (data) => {
    if (data?.response_code !== 0 || !Array.isArray(data.results) || data.results.length === 0) {
        throw new Error('Invalid trivia response');
    }

    return data.results.map((item) => {
        if (
            typeof item?.question !== 'string' ||
            typeof item.correct_answer !== 'string' ||
            !Array.isArray(item.incorrect_answers) ||
            item.incorrect_answers.length !== 3 ||
            !item.incorrect_answers.every((answer) => typeof answer === 'string')
        ) {
            throw new Error('Invalid trivia question');
        }

        return {
            category: typeof item.category === 'string' ? decodeText(item.category) : '',
            question: decodeText(item.question),
            answer: decodeText(item.correct_answer),
            choices: [...item.incorrect_answers, item.correct_answer].map(decodeText).sort(() => random() - 0.5),
        };
    });
};

const TriviaGame = () => {
    const [status, setStatus] = useState('idle');
    const [questions, setQuestions] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [score, setScore] = useState(0);
    const controllerRef = useRef(null);

    useEffect(() => {
        return () => controllerRef.current?.abort();
    }, []);

    const loadQuestions = async () => {
        const controller = new AbortController();
        controllerRef.current = controller;
        setStatus('loading');

        try {
            const response = await fetch(
                `https://opentdb.com/api.php?amount=${QUESTION_COUNT}&type=multiple&encode=url3986`,
                { signal: controller.signal }
            );
            if (!response.ok) throw new Error('Trivia request failed');

            const nextQuestions = parseQuestions(await response.json());
            setQuestions(nextQuestions);
            setCurrentIndex(0);
            setSelectedAnswer(null);
            setScore(0);
            setStatus('playing');
        } catch (error) {
            if (error.name !== 'AbortError') setStatus('error');
        }
    };

    const restart = () => {
        setCurrentIndex(0);
        setSelectedAnswer(null);
        setScore(0);
        setStatus('playing');
    };

    if (status === 'loading') {
        return <p className="py-8 text-center text-xl text-stone-300">{t('trivia.loading')}</p>;
    }

    if (status === 'idle') {
        return (
            <button
                type="button"
                onClick={loadQuestions}
                className="my-8 w-full rounded-lg border-2 border-yellow-500 bg-stone-800 px-5 py-4 text-xl font-bold text-yellow-300"
            >
                {t('trivia.start')}
            </button>
        );
    }

    if (status === 'error') {
        return (
            <div className="flex flex-col items-center gap-4 py-8 text-center">
                <p className="text-xl text-red-400">{t('trivia.error')}</p>
                <button
                    onClick={loadQuestions}
                    className="rounded-lg border-2 border-yellow-500 bg-stone-800 px-5 py-3 font-bold text-yellow-300"
                >
                    {t('trivia.retry')}
                </button>
            </div>
        );
    }

    if (currentIndex >= questions.length) {
        return (
            <div className="flex flex-col items-center gap-5 py-8 text-center">
                <p className="text-2xl font-bold text-yellow-300">{t('trivia.finished')}</p>
                <p className="text-xl text-white">{t('trivia.score', { score, total: questions.length })}</p>
                <button
                    onClick={restart}
                    className="rounded-lg border-2 border-yellow-500 bg-stone-800 px-5 py-3 font-bold text-yellow-300"
                >
                    {t('trivia.playAgain')}
                </button>
            </div>
        );
    }

    const question = questions[currentIndex];

    return (
        <div className="flex flex-col gap-4 py-2">
            <div className="flex justify-between gap-3 text-sm font-bold uppercase text-stone-400">
                <span>{t('trivia.questionCount', { current: currentIndex + 1, total: questions.length })}</span>
                {question.category && <span className="text-right">{question.category}</span>}
            </div>
            <h3 className="text-xl font-bold text-white">{question.question}</h3>
            <div className="grid gap-2">
                {question.choices.map((choice) => {
                    const answered = selectedAnswer !== null;
                    const correct = choice === question.answer;
                    const selected = choice === selectedAnswer;
                    const style =
                        answered && correct
                            ? 'border-green-500 bg-green-900/40 text-green-100'
                            : selected
                              ? 'border-red-500 bg-red-900/40 text-red-100'
                              : 'border-stone-600 bg-black/30 text-white hover:border-yellow-500';

                    return (
                        <button
                            key={choice}
                            type="button"
                            disabled={answered}
                            onClick={() => {
                                setSelectedAnswer(choice);
                                if (correct) setScore((value) => value + 1);
                            }}
                            className={`rounded-lg border-2 px-4 py-3 text-left font-bold transition-colors disabled:cursor-default ${style}`}
                        >
                            {choice}
                        </button>
                    );
                })}
            </div>
            {selectedAnswer !== null && (
                <>
                    <p
                        className={`text-center font-bold ${selectedAnswer === question.answer ? 'text-green-400' : 'text-red-400'}`}
                    >
                        {selectedAnswer === question.answer ? t('trivia.correct') : t('trivia.incorrect')}
                    </p>
                    <button
                        type="button"
                        onClick={() => {
                            setSelectedAnswer(null);
                            setCurrentIndex((value) => value + 1);
                        }}
                        className="rounded-lg border-2 border-yellow-500 bg-yellow-600 px-5 py-3 font-bold text-black"
                    >
                        {t('trivia.next')}
                    </button>
                </>
            )}
        </div>
    );
};

export default TriviaGame;
