import { createContext, useContext, useState, useEffect } from 'react';
import { themeAPI } from '../services/api';

const ThemeContext = createContext(null);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState({
    font_family: 'Arial',
    primary_color: '#007bff',
    secondary_color: '#6c757d',
    background_color: '#ffffff',
    text_color: '#000000',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTheme();
  }, []);

  useEffect(() => {
    applyTheme();
  }, [theme]);

  const loadTheme = async () => {
    try {
      const response = await themeAPI.getTheme();
      setTheme(response.data);
    } catch (error) {
      // Theme loading is not critical, just use defaults
      console.warn('Failed to load theme, using defaults:', error);
      // Keep default theme values
    } finally {
      setLoading(false);
    }
  };

  const applyTheme = () => {
    const root = document.documentElement;
    root.style.setProperty('--primary-color', theme.primary_color);
    root.style.setProperty('--secondary-color', theme.secondary_color);
    root.style.setProperty('--background-color', theme.background_color);
    root.style.setProperty('--text-color', theme.text_color);
    root.style.setProperty('--font-family', theme.font_family);
    document.body.style.fontFamily = theme.font_family;
  };

  const updateTheme = async (newTheme) => {
    try {
      const response = await themeAPI.updateTheme(newTheme);
      setTheme(response.data);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || 'Theme update failed',
      };
    }
  };

  const value = {
    theme,
    loading,
    updateTheme,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

