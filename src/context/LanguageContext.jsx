import { useEffect, useState } from "react";
import { LanguageContext } from "./useLanguage";

import en from "../translations/en";
import kh from "../translations/kh";

const translations = {
  en,
  kh,
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(function () {
    try {
      const savedLanguage = localStorage.getItem("khmer-life-helper-language");
      return savedLanguage === "kh" ? "kh" : "en";
    } catch {
      return "en";
    }
  });

  useEffect(
    function () {
      try {
        localStorage.setItem("khmer-life-helper-language", language);
      } catch {
        // Ignore storage errors in restricted environments
      }

      document.body.classList.remove("english", "khmer");
      document.body.classList.add(language === "kh" ? "khmer" : "english");
      document.documentElement.lang = language === "kh" ? "km" : "en";
    },
    [language],
  );

  function changeLanguage(newLanguage) {
    if (newLanguage === "en" || newLanguage === "kh") {
      setLanguage(newLanguage);
    }
  }

  function t(key) {
    if (typeof key !== "string" || !key) {
      return "";
    }

    const keys = key.split(".");
    let value = translations[language];

    for (const item of keys) {
      value = value?.[item];
    }

    return typeof value === "string" ? value : key;
  }

  return (
    <LanguageContext.Provider
      value={{
        language,
        changeLanguage,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}
