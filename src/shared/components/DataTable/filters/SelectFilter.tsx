// src/shared/components/DataTable/filters/SelectFilter.tsx
import React from "react";
import { useTranslation } from "react-i18next";
import CustomSelect, { type Option } from "../../CustomSelect";

interface SelectFilterProps {
  id?: string | number;
  value: string | number | boolean | undefined;
  onChange: (value: unknown) => void;
  options?: Option[];
  placeholder?: string;
}

export const SelectFilter: React.FC<SelectFilterProps> = ({
  id,
  value,
  onChange,
  options = [],
  placeholder,
}) => {
  const { t } = useTranslation("common");

  const handleSelectChange = (selected: unknown) => {
    if (selected && typeof selected === "object" && "value" in selected) {
      onChange((selected as Option).value);
      return;
    }
    onChange(selected);
  };

  return (
    <CustomSelect
      id={id !== undefined ? String(id) : undefined}
      searchStatus={true}
      value={value ?? ""}
      onChange={handleSelectChange}
      options={options}
      placeholder={placeholder ?? t("all", "All")}
    />
  );
};