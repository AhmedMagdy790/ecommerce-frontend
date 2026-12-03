
import { z } from "zod";
import type { TranslatedText } from "../types/types";
import { useLanguageStore } from "@/features/language/store/useLanguageStore";

export function createTranslatedSchema(
  isRequired?: true,
  customMessage?: string
): z.ZodType<TranslatedText>;

export function createTranslatedSchema(
  isRequired: false,
  customMessage?: string
): z.ZodType<TranslatedText | null | undefined>;

export function createTranslatedSchema(
  isRequired: boolean = true,
  customMessage?: string
):
  | z.ZodType<TranslatedText>
  | z.ZodType<TranslatedText | null | undefined> {

  const { activeLanguages } = useLanguageStore.getState();

  const defaultLanguage =
    activeLanguages.find((language) => language.isDefault) ??
    activeLanguages[0];

  const shape: Record<string, z.ZodTypeAny> = {};

  activeLanguages.forEach((language) => {
    const isDefault = language.code === defaultLanguage?.code;

    if (isDefault && isRequired) {
      const message =
        customMessage ??
        `هذا الحقل مطلوب (${language.nativeName || language.code})`;

      shape[language.code] = z
        .string({ message })
        .trim()
        .min(1, message);
    } else {
      shape[language.code] = z
        .string()
        .nullable()
        .optional()
        .transform((value) => value ?? "");
    }
  });

  const schema = z.object(shape);

  return isRequired
    ? (schema as unknown as z.ZodType<TranslatedText>)
    : (schema.nullable().optional() as unknown as z.ZodType<
        TranslatedText | null | undefined
      >);
}