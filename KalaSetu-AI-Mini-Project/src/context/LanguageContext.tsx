import { createContext, type ReactNode, useContext, useState } from 'react';

export type UiLanguage = 'en' | 'hi';

interface LanguageContextValue {
  lang: UiLanguage;
  setLang: (lang: UiLanguage) => void;
  toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<UiLanguage>('en');

  const toggleLang = () => setLang((prev) => (prev === 'en' ? 'hi' : 'en'));

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      lang: 'en',
      setLang: () => undefined,
      toggleLang: () => undefined,
    };
  }
  return ctx;
}
