import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { validatePassphrase } from '../utils/validators';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icon';

const Setup = () => {
    const { setup } = useAuth();
    const [step, setStep] = useState(1);
    const [passphrase, setPassphrase] = useState('');
    const [confirmPassphrase, setConfirmPassphrase] = useState('');
    const [showPassphrase, setShowPassphrase] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const validation = validatePassphrase(passphrase);

    const strengthColors = {
        weak: 'bg-error',
        medium: 'bg-warning',
        strong: 'bg-success'
    };

    const handleContinue = () => {
        if (!validation.valid) {
            setError(validation.errors[0]);
            return;
        }
        setError('');
        setStep(2);
    };

    const handleSetup = async () => {
        if (passphrase !== confirmPassphrase) {
            setError('Passphrases do not match');
            return;
        }

        setLoading(true);
        setError('');

        const success = await setup(passphrase);
        if (!success) {
            setError('Failed to set up encryption. Please try again.');
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-base-200 flex items-center justify-center p-4">
            <div className="card bg-base-100 w-full max-w-md shadow-xl">
                <div className="card-body">
                    {/* Logo */}
                    <div className="flex items-center justify-center gap-2 text-primary mb-6">
                        <Icon name="dollar" size={40} />
                        <span className="text-3xl font-bold text-base-content">Clarity</span>
                    </div>

                    {step === 1 ? (
                        <>
                            <h2 className="text-xl font-bold text-center">Welcome to Clarity Finance</h2>
                            <p className="text-center text-base-content/60 mt-2">
                                Create a passphrase to encrypt your data. This keeps your finances private.
                            </p>

                            <div className="alert alert-warning mt-4">
                                <Icon name="zap" size={20} />
                                <span className="text-sm">
                                    Remember this passphrase! If you forget it, your data cannot be recovered.
                                </span>
                            </div>

                            <div className="form-control mt-6">
                                <label className="label">
                                    <span className="label-text font-medium">Create Passphrase</span>
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassphrase ? 'text' : 'password'}
                                        className="input input-bordered w-full pr-12"
                                        placeholder="Enter a strong passphrase"
                                        value={passphrase}
                                        onChange={(e) => setPassphrase(e.target.value)}
                                    />
                                    <button
                                        type="button"
                                        className="absolute right-3 top-1/2 -translate-y-1/2 btn btn-ghost btn-sm btn-circle"
                                        onClick={() => setShowPassphrase(!showPassphrase)}
                                    >
                                        <Icon name={showPassphrase ? 'eye-off' : 'eye'} size={18} />
                                    </button>
                                </div>

                                {/* Strength Indicator */}
                                {passphrase && (
                                    <div className="mt-2">
                                        <div className="flex gap-1">
                                            <div className={`h-1 flex-1 rounded ${validation.strength !== 'weak' ? strengthColors[validation.strength] : 'bg-base-300'}`} />
                                            <div className={`h-1 flex-1 rounded ${validation.strength === 'medium' || validation.strength === 'strong' ? strengthColors[validation.strength] : 'bg-base-300'}`} />
                                            <div className={`h-1 flex-1 rounded ${validation.strength === 'strong' ? strengthColors.strong : 'bg-base-300'}`} />
                                        </div>
                                        <span className="text-xs text-base-content/60 capitalize">
                                            Strength: {validation.strength}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {error && (
                                <div className="text-error text-sm mt-2">{error}</div>
                            )}

                            <Button
                                className="mt-6"
                                fullWidth
                                onClick={handleContinue}
                                disabled={!passphrase}
                            >
                                Continue
                            </Button>
                        </>
                    ) : (
                        <>
                            <h2 className="text-xl font-bold text-center">Confirm Passphrase</h2>
                            <p className="text-center text-base-content/60 mt-2">
                                Enter your passphrase again to confirm.
                            </p>

                            <div className="form-control mt-6">
                                <label className="label">
                                    <span className="label-text font-medium">Confirm Passphrase</span>
                                </label>
                                <input
                                    type={showPassphrase ? 'text' : 'password'}
                                    className="input input-bordered w-full"
                                    placeholder="Re-enter your passphrase"
                                    value={confirmPassphrase}
                                    onChange={(e) => setConfirmPassphrase(e.target.value)}
                                />
                            </div>

                            {error && (
                                <div className="text-error text-sm mt-2">{error}</div>
                            )}

                            <div className="flex gap-2 mt-6">
                                <Button
                                    variant="ghost"
                                    onClick={() => setStep(1)}
                                    className="flex-1"
                                >
                                    Back
                                </Button>
                                <Button
                                    className="flex-1"
                                    onClick={handleSetup}
                                    loading={loading}
                                    disabled={!confirmPassphrase}
                                >
                                    Complete Setup
                                </Button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Setup;
