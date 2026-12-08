// src/app/shell/Navbar/CountrySelector.tsx
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useRegion } from "@/shared/context/RegionContext";
import { useLang } from "@/shared/context/LanguageContext";
import { getLocalizedName } from "@/shared/utils/localizeName";
import CustomSelect from "@/shared/components/CustomSelect";
import type { Option } from "@/shared/components/CustomSelect";

export default function CountrySelector() {
  const { t } = useTranslation("common");
  const { selectedCountry, countries, changeCountry, isLoading } = useRegion();
  const { lang, isRTL } = useLang();

  const countryOptions: Option[] = useMemo(() => {
    return countries.map((country) => {
      const displayName = getLocalizedName(country.name, lang);
      return {
        label: `${displayName} (${country.currency})`,
        value: country.id,
      };
    });
  }, [countries, lang]);

  if (isLoading || !selectedCountry) {
    return (
      <div
        dir={isRTL ? "rtl" : "ltr"}
        aria-label={t("loading", "جاري التحميل")}
        aria-busy="true"
        className="h-9 w-32 animate-pulse rounded-control bg-surface-muted"
      />
    );
  }

  const handleChange = (val: Option["value"] | Option["value"][] | "") => {
    if (val === "" || Array.isArray(val)) return;

    const found = countries.find((c) => String(c.id) === String(val));
    if (found && found.id !== selectedCountry.id) {
      changeCountry(found);
    }
  };

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="w-40 shrink-0">
      <CustomSelect
        options={countryOptions}
        value={selectedCountry.id}
        onChange={handleChange}
        placeholder={t("navbar.selectCountry", "اختر الدولة")}
        aria-label={t("navbar.selectCountry", "اختر الدولة")}
      />
    </div>
  );
}