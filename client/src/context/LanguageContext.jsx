import { createContext, useContext, useEffect, useState } from "react";

import { translations } from "@/data/data";

const LanguageContext = createContext(null);
const LANGUAGE_STORAGE_KEY = "crown-kwt-language";

const getInitialLanguage = () => {
    if (typeof window === "undefined") {
        return "ar";
    }

    const storedLanguage = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return storedLanguage === "en" || storedLanguage === "ar"
        ? storedLanguage
        : "ar";
};

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState(getInitialLanguage);

    const toggleLanguage = () => {
        setLanguage((prev) => (prev === "en" ? "ar" : "en"));
    };

    const t = translations[language];

    useEffect(() => {
        document.documentElement.lang = language;
        document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    }, [language]);

    return (
        <LanguageContext.Provider
            value={{
                language,
                setLanguage,
                toggleLanguage,
                t,
            }}
        >
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => {
    const context = useContext(LanguageContext);

    if (!context) {
        throw new Error("useLanguage must be used inside LanguageProvider");
    }

    return context;
};
