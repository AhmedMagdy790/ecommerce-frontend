// src/feature/navigation/dashboard/hook/useNavigationPage.ts


import { useModal } from "@/shared/hooks/useModal";
import { useNavigationTable } from "./useNavigationTable";
import { useNavigationActions } from "./useNavigationActions";
import type { TranslatedText } from "@/shared/types/types";
import type { NavMenu } from "../../model/types/navigation.types";

export function useNavigationPage() {
  const table = useNavigationTable();
  const modal = useModal<NavMenu<TranslatedText>>();

  const actions = useNavigationActions();

  return {
    ...table,
    ...modal,
    ...actions,
  };
}