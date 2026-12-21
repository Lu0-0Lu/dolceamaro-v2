import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

const STORAGE_KEY = 'dolceamaro_theme';

const ThemeContext = createContext(null);

const getInitialTheme = () => {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === 'dark' || saved === 'light') return saved;
    } catch {
        // Ignore storage errors in restricted browsing modes
    }

    if (typeof window !== 'undefined' && window.matchMedia) {
        return window.matchMedia('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light';
    }

    return 'light';
};

export const ThemeProvider = ({ children }) => {
    const [theme, setTheme] = useState(getInitialTheme);
    const themeTransitionRef = useRef(null);
    const fallbackTimerRef = useRef(null);

    useEffect(() => {
        const root = document.documentElement;
        root.classList.toggle('dark', theme === 'dark');
        root.setAttribute('data-theme', theme);
        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch {
            // Ignore write errors
        }
    }, [theme]);

    useEffect(() => {
        return () => {
            if (fallbackTimerRef.current) {
                clearTimeout(fallbackTimerRef.current);
            }
            document.documentElement.classList.remove(
                'theme-vt',
                'theme-transitioning'
            );
        };
    }, []);

    const toggleTheme = () => {
        const root = document.documentElement;
        const currentTheme = root.getAttribute('data-theme') || theme;
        const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
        const prefersReducedMotion =
            typeof window !== 'undefined' &&
            window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

        const applyTheme = () => {
            root.classList.toggle('dark', nextTheme === 'dark');
            root.setAttribute('data-theme', nextTheme);
            setTheme(nextTheme);
        };

        // Smooth GPU dimmer cross-fade across gradients, shadows, and logos
        if (
            typeof document !== 'undefined' &&
            typeof document.startViewTransition === 'function' &&
            !prefersReducedMotion
        ) {
            root.classList.remove('theme-transitioning');
            root.classList.add('theme-vt');

            const transition = document.startViewTransition(() => {
                flushSync(applyTheme);
            });
            themeTransitionRef.current = transition;

            transition.ready?.catch(() => {});
            transition.finished
                ?.catch(() => {})
                .finally(() => {
                    if (themeTransitionRef.current === transition) {
                        root.classList.remove('theme-vt');
                        themeTransitionRef.current = null;
                    }
                });
            return;
        }

        // Synchronized CSS fallback for browsers without View Transitions
        if (!prefersReducedMotion) {
            root.classList.add('theme-transitioning');
            if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
            fallbackTimerRef.current = setTimeout(() => {
                root.classList.remove('theme-transitioning');
                fallbackTimerRef.current = null;
            }, 420);
        }

        applyTheme();
    };

    return (
        <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useThemeContext = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useThemeContext must be used inside ThemeProvider');
    }
    return context;
};