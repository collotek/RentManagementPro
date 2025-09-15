import React from 'react';

export type CurrencySettings = {
  code: string; // e.g., 'KES'
  locale: string; // e.g., 'en-KE'
};

type CurrencyContextValue = {
  settings: CurrencySettings;
  setSettings: (s: CurrencySettings) => void;
};

const DEFAULT_SETTINGS: CurrencySettings = {
  code: 'KES',
  locale: 'en-KE',
};

export const CurrencyContext = React.createContext<CurrencyContextValue>({
  settings: DEFAULT_SETTINGS,
  setSettings: () => {},
});

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettingsState] = React.useState<CurrencySettings>(() => {
    try {
      const stored = localStorage.getItem('currencySettings');
      if (stored) return JSON.parse(stored);
    } catch {}
    return DEFAULT_SETTINGS;
  });

  const setSettings = (s: CurrencySettings) => {
    setSettingsState(s);
    try {
      localStorage.setItem('currencySettings', JSON.stringify(s));
    } catch {}
  };

  return (
    <CurrencyContext.Provider value={{ settings, setSettings }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => React.useContext(CurrencyContext);





