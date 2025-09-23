"use client";

import { useEffect, useState, useRef } from "react";
import { Globe } from "lucide-react"; // globe icon
import i18n from "@/lib/i18n";

const languages = [
  { code: "en", label: "English" },
  { code: "pa", label: "ਪੰਜਾਬੀ" }, // Punjabi
  { code: "hi", label: "हिन्दी" },  // Hindi
  { code: "bn", label: "বাংলা" },  // Bengali
];

export default function LanguageSelector() {
  const [currentLang, setCurrentLang] = useState(i18n.language || "en");
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    // Set body dir based on current language (RTL or LTR)
    document.body.dir = i18n.dir(currentLang);
  }, [currentLang]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleChange = (lng) => {
    i18n.changeLanguage(lng);
    setCurrentLang(lng);
    setOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setOpen(!open)}
        className="p-2 rounded-full hover:bg-gray-200"
        title="Select Language"
      >
        <Globe className="w-6 h-6" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-36 bg-white border rounded-md shadow-lg z-50">
          {languages.map((lng) => (
            <button
              key={lng.code}
              onClick={() => handleChange(lng.code)}
              className={`w-full text-left px-4 py-2 hover:bg-teal-100 rounded-md ${
                currentLang === lng.code ? "bg-teal-500 text-white" : "text-gray-700"
              }`}
            >
              {lng.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
