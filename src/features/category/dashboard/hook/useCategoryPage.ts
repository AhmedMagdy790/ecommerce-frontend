// src/feature/category/dashboard/hook/useCategoryPage.ts

import { useCategoryTable } from "./useCategoryTable";
import { useCategoryActions } from "./useCategoryActions";
import { useModal } from "@/shared/hooks/useModal";
import type { TranslatedText } from "@/shared/types/types";
import type { Category } from "../../model/types/category.types";

export function useCategoryPage() {
  const table = useCategoryTable();
  const modal = useModal<Category<TranslatedText>>();

  const actions = useCategoryActions(table.showTrashed);

  return {
    ...table,
    ...modal,
    ...actions,
  };
}