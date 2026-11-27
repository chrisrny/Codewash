import { describe, expect, it } from 'vitest';
import { getCoverage, parseDiff, parseLcov } from '../scripts/check-diff-coverage.js';

describe('check-diff-coverage', () => {
    it('sépare les ajouts des lignes remplacées et ignore les lignes non exécutables', () => {
        const changes = parseDiff(`+++ b/src/demo.js
@@ -1 +1,2 @@
-old();
+updated();
+added();
@@ -8,0 +10 @@
+comment();`);
        const coverage = parseLcov(`SF:src/demo.js
DA:1,1
DA:2,0
end_of_record`);

        expect(getCoverage(changes, coverage)).toEqual([
            { kind: 'added', required: 100, covered: 0, total: 1, percent: 0 },
            { kind: 'modified', required: 80, covered: 1, total: 1, percent: 100 },
        ]);
    });
});
