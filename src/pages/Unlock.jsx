import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icon';

const Unlock = () => {
    const { unlock, error, clearError } = useAuth();
    const [passphrase, setPassphrase] = useState('');
    const [showPassphrase, setShowPassphrase] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleUnlock = async (e) => {
        e.preventDefault();
        if (!passphrase) return;

        setLoading(true);
        await unlock(passphrase);
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-base-200 flex items-center justify-center p-4">
            <div className="card bg-base-100 w-full max-w-md shadow-xl">
                <div className="card-body">
                    {/* Logo */}
                    <div className="flex items-center justify-center gap-2 text-primary mb-6">
                        <Icon name="lock" size={40} />
                        <span className="text-3xl font-bold text-base-content">Clarity</span>
                    </div>

                    <h2 className="text-xl font-bold text-center">Welcome Back</h2>
                    <p className="text-center text-base-content/60 mt-2">
                        Enter your passphrase to unlock your data.
                    </p>

                    <form onSubmit={handleUnlock} className="mt-6">
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text font-medium">Passphrase</span>
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassphrase ? 'text' : 'password'}
                                    className={`input input-bordered w-full pr-12 ${error ? 'input-error' : ''}`}
                                    placeholder="Enter your passphrase"
                                    value={passphrase}
                                    onChange={(e) => {
                                        setPassphrase(e.target.value);
                                        clearError();
                                    }}
                                    autoFocus
                                />
                                <button
                                    type="button"
                                    className="absolute right-3 top-1/2 -translate-y-1/2 btn btn-ghost btn-sm btn-circle"
                                    onClick={() => setShowPassphrase(!showPassphrase)}
                                >
                                    <Icon name={showPassphrase ? 'eye-off' : 'eye'} size={18} />
                                </button>
                            </div>
                            {error && (
                                <label className="label">
                                    <span className="label-text-alt text-error">{error}</span>
                                </label>
                            )}
                        </div>

                        <Button
                            type="submit"
                            className="mt-6"
                            fullWidth
                            loading={loading}
                            disabled={!passphrase}
                        >
                            <Icon name="unlock" size={18} />
                            Unlock
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Unlock;
