import { useCallback, useState } from 'react';
import ParentalVerificationModal from '../ui/ParentalVerificationModal';

const CleaningGame = ({ challenge, onSuccess }) => {
    const [isVerificationOpen, setIsVerificationOpen] = useState(false);

    const handleVerified = useCallback(() => {
        setIsVerificationOpen(false);
        onSuccess(challenge?.answer);
    }, [challenge?.answer, onSuccess]);

    return (
        <>
            <button
                onClick={() => setIsVerificationOpen(true)}
                className="w-full bg-green-600 hover:bg-green-500 text-white text-3xl font-bold py-4 rounded shadow-[0_4px_0_#166534] active:shadow-none active:translate-y-[4px] transition-all"
            >
                Complete!
            </button>
            <ParentalVerificationModal
                isOpen={isVerificationOpen}
                onClose={() => setIsVerificationOpen(false)}
                onVerified={handleVerified}
            />
        </>
    );
};

export default CleaningGame;
