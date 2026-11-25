import config from '../config/bug-report.json';

export function createBugReport(description, context) {
    return {
        description: description.trim(),
        sentAt: new Date().toISOString(),
        version: import.meta.env.VITE_APP_VERSION ?? 'dev',
        language: context.language,
        profile: context.profile,
        browser: navigator.userAgent,
    };
}

export async function sendBugReport(report, attachments = []) {
    if (!config.webhookUrl) throw new Error('Le contact bug report n’est pas configuré.');

    const body = new FormData();
    body.append('payload_json', JSON.stringify({ content: `\`\`\`json\n${JSON.stringify(report, null, 2)}\n\`\`\`` }));
    attachments.slice(0, 7).forEach((file, index) => body.append(`files[${index}]`, file));
    const response = await fetch(config.webhookUrl, { method: 'POST', body });
    if (!response.ok) throw new Error('Impossible d’envoyer le rapport.');
}
