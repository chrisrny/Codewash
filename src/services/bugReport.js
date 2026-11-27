// Construit et envoie un bug report au contact de src/config/bug-report.json (DEBT-15).
// L'envoi passe par un webhook Discord : un message, plus des fichiers joints.
// Comment changer le contact : docs/BUG_REPORT.md
import config from '../config/bug-report.json';
import { version } from '../../package.json';
import { exportAllSaves, loadCurrentProfile } from './storage';
import { getErrorLog } from './errorLog';
import { getLanguage } from '../i18n';
import { now } from './clock';

export function getContact() {
    return config;
}

export function isContactConfigured(contact = config) {
    return Boolean(contact.webhookUrl);
}

export function createBugReport(description, context) {
    return {
        description: description.trim(),
        sentAt: new Date(now()).toISOString(),
        version: import.meta.env.VITE_APP_VERSION ?? 'dev',
        language: context.language,
        profile: context.profile,
        browser: navigator.userAgent,
    };
}

// Ce que le joueur a écrit, plus les infos utiles pour retrouver le bug
export function buildReportText(description) {
    return [
        'Bug report CodeWash',
        `Date : ${new Date(now()).toISOString()}`,
        `Version : ${version}`,
        `Langue : ${getLanguage()}`,
        `Profil : ${loadCurrentProfile()}`,
        `Navigateur : ${navigator.userAgent}`,
        '',
        'Description :',
        description,
    ].join('\n');
}

// report = { description, screenshots, withSave, withLogs }
export function buildReportForm({ description, screenshots = [], withSave, withLogs }) {
    const text = buildReportText(description);
    const files = [new File([text], 'report.txt', { type: 'text/plain' })];
    if (withSave) {
        files.push(new File([JSON.stringify(exportAllSaves(), null, 2)], 'save.json', { type: 'application/json' }));
    }
    if (withLogs) {
        files.push(new File([getErrorLog() || 'Aucune erreur'], 'logs.txt', { type: 'text/plain' }));
    }
    files.push(...screenshots);

    const form = new FormData();
    // Discord coupe les messages à 2000 caractères : le rapport complet est aussi dans report.txt
    form.append('payload_json', JSON.stringify({ content: text.slice(0, 1900) }));
    files.forEach((file, i) => form.append(`files[${i}]`, file, file.name));
    return form;
}

export async function sendBugReport(report, contact = config) {
    const target = Array.isArray(contact) ? config : contact;
    if (!isContactConfigured(target)) {
        throw new Error(
            Array.isArray(contact) ? 'Le contact bug report n’est pas configuré.' : 'Aucun contact configuré'
        );
    }
    const body = Array.isArray(contact)
        ? (() => {
              const form = new FormData();
              form.append(
                  'payload_json',
                  JSON.stringify({ content: `\`\`\`json\n${JSON.stringify(report, null, 2)}\n\`\`\`` })
              );
              contact.slice(0, 7).forEach((file, index) => form.append(`files[${index}]`, file));
              return form;
          })()
        : buildReportForm(report);
    const response = await fetch(target.webhookUrl, { method: 'POST', body });
    if (!response.ok) throw new Error(`Envoi refusé (${response.status})`);
}
