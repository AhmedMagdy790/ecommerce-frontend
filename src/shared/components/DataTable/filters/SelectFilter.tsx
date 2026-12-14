// src/shared/components/DataTable/filters/SelectFilter.tsx
import React from "react";
import { useTranslation } from "react-i18next";
import CustomSelect, { type Option } from "../../CustomSelect";


interface SelectFilterProps {
    id?: string | number;
    value: string | number | boolean | undefined;
    onChange: (value: unknown) => void;
    options?: Option[];
}

export const SelectFilter: React.FC<SelectFilterProps> = ({
    id,
    value,
    onChange,
    options = [],
}) => {
    const { t } = useTranslation("common");

    return (
        <CustomSelect
            id={id !== undefined ? String(id) : undefined}
            searchStatus={true}
            value={value}
            onChange={onChange}
            options={options}
            placeholder={t("all", "All")}
        />
    );
};