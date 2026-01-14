import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import Icon from '../ui/Icon';

const Header = ({ title, onMenuClick }) => {
    const { lock } = useAuth();
    const { theme, setTheme } = useTheme();

    const toggleTheme = () => {
        if (theme === 'light') setTheme('dark');
        else if (theme === 'dark') setTheme('system');
        else setTheme('light');
    };

    const themeIcon = theme === 'light' ? 'sun' : theme === 'dark' ? 'moon' : 'settings';
    const themeLabel = theme === 'light' ? 'Light' : theme === 'dark' ? 'Dark' : 'System';

    return (
        <header className="navbar bg-base-100 border-b border-base-300 px-4 md:px-6">
            <div className="flex-1 gap-3">
                <button
                    className="btn btn-ghost btn-circle md:hidden"
                    onClick={onMenuClick}
                    aria-label="Toggle menu"
                >
                    <Icon name="menu" size={24} />
                </button>
                <h1 className="text-xl font-semibold">{title}</h1>
            </div>

            <div className="flex-none gap-2">
                <div className="tooltip tooltip-bottom" data-tip={`Theme: ${themeLabel}`}>
                    <button
                        className="btn btn-ghost btn-circle"
                        onClick={toggleTheme}
                        aria-label={`Theme: ${themeLabel}`}
                    >
                        <Icon name={themeIcon} size={20} />
                    </button>
                </div>

                <div className="tooltip tooltip-bottom" data-tip="Lock app">
                    <button
                        className="btn btn-ghost btn-circle"
                        onClick={lock}
                        aria-label="Lock app"
                    >
                        <Icon name="lock" size={20} />
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;
