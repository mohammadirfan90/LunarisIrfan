import { useData } from '../contexts/DataContext';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { exportToPdf } from '../services/exportPdf';
import { exportToCsv } from '../services/exportCsv';
import { exportToJson } from '../services/exportJson';
import { CURRENCIES, THEMES } from '../utils/constants';
import Card, { CardBody, CardTitle } from '../components/ui/Card';
import Select from '../components/ui/Select';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icon';

const Settings = () => {
    const { transactions, categories, budgets, settings, updateSettings } = useData();
    const { theme, setTheme } = useTheme();
    const { lock } = useAuth();

    const handleExportPdf = () => {
        exportToPdf({
            transactions,
            categories,
            settings,
            period: 'All Time'
        });
    };

    const handleExportCsv = () => {
        exportToCsv(transactions, categories, settings?.currency);
    };

    const handleExportJson = () => {
        exportToJson({
            transactions,
            budgets,
            categories,
            settings
        });
    };

    const currencyOptions = CURRENCIES.map(c => ({
        value: c.code,
        label: `${c.symbol} ${c.name} (${c.code})`
    }));

    const themeOptions = [
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' },
        { value: 'system', label: 'System' }
    ];

    return (
        <div className="space-y-6 max-w-2xl">
            <div>
                <h2 className="text-2xl font-bold">Settings</h2>
                <p className="text-base-content/60">Customize your experience</p>
            </div>

            {/* Appearance */}
            <Card>
                <CardBody>
                    <CardTitle>Appearance</CardTitle>
                    <div className="mt-4 space-y-4">
                        <Select
                            label="Theme"
                            options={themeOptions}
                            value={theme}
                            onChange={(e) => setTheme(e.target.value)}
                        />
                    </div>
                </CardBody>
            </Card>

            {/* Currency */}
            <Card>
                <CardBody>
                    <CardTitle>Currency</CardTitle>
                    <div className="mt-4">
                        <Select
                            label="Display Currency"
                            options={currencyOptions}
                            value={settings?.currency || 'USD'}
                            onChange={(e) => updateSettings({ currency: e.target.value })}
                        />
                    </div>
                </CardBody>
            </Card>

            {/* Export Data */}
            <Card>
                <CardBody>
                    <CardTitle>Export Data</CardTitle>
                    <p className="text-sm text-base-content/60 mt-1">
                        Download your financial data in various formats
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                        <Button variant="secondary" onClick={handleExportPdf}>
                            <Icon name="file-text" size={18} />
                            Export PDF
                        </Button>
                        <Button variant="secondary" onClick={handleExportCsv}>
                            <Icon name="download" size={18} />
                            Export CSV
                        </Button>
                        <Button variant="secondary" onClick={handleExportJson}>
                            <Icon name="download" size={18} />
                            Backup JSON
                        </Button>
                    </div>
                </CardBody>
            </Card>

            {/* Security */}
            <Card>
                <CardBody>
                    <CardTitle>Security</CardTitle>
                    <p className="text-sm text-base-content/60 mt-1">
                        Your data is encrypted locally with your passphrase
                    </p>
                    <div className="mt-4">
                        <Button variant="secondary" onClick={lock}>
                            <Icon name="lock" size={18} />
                            Lock App Now
                        </Button>
                    </div>
                </CardBody>
            </Card>

            {/* About */}
            <Card>
                <CardBody>
                    <CardTitle>About Clarity Finance</CardTitle>
                    <div className="mt-4 text-sm text-base-content/60 space-y-2">
                        <p>Version 1.0.0</p>
                        <p>
                            A privacy-first personal finance app. Your data never leaves your device.
                            All information is encrypted locally using your passphrase.
                        </p>
                        <p className="text-warning">
                            ⚠️ If you forget your passphrase, your data cannot be recovered.
                        </p>
                    </div>
                </CardBody>
            </Card>
        </div>
    );
};

export default Settings;
