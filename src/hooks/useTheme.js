import { useState } from "react";

export const useTheme = (startingTheme = 'light') => {
    const [theme, setTheme] = useState(
        startingTheme === 'dark' ? 'dark' : 'light'
    );

    const validateTheme = (themeValue) => {
        if (themeValue  === 'dark') {
            setTheme('dark');
        } else {
            setTheme('light');
        }
    };

    const toggleTheme = () => {
        setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
    };

    return {
        theme,
        setTheme: validateTheme,
        toggleTheme,
    };
};

