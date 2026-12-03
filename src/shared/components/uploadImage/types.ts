export type SingleImageValue = File | string | null;

export type MultipleImageValue = UploadImageEntry[];

export type SingleImageProps = {
  mode: "single";
  value: SingleImageValue;
  onChange: (value: SingleImageValue) => void;
  label?: string;
  accept?: string;
  allowUrl?: boolean;
};

export type MultipleImagesProps = {
  mode: "multiple";
  value: MultipleImageValue;
  onChange: (value: MultipleImageValue) => void;
  label?: string;
  accept?: string;
  allowUrl?: boolean;
};

export type ExistingImage = {
  id: number | string;
  url: string;
  thumbnail_url?: string;
  name?: string;
  source?: "upload" | "url";
};

export type UploadImageEntry =
  | File
  | string
  | ExistingImage;

export type UploadImageProps =
  | SingleImageProps
  | MultipleImagesProps;