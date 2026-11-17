export type ImageOutput = {
  previewUrl?: string;
  blob?: Blob;
  filename?: string;
  text?: string;
  files?: Array<{ name: string; blob: Blob }>;
  meta?: string;
};
export type ImageOptions = Record<
  string,
  string | number | boolean | undefined
>;
export type ImageContext = {
  op: string;
  files: File[];
  file: File;
  image: HTMLImageElement;
  name: string;
  options: ImageOptions;
  format: { mime: string; ext: string };
  quality: number;
  onProgress?: (message: string) => void;
};
export type ImageOperation = (context: ImageContext) => Promise<ImageOutput>;
