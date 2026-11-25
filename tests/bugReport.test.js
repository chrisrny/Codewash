import { describe, expect, it } from 'vitest';
import { createBugReport, sendBugReport } from '../src/services/bugReport';

describe('bugReport', () => {
    it('construit un rapport avec le contexte du jeu', () => {
        const report = createBugReport('  écran bloqué  ', { language: 'fr', profile: 2 });

        expect(report).toMatchObject({ description: 'écran bloqué', language: 'fr', profile: 2, version: 'dev' });
        expect(report.sentAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });

    it('refuse l’envoi tant que le webhook est vide', async () => {
        await expect(sendBugReport({}, [])).rejects.toThrow('n’est pas configuré');
    });
});
