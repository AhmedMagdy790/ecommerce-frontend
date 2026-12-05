import { useCallback, useState } from "react";
import { UploadCloud } from "lucide-react";

import UploadImageItem from "./UploadImageItem";
import type {
  UploadImageEntry,
  UploadImageProps,
} from "./types";

function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function isFile(value: UploadImageEntry): value is File {
  return typeof File !== "undefined" && value instanceof File;
}

export default function UploadImage(props: UploadImageProps) {
  const { mode, value, onChange } = props;
  const {
    label,
    accept = "image/*",
    allowUrl = true,
  } = props;

  const [urlInput, setUrlInput] = useState("");
  const removeImage = useCallback((index?: number) => {
    if (mode === "single") {
      onChange(null);
      return;
    }

    if (index !== undefined) {
      onChange(
        value.filter((_, currentIndex) => currentIndex !== index)
      );
    }
  }, [mode, onChange, value]);

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(event.target.files ?? []);

    if (files.length) {
      if (props.mode === "single") {
        props.onChange(files[0]);
      } else {
        props.onChange([...props.value, ...files]);
      }
    }

    event.target.value = "";
  };

  const handleAddUrls = () => {
    const urls = urlInput
      .split(/\r?\n/)
      .map((url) => url.trim())
      .filter(isValidHttpUrl);

    if (!urls.length) return;

    if (props.mode === "single") {
      props.onChange(urls[0]);
      setUrlInput("");
      return;
    }

    const existingUrls = new Set(
      props.value.filter(
        (item): item is string => typeof item === "string"
      )
    );

    const newUrls = [...new Set(urls)].filter(
      (url) => !existingUrls.has(url)
    );

    props.onChange([...props.value, ...newUrls]);
    setUrlInput("");
  };

  const hasImages =
    props.mode === "single"
      ? props.value !== null
      : props.value.length > 0;

  return (
    <div className="space-y-3">
      {label && (
        <label className="flex items-center gap-2 text-sm font-bold text-[var(--color-text-primary)]">
          <UploadCloud
            size={18}
            className="text-[var(--color-primary)]"
          />
          {label}
        </label>
      )}

      {props.mode === "single" ? (
        <div className="relative flex h-56 w-full items-center justify-center overflow-hidden rounded-[var(--radius-xl)] border-2 border-dashed border-[var(--color-border)] bg-[var(--color-surface-secondary)]">
          {props.value ? (
            <div className="h-full w-full">
              <UploadImageItem
                item={props.value}
                onRemove={removeImage}
              />
            </div>
          ) : (
            <label className="flex h-full w-full cursor-pointer flex-col items-center justify-center">
              <UploadCloud
                size={32}
                className="mb-2 text-[var(--color-primary)]"
              />
              <span className="text-sm text-[var(--color-text-primary)]">
                اضغط لاختيار صورة
              </span>

              <input
                type="file"
                accept={accept}
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5">
          {props.value.map((item, index) => (
            <UploadImageItem
              key={
                isFile(item)
                  ? `file-${index}`
                  : typeof item === "string"
                    ? `url-${item}`
                    : `media-${item.id}`
              }
              item={item}
              index={index}
              onRemove={removeImage}
            />
          ))}

          <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-[var(--radius-lg)] border-2 border-dashed border-[var(--color-border)] bg-[var(--color-surface-secondary)]/50 transition-colors hover:border-[var(--color-primary)]">
            <UploadCloud
              size={24}
              className="text-[var(--color-text-muted)]"
            />
            <span className="mt-2 text-xs text-[var(--color-text-muted)]">
              إضافة صور
            </span>

            <input
              type="file"
              multiple
              accept={accept}
              className="hidden"
              onChange={handleFileChange}
            />
          </label>
        </div>
      )}

      {allowUrl && (
        <div className="space-y-2">
          {props.mode === "single" ? (
            <input
              type="url"
              value={urlInput}
              onChange={(event) => setUrlInput(event.target.value)}
              placeholder="https://example.com/image.jpg"
              className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm"
            />
          ) : (
            <textarea
              value={urlInput}
              onChange={(event) => setUrlInput(event.target.value)}
              placeholder={"https://example.com/image-1.jpg\nhttps://example.com/image-2.jpg"}
              rows={3}
              className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm"
            />
          )}

          <button
            type="button"
            onClick={handleAddUrls}
            disabled={!urlInput.trim()}
            className="rounded-md bg-[var(--color-primary)] px-4 py-2 text-sm text-[var(--color-text-inverse)] disabled:opacity-50"
          >
            إضافة رابط
          </button>
        </div>
      )}

      {!hasImages && (
        <p className="text-xs text-[var(--color-text-muted)]">
          لم يتم اختيار أي صور بعد
        </p>
      )}
    </div>
  );
}