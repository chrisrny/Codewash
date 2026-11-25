const errors = [];

export function logError(error) {
    errors.push({ time: new Date().toISOString(), message: String(error?.message ?? error) });
    if (errors.length > 100) errors.shift();
}

export function getErrorLog() {
    return errors.map(({ time, message }) => `${time} ${message}`).join('\n');
}

export function clearErrorLog() {
    errors.length = 0;
}
