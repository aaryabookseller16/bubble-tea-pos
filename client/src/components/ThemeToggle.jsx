/**
 * This file toggles the contrast view for the site
 * 
 * Author: Suhas Guddeti 
 */

import { useEffect, useState } from 'react';

export default function ThemeToggle() {
    const [isHighContrast, setIsHighContrast] = useState(false);

    useEffect(() => {
        // Check if high contrast theme is saved in localStorage
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'high-contrast') {
            document.documentElement.classList.add('high-contrast-theme');
            setIsHighContrast(true);
        }
    }, []);

    const toggleTheme = () => {
        if (isHighContrast) {
            // Switch to normal theme
            document.documentElement.classList.remove('high-contrast-theme');
            localStorage.setItem('theme', 'normal');
            setIsHighContrast(false);
        } else {
            // Switch to high contrast theme
            document.documentElement.classList.add('high-contrast-theme');
            localStorage.setItem('theme', 'high-contrast');
            setIsHighContrast(true);
        }
    };

    return (
        <button 
            className="theme-toggle-button"
            onClick={toggleTheme}
            title={isHighContrast ? 'Switch to Normal Theme' : 'Switch to High Contrast Theme'}
        >
            {isHighContrast ? 'Default' : 'High Contrast'}
        </button>
    );
}
