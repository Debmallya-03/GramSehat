import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

// Inline translations instead of backend JSON
const resources = {
  en: {
    translation: {
      app_name: "GramSehat",
      sign_in: "Sign In",
      admin_dashboard: "Admin Dashboard",
      doctor_dashboard: "Doctor Dashboard",
      health_desk: "Health Desk",
      complete_profile: "Complete Profile",
    },
  },
  fr: {
    translation: {
      app_name: "GramSehat",
      sign_in: "Se Connecter",
      admin_dashboard: "Tableau Admin",
      doctor_dashboard: "Tableau Docteur",
      health_desk: "Espace Santé",
      complete_profile: "Compléter le Profil",
    },
  },
  hi: {
    translation: {
      app_name: "GramSehat",
      sign_in: "साइन इन",
      admin_dashboard: "एडमिन डैशबोर्ड",
      doctor_dashboard: "डॉक्टर डैशबोर्ड",
      health_desk: "हेल्थ डेस्क",
      complete_profile: "प्रोफ़ाइल पूरी करें",
    },
  },
  ar: {
    translation: {
      app_name: "جرامصحت",
      sign_in: "تسجيل الدخول",
      admin_dashboard: "لوحة المسؤول",
      doctor_dashboard: "لوحة الطبيب",
      health_desk: "مكتب الصحة",
      complete_profile: "أكمل الملف الشخصي",
    },
  },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    debug: true,
    fallbackLng: "en",
    returnObjects: true,
    interpolation: {
      escapeValue: false, // React already escapes by default
    },
    supportedLngs: ["en", "pa", "hi", "bn"],
  });

// ✅ Add dir() helper for RTL support
if (typeof i18n.dir !== "function") {
  i18n.dir = function (lng) {
    const lang = lng || this.language;
    const rtlLangs = ["ar", "he", "fa", "ur"];
    return rtlLangs.includes(lang) ? "rtl" : "ltr";
  };
}

export default i18n;
