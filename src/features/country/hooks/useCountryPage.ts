// src/pages/countries/hook/useCountryPage.ts
import { useCountryTable } from "./useCountryTable";
import { useCountryActions } from "./useCountryActions";
import { useModal } from "@/shared/hooks/useModal";
import type { TranslatedText } from "@/shared/types/types";
import type { Country } from "../model/types/country.types";

export function useCountryPage() {
  const table = useCountryTable();
  const modal = useModal<Country<TranslatedText>>();
  const actions = useCountryActions();

  return {
    ...table,
    ...modal,
    ...actions,
  };
}