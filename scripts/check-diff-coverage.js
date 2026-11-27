import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import process from 'node:process';

const addHunk = (changes, file, hunk) => {
    if (!file || hunk.added.length === 0) return;
    const modified = hunk.added.slice(0, hunk.removed);
    const added = hunk.added.slice(hunk.removed);
    for (const [target, lines] of [
        [changes.modified, modified],
        [changes.added, added],
    ]) {
        if (lines.length) target.set(file, [...(target.get(file) ?? []), ...lines]);
    }
};

export const parseDiff = (diff) => {
    const changes = { added: new Map(), modified: new Map() };
    let file;
    let hunk = { added: [], removed: 0, line: 0 };

    for (const line of diff.split('\n')) {
        if (line.startsWith('+++ b/')) {
            file = line.slice(6);
        } else if (line.startsWith('@@')) {
            addHunk(changes, file, hunk);
            const match = line.match(/\+(\d+)/);
            hunk = { added: [], removed: 0, line: Number(match?.[1]) };
        } else if (line.startsWith('+') && !line.startsWith('+++')) {
            hunk.added.push(hunk.line++);
        } else if (line.startsWith('-') && !line.startsWith('---')) {
            hunk.removed++;
        } else if (line.startsWith(' ')) {
            hunk.line++;
        }
    }
    addHunk(changes, file, hunk);
    return changes;
};

export const parseLcov = (lcov) => {
    const linesByFile = new Map();
    let file;

    for (const line of lcov.split('\n')) {
        if (line.startsWith('SF:')) {
            file = line.slice(3).replace(/^\.\//, '');
            linesByFile.set(file, new Map());
        } else if (file && line.startsWith('DA:')) {
            const [lineNumber, hits] = line.slice(3).split(',').map(Number);
            linesByFile.get(file).set(lineNumber, hits > 0);
        }
    }
    return linesByFile;
};

export const getCoverage = (changes, coverage) => {
    const report = [];
    for (const [kind, required] of [
        ['added', 100],
        ['modified', 80],
    ]) {
        const lines = [...changes[kind]]
            .flatMap(([file, numbers]) =>
                numbers.map((number) => ({ file, number, covered: coverage.get(file)?.get(number) }))
            )
            .filter(({ covered }) => covered !== undefined);
        const covered = lines.filter((line) => line.covered).length;
        report.push({
            kind,
            required,
            covered,
            total: lines.length,
            percent: lines.length ? (covered / lines.length) * 100 : 100,
        });
    }
    return report;
};

if (process.argv[1] === new URL(import.meta.url).pathname) {
    const [base = 'HEAD^', head = 'HEAD'] = process.argv.slice(2);
    const diff = execFileSync('git', ['diff', '--unified=0', `${base}...${head}`, '--', 'src'], { encoding: 'utf8' });
    const report = getCoverage(parseDiff(diff), parseLcov(readFileSync('coverage/lcov.info', 'utf8')));
    const failures = report.filter(({ percent, required }) => percent < required);

    console.log('| Diff | Couverture | Seuil |');
    console.log('|---|---:|---:|');
    for (const item of report)
        console.log(
            `| Lignes ${item.kind === 'added' ? 'ajoutées' : 'modifiées'} | ${item.covered}/${item.total} (${item.percent.toFixed(1)} %) | ${item.required} % |`
        );
    if (failures.length) process.exitCode = 1;
}
