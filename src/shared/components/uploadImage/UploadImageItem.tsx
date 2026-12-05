import { memo, useState } from "react";
import { X, Image as ImageIcon } from "lucide-react";

import type { UploadImageEntry } from "./types";
import { useObjectUrl } from "./useObjectUrl";

type Props = {
  item: UploadImageEntry;
  onRemove: (index?: number) => void;
  index?: number;
};

function isFile(item: UploadImageEntry): item is File {
  return typeof File !== "undefined" && item instanceof File;
}

function getImageUrl(item: UploadImageEntry): string {
  if (isFile(item)) return "";
  return typeof item === "string" ? item : item.url;
}

function UploadImageItem({
  item,
  onRemove,
  index = 0,
}: Props) {
  const file = isFile(item) ? item : null;
  const objectUrl = useObjectUrl(file);
  const [thumbnailFailed, setThumbnailFailed] = useState(false);

  const originalImageUrl = getImageUrl(item);
  const thumbnailUrl =
    typeof item === "object" && item !== null && !isFile(item)
      ? item.thumbnail_url
      : undefined;
  const imageUrl =
    objectUrl ||
    (thumbnailFailed ? originalImageUrl : thumbnailUrl || originalImageUrl);

  const isNewFile = isFile(item);
  const isNewUrl = typeof item === "string";

  return (
    <div className="group relative aspect-square overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-secondary)]">
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={`Image ${index + 1}`}
          className="h-full w-full object-cover"
          loading="lazy"
          decoding="async"
          onError={() => {
            if (thumbnailUrl && imageUrl === thumbnailUrl) {
              setThumbnailFailed(true);
            }
          }}
        />
      ) : (
        <div className="flex h-full items-center justify-center">
          <ImageIcon className="text-[var(--color-text-muted)]" />
        </div>
      )}

      <button
        type="button"
        onClick={() => onRemove(index)}
        className="absolute end-1.5 top-1.5 rounded-md bg-red-500 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"
        aria-label="Remove image"
      >
        <X size={14} />
      </button>

      {(isNewFile || isNewUrl) && (
        <span className="absolute bottom-1 start-1 rounded bg-[var(--color-primary)] px-1.5 py-0.5 text-[9px] text-[var(--color-text-inverse)]">
          {isNewFile ? "جديد" : "URL"}
        </span>
      )}
    </div>
  );
}

export default memo(UploadImageItem);