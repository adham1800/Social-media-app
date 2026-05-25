import React, { createContext, useState, useEffect } from 'react';

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    const [isDarkMode, setIsDarkMode] = useState(() => {
        const saved = localStorage.getItem('theme');
        return saved ? saved === 'dark' : false;
    });

    useEffect(() => {
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
        
        if (isDarkMode) {
            document.documentElement.style.backgroundColor = '#1a1a1a';
            document.documentElement.style.color = '#ffffff';
            document.body.style.backgroundColor = '#1a1a1a';
            document.body.style.color = '#ffffff';
        } else {
            document.documentElement.style.backgroundColor = '#ffffff';
            document.documentElement.style.color = '#000000';
            document.body.style.backgroundColor = '#ffffff';
            document.body.style.color = '#000000';
        }
    }, [isDarkMode]);

    const toggleTheme = () => {
        setIsDarkMode(!isDarkMode);
    };

    const theme = {
        isDarkMode,
        bgColor: isDarkMode ? '#1a1a1a' : '#ffffff',
        textColor: isDarkMode ? '#ffffff' : '#000000',
        cardBg: isDarkMode ? '#2d2d2d' : '#ffffff',
        borderColor: isDarkMode ? '#404040' : '#e9ecef',
        navBg: isDarkMode ? '#262626' : '#ffffff',
        inputBg: isDarkMode ? '#3a3a3a' : '#ffffff',
        inputBorder: isDarkMode ? '#505050' : '#ced4da',
    };

    return (
        <ThemeContext.Provider value={{ ...theme, toggleTheme, isDarkMode }}>
            {children}
        </ThemeContext.Provider>
    );
};
