// components/AppName.jsx
"use client";

import { useTranslation } from "react-i18next";

const AppName = () => {
  const { t } = useTranslation();
  return (
    <span className="text-2xl font-bold bg-gradient-to-r from-teal-500 via-teal-600 to-teal-700 bg-clip-text text-transparent animate-gradient-x">
      {t("GramSehat")}
    </span>
  );
};

export default AppName;
