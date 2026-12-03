// src/features/product/schema/productSchema.ts
import { variantSchema } from "@/features/product-variants/model/schema/variantSchema";
import { createTranslatedSchema } from "@/shared/utils/schemas";
import { z } from "zod";
import { ProductStatus } from "../types/product.types";

export const ProductGalleryItemSchema = z.object({
  id: z.number().or(z.string()),
  url: z.string().url(),
  thumbnail_url: z.string().url().optional(),
  name: z.string().optional(),
  source: z.enum(["upload", "url"]).optional(),
});


// ==========================================
// 3. Main Product Schema (Dynamic & Unified)
// ==========================================
export const productSchema = z.object({
  id: z.union([z.number(), z.string()]).optional(),
  
  // مثال على تمرير رسالة مخصصة لاسم المنتج أو الوصف عند الحاجة:
  name: createTranslatedSchema(true, "اسم المنتج باللغة الأساسية مطلوب"),
  description: createTranslatedSchema(false),

  category_id: z.union([z.string(), z.number()])
    .refine((val) => String(val).trim() !== "", {
      message: "التصنيف مطلوب",
    }),

  brand_id: z.union([z.string(), z.number()]).optional(),
  
  status: z.enum(ProductStatus),
  
  is_featured: z.boolean().default(false).transform((val) => Boolean(val)),
  
  variants: z.array(variantSchema).min(1, "يجب إضافة متغير واحد على الأقل للمنتج"),

  featured_image: z.instanceof(File).nullable().optional(),
  featured_image_url: z.string().url().optional().or(z.literal("")),
  featured_image_id: z.number().nullable().optional(),

  gallery: z.array(
    z.union([
      z.instanceof(File),
      z.string().url(),
      ProductGalleryItemSchema,
    ])
  ),
  remove_featured_image: z.boolean().default(false),
  remove_images: z.array(z.number()).default([]),
});

// ==========================================
// 4. Types Export
// ==========================================
export type ProductFormData = z.infer<typeof productSchema>;
export type ProductFormInput = z.input<typeof productSchema>;