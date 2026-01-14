import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { THEMES } from '../utils/constants';

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
    const [theme, setThemeState] = useState(() => {
        return localStorage.getItem('clarity-theme') || THEMES.SYSTEM;
    });

    const [resolvedTheme, setResolvedTheme] = useState('light');

    useEffect(() => {
        const root = document.documentElement;
        const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

        const applyTheme = () => {
            let isDark;
            if (theme === THEMES.DARK) {
                isDark = true;
            } else if (theme === THEMES.LIGHT) {
                isDark = false;
            } else {
                isDark = systemDark.matches;
            }

            root.setAttribute('data-theme', isDark ? 'dark' : 'light');
            setResolvedTheme(isDark ? 'dark' : 'light');
        };

        applyTheme();

        const listener = () => {
            if (theme === THEMES.SYSTEM) {
                applyTheme();
            }
        };

        systemDark.addEventListener('change', listener);
        return () => systemDark.removeEventListener('change', listener);
    }, [theme]);

    const setTheme = useCallback((newTheme) => {
        setThemeState(newTheme);
        localStorage.setItem('clarity-theme', newTheme);
    }, []);

    const value = {
        theme,
        setTheme,
        resolvedTheme,
        isDark: resolvedTheme === 'dark'
    };

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};
