import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import MenuDrawer from '../../src/components/drawers/MenuDrawer.jsx';
import { setLanguage } from '../../src/i18n';
import { getDefaultStats } from '../../src/utils/achievementUtils.js';
import { loadSkills } from '../../src/utils/profileLoader.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let root = null;
let container = null;

const button = (label) => [...container.querySelectorAll('button')].find((item) => item.textContent === label);

async function click(element) {
    await act(async () => element.click());
}

beforeEach(async () => {
    setLanguage('en');
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => {
        root.render(<MenuDrawer isOpen skills={loadSkills(1)} stats={getDefaultStats()} />);
    });
});

afterEach(async () => {
    await act(async () => root.unmount());
    document.body.innerHTML = '';
    root = null;
    container = null;
});

describe('MenuDrawer', () => {
    it('ouvre et ferme le quiz Trivia', async () => {
        await click(button('Play Trivia'));

        expect(container.textContent).toContain('Trivia');
        expect(button('Start quiz')).toBeTruthy();

        await click(button('Back'));

        expect(container.textContent).toContain('Achievements');
        expect(button('Play Trivia')).toBeTruthy();
    });
});
