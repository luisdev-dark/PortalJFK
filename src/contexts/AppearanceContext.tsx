import React, { createContext, useContext, useState, useEffect } from 'react';

export type Theme = 'light' | 'dark';
export type FontSize = 'normal' | 'large';
export type Density = 'comfortable' | 'compact';

interface AppearanceSettings {
  theme: Theme;
  fontSize: FontSize;
  density: Density;
}

interface AppearanceContextType {
  settings: AppearanceSettings;
  updateSettings: (newSettings: Partial<AppearanceSettings>) => void;
  toggleTheme: () => void;
}

const AppearanceContext = createContext<AppearanceContextType | undefined>(undefined);

const defaultSettings: AppearanceSettings = {
  theme: 'light',
  fontSize: 'normal',
  density: 'comfortable',
};

export const AppearanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppearanceSettings>(() => {
    // Cargar configuración desde localStorage
    const saved = localStorage.getItem('appearance-settings');
    return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
  });

  // Guardar configuración en localStorage cuando cambie
  useEffect(() => {
    localStorage.setItem('appearance-settings', JSON.stringify(settings));
  }, [settings]);

  // Aplicar tema al documento
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(settings.theme);

    // Aplicar clases de configuración
    root.classList.remove('font-normal', 'font-large');
    root.classList.add(`font-${settings.fontSize}`);

    root.classList.remove('density-comfortable', 'density-compact');
    root.classList.add(`density-${settings.density}`);
  }, [settings]);

  const updateSettings = (newSettings: Partial<AppearanceSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const toggleTheme = () => {
    setSettings(prev => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light'
    }));
  };

  return (
    <AppearanceContext.Provider value={{ settings, updateSettings, toggleTheme }}>
      {children}
    </AppearanceContext.Provider>
  );
};

export const useAppearance = () => {
  const context = useContext(AppearanceContext);
  if (context === undefined) {
    throw new Error('useAppearance must be used within an AppearanceProvider');
  }
  return context;
};