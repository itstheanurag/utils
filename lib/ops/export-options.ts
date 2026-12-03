export type ExportFormatOption = {
  id: string;
  label: string;
  detail?: string;
};

export type ExportSizeOption = {
  id: string;
  label: string;
  detail?: string;
};

export type ExportQualityOption = {
  id: string;
  label: string;
  value: number;
};

export type StudioExportConfig = {
  title?: string;
  description?: string;
  formatLabel?: string;
  formats: ExportFormatOption[];
  sizes?: ExportSizeOption[];
  qualities?: ExportQualityOption[];
  defaultFormat?: string;
  defaultSize?: string;
  defaultQuality?: string;
  supportsPassword?: boolean;
  defaultProtected?: boolean;
  defaultPassword?: string;
};

export type StudioExportSelection = {
  format: string;
  size: string;
  quality: string;
  password?: string;
};

export const IMAGE_EXPORT_FORMATS: ExportFormatOption[] = [
  { id: "png", label: "PNG", detail: "Lossless" },
  { id: "jpeg", label: "JPEG", detail: "Smaller file" },
  { id: "webp", label: "WebP", detail: "Modern" },
  { id: "pdf", label: "PDF", detail: "Document" },
];

export const IMAGE_EXPORT_SIZES: ExportSizeOption[] = [
  { id: "1", label: "1×", detail: "Original size" },
  { id: "2", label: "2×", detail: "Retina" },
  { id: "3", label: "3×", detail: "Print" },
  { id: "4k", label: "4K", detail: "3840 px wide" },
];

export const EXPORT_QUALITIES: ExportQualityOption[] = [
  { id: "0.6", label: "Draft", value: 0.6 },
  { id: "0.8", label: "Good", value: 0.8 },
  { id: "0.92", label: "High", value: 0.92 },
  { id: "1", label: "Maximum", value: 1 },
];
