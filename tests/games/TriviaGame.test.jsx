import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import TriviaGame from '../../src/components/games/TriviaGame.jsx';
import { setLanguage } from '../../src/i18n';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let root = null;
let container = null;

const makeResponse = () => ({
    response_code: 0,
    results: Array.from({ length: 10 }, (_, index) => ({
        category: 'Science%20%26%20Nature',
        question: `Question%20${index + 1}%3F`,
        correct_answer: `Answer%20${index + 1}`,
        incorrect_answers: ['Wrong A', 'Wrong B', 'Wrong C'],
    })),
});

async function render() {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => root.render(<TriviaGame />));
}

const button = (label) => [...container.querySelectorAll('button')].find((item) => item.textContent === label);

async function click(element) {
    await act(async () => element.click());
}

beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
    setLanguage('en');
});

afterEach(async () => {
    if (root) {
        await act(async () => root.unmount());
        root = null;
    }
    document.body.innerHTML = '';
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    setLanguage('en');
});

describe('TriviaGame', () => {
    it('joue les dix questions, affiche le score et rejoue sans nouvel appel API', async () => {
        fetch.mockResolvedValue({ ok: true, json: async () => makeResponse() });
        await render();
        await click(button('Start quiz'));

        expect(container.textContent).toContain('Question 1 / 10');
        expect(container.textContent).toContain('Science & Nature');
        expect(fetch).toHaveBeenCalledWith('https://opentdb.com/api.php?amount=10&type=multiple&encode=url3986', {
            signal: expect.any(AbortSignal),
        });

        for (let index = 1; index <= 10; index++) {
            await click(button(`Answer ${index}`));
            expect(container.textContent).toContain('Correct!');
            await click(button('Next question'));
        }

        expect(container.textContent).toContain('Your score: 10 / 10');
        await click(button('Play again'));
        expect(container.textContent).toContain('Question 1 / 10');
        expect(fetch).toHaveBeenCalledOnce();
    });

    it('gère une panne réseau et permet de réessayer', async () => {
        fetch.mockRejectedValueOnce(new Error('offline'));
        fetch.mockResolvedValueOnce({ ok: true, json: async () => makeResponse() });
        await render();
        await click(button('Start quiz'));

        expect(container.textContent).toContain('Could not load questions');
        await click(button('Try again'));
        expect(container.textContent).toContain('Question 1 / 10');
        expect(fetch).toHaveBeenCalledTimes(2);
    });

    it('refuse une réponse API invalide sans casser le menu', async () => {
        fetch.mockResolvedValue({
            ok: true,
            json: async () => ({ response_code: 0, results: [{ question: null }] }),
        });
        await render();
        await click(button('Start quiz'));

        expect(container.textContent).toContain('Could not load questions');
    });

    it('affiche les messages en français', async () => {
        setLanguage('fr');
        fetch.mockResolvedValue({
            ok: true,
            json: async () => ({ response_code: 0, results: [] }),
        });
        await render();
        await click(button('Commencer le quiz'));

        expect(container.textContent).toContain('Impossible de charger les questions');
    });
});
