import { describe, expect, it, vi } from 'vitest';
import { gameProps } from '../src/components/games/gameContract';

describe('contrat des mini-jeux', () => {
    it('fournit le même contexte et les mêmes callbacks à chaque jeu', () => {
        const onMathSubmit = vi.fn();
        const props = gameProps({ difficulty: 3, challenge: { answer: '12' }, themeData: {}, onMathSubmit });

        expect(props).toMatchObject({ difficulty: 3, challenge: { answer: '12' }, themeData: {} });
        props.onSuccess('12');
        props.onFailure();
        expect(onMathSubmit).toHaveBeenNthCalledWith(1, '12');
        expect(onMathSubmit).toHaveBeenNthCalledWith(2, 'WRONG');
    });
});
