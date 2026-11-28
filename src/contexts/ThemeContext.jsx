import { createContext, useContext } from "react";
import { useTheme } from '@/hooks/useTheme';

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children, startingTheme = "light" }) => {
    const { theme, setTheme, toggleTheme } = useTheme(startingTheme);

    return (
        <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }} >
            {children}
        </ThemeContext.Provider>
    );
};

export const useThemeContext = () => {
    const context = useContext(ThemeContext);

    if (!context) {
        throw new Error('useThemeContext must be used inside a ThemeProvider');
    }
    return context;
};