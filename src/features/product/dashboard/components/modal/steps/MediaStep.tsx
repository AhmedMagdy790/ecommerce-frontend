import { useCallback } from "react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

import type { ProductFormData } from "../../../../model/schema/productSchema";
import type { ProductGalleryItem } from "../../../../model/types/product.types";
import type { UploadImageEntry } from "@/shared/components/uploadImage/types";
import UploadImage from "@/shared/components/uploadImage/UploadImage";



function isExistingImage(
  item: UploadImageEntry
): item is ProductGalleryItem {
  return (
    typeof item === "object" &&
    !(item instanceof File) &&
    "id" in item
  );
}

export default function MediaStep() {
  const { t } = useTranslation("product");

  const {
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useFormContext<ProductFormData>();

  const gallery = watch("gallery");
  const featuredImage = watch("featured_image");
  const featuredImageUrl = watch("featured_image_url");

  const featuredImageValue =
    featuredImage instanceof File
      ? featuredImage
      : featuredImageUrl || null;


  const handleFeaturedChange = (image: File | string | null) => {
    if (image instanceof File) {
      setValue("featured_image", image, {
        shouldValidate: true,
        shouldDirty: true,
      });

      setValue("featured_image_url", "", {
        shouldDirty: true,
      });
    } else {
      setValue("featured_image", null, {
        shouldValidate: true,
        shouldDirty: true,
      });

      setValue("featured_image_url", image ?? "", {
        shouldValidate: true,
        shouldDirty: true,
      });
    }

    setValue("remove_featured_image", image === null, {
      shouldDirty: true,
    });
  };

  // Gallery
  const handleGalleryChange = useCallback((nextGallery: UploadImageEntry[]) => {
    const currentGallery = getValues("gallery") ?? [];

    const nextExistingIds = new Set<number>();
    const updatedRemovedIds = new Set(getValues("remove_images") ?? []);
    for (const item of nextGallery) {
      if (isExistingImage(item)) {
        const id = Number(item.id);
        nextExistingIds.add(id);
        updatedRemovedIds.delete(id);
      }
    }

    for (const item of currentGallery) {
      if (!isExistingImage(item)) continue;

      const id = Number(item.id);
      if (!nextExistingIds.has(id)) {
        updatedRemovedIds.add(id);
      }
    }

    setValue("remove_images", [...updatedRemovedIds], {
      shouldDirty: true,
    });

    setValue("gallery", nextGallery as ProductFormData["gallery"], {
      shouldValidate: true,
      shouldDirty: true,
    });
  }, [getValues, setValue]);

  return (
    <div className="space-y-8 py-4">
      {/* Featured Image */}
      <UploadImage
        mode="single"
        label={t("modal.media.featured_title", "الصورة الرئيسية للمنتج")}
        value={featuredImageValue}
        onChange={handleFeaturedChange}
        allowUrl
      />

      {errors.featured_image && (
        <p className="text-xs text-red-500">
          {errors.featured_image.message?.toString()}
        </p>
      )}

      {/* Gallery */}
      <UploadImage
        mode="multiple"
        label={t(
          "modal.media.gallery_title",
          "معرض الصور الإضافية"
        )}
        value={gallery as UploadImageEntry[]}
        onChange={handleGalleryChange}
        allowUrl
      />
    </div>
  );
}