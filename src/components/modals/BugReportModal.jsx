import React, { useState } from 'react';
import { t } from '../../i18n';
import { createBugReport, sendBugReport } from '../../services/bugReport';

const BugReportModal = ({ isOpen, onClose, context }) => {
    const [description, setDescription] = useState('');
    const [files, setFiles] = useState([]);
    const [status, setStatus] = useState('');
    if (!isOpen) return null;

    const submit = async (event) => {
        event.preventDefault();
        if (!description.trim()) return;
        try {
            const attachments = [
                new File([JSON.stringify(context.save ?? {}, null, 2)], 'save.json', { type: 'application/json' }),
                new File([context.logs ?? ''], 'logs.txt', { type: 'text/plain' }),
                ...files,
            ];
            await sendBugReport(createBugReport(description, context), attachments);
            setStatus('Report sent');
            setDescription('');
        } catch (error) {
            setStatus(error.message);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose}></div>
            <form
                onSubmit={submit}
                className="relative bg-stone-900 border-4 border-stone-600 rounded-2xl p-8 max-w-md mx-4 shadow-2xl"
            >
                <div className="flex flex-col items-center text-center gap-4">
                    <h2 className="text-3xl font-bold text-slate-300 uppercase tracking-wider mb-4">
                        {t('bugReport.title')}
                    </h2>
                    <p className="text-stone-400 text-xl">{t('bugReport.text')}</p>
                    <textarea
                        aria-label="Bug description"
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        placeholder="Describe what happened"
                        className="w-full min-h-32 p-3 rounded bg-stone-800 text-white border border-stone-600"
                    />
                    <input
                        aria-label="Bug attachments"
                        type="file"
                        multiple
                        onChange={(event) => setFiles([...event.target.files].slice(0, 5))}
                    />
                    <button type="submit" className="px-5 py-2 rounded bg-red-700 text-white font-bold">
                        Send report
                    </button>
                    {status && (
                        <p role="status" className="text-stone-300">
                            {status}
                        </p>
                    )}
                </div>
            </form>
        </div>
    );
};

export default BugReportModal;
