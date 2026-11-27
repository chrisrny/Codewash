import { afterEach, describe, expect, it } from 'vitest';
import { clearErrorLog, getErrorLog, logError } from '../src/services/errorLog';

afterEach(clearErrorLog);

describe('errorLog', () => {
    it('garde les cent dernières erreurs pour le rapport', () => {
        for (let index = 0; index < 101; index++) logError(`erreur ${index}`);

        const log = getErrorLog();
        expect(log).not.toContain('erreur 0');
        expect(log).toContain('erreur 100');
    });
});
