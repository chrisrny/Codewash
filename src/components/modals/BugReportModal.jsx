import React, { useState } from 'react';
import { t } from '../../i18n';
import { getContact, isContactConfigured, sendBugReport } from '../../services/bugReport';

// Discord accepte 10 fichiers par message : report, save, logs + 5 captures max
const MAX_SCREENSHOTS = 5;

const STATUS_STYLES = {
    sent: 'text-green-400',
    error: 'text-red-400',
    noContact: 'text-yellow-400',
};

const StatusMessage = ({ status }) => {
    if (!STATUS_STYLES[status]) return null;
    return <p className={`${STATUS_STYLES[status]} text-sm mb-4`}>{t(`bugReport.${status}`)}</p>;
};

const Checkbox = ({ checked, onChange, label }) => (
    <label className="flex items-center gap-3 mb-2 cursor-pointer text-stone-300">
        <input
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            className="w-4 h-4 accent-yellow-400"
        />
        {label}
    </label>
);

const BugReportModal = ({ isOpen, onClose }) => {
    const [description, setDescription] = useState('');
    const [screenshots, setScreenshots] = useState([]);
    const [withSave, setWithSave] = useState(true);
    const [withLogs, setWithLogs] = useState(true);
    const [status, setStatus] = useState('idle');

    if (!isOpen) return null;

    const configured = isContactConfigured();
    const sending = status === 'sending';
    const canSend = configured && description.trim() !== '' && !sending;

    const handleClose = () => {
        setStatus('idle');
        onClose();
    };

    const handleSend = async () => {
        setStatus('sending');
        try {
            await sendBugReport({ description, screenshots, withSave, withLogs });
            setStatus('sent');
            setDescription('');
            setScreenshots([]);
        } catch (error) {
            console.error('[Bug report] Envoi raté :', error);
            setStatus('error');
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={handleClose}></div>
            <div className="relative bg-stone-900 border-4 border-stone-600 rounded-2xl p-8 max-w-lg w-full mx-4 shadow-2xl">
                <h2 className="text-3xl font-bold text-slate-300 uppercase tracking-wider mb-2 text-center">
                    {t('bugReport.title')}
                </h2>
                <p className="text-stone-400 text-lg mb-4 text-center">{t('bugReport.text')}</p>

                <label className="block text-stone-300 mb-1">{t('bugReport.description')}</label>
                <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={t('bugReport.placeholder')}
                    rows={4}
                    className="w-full mb-4 p-3 rounded-lg bg-black/40 border-2 border-stone-600 text-white focus:border-yellow-400 outline-none"
                />

                <label className="block text-stone-300 mb-1">{t('bugReport.screenshots')}</label>
                <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => setScreenshots([...e.target.files].slice(0, MAX_SCREENSHOTS))}
                    className="block w-full mb-1 text-sm text-stone-400 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-stone-700 file:text-white"
                />
                <p className="text-stone-500 text-xs mb-4">
                    {t('bugReport.screenshotCount', { count: screenshots.length, max: MAX_SCREENSHOTS })}
                </p>

                <Checkbox checked={withSave} onChange={setWithSave} label={t('bugReport.withSave')} />
                <Checkbox checked={withLogs} onChange={setWithLogs} label={t('bugReport.withLogs')} />

                <p className="text-stone-500 text-xs mt-2 mb-4">
                    {t('bugReport.sentTo', { contact: getContact().contactName })}
                </p>
                <StatusMessage status={configured ? status : 'noContact'} />

                <div className="flex gap-4">
                    <button
                        type="button"
                        onClick={handleClose}
                        className="flex-1 bg-stone-700 hover:bg-stone-600 text-white py-3 px-6 rounded-lg font-bold uppercase tracking-wider border-2 border-stone-500"
                    >
                        {t('bugReport.close')}
                    </button>
                    <button
                        type="button"
                        onClick={handleSend}
                        disabled={!canSend}
                        className={`flex-1 py-3 px-6 rounded-lg font-bold uppercase tracking-wider border-2 ${
                            canSend
                                ? 'bg-yellow-600 hover:bg-yellow-500 text-white border-yellow-400 cursor-pointer'
                                : 'bg-stone-800 text-stone-500 border-stone-600 cursor-not-allowed'
                        }`}
                    >
                        {sending ? t('bugReport.sending') : t('bugReport.send')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BugReportModal;
