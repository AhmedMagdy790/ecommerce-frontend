type ImageSource =
  | string
  | File
  | {
      url?: string | null;
    }
  | null
  | undefined;

export function resolveImageUrl(image: ImageSource): string {
  if (typeof image === "string") {
    return image;
  }

  if (image instanceof File) {
    return "";
  }

  return image?.url ?? "";
}