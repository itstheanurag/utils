export type Values = Record<string, string | number | boolean | undefined>;

export type MockupOutput = {
  blob: Blob;
  filename: string;
  previewUrl: string;
  meta: string;
};
