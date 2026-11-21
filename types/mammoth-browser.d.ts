declare module "mammoth/mammoth.browser" {
  export type DocxMessage = { type: string; message: string };
  export type DocxResult = {
    value: string;
    messages: DocxMessage[];
  };
  export function convertToHtml(
    input: { arrayBuffer: ArrayBuffer },
    options?: Record<string, unknown>,
  ): Promise<DocxResult>;
  export function extractRawText(input: {
    arrayBuffer: ArrayBuffer;
  }): Promise<DocxResult>;
  export function convertToMarkdown(
    input: { arrayBuffer: ArrayBuffer },
    options?: Record<string, unknown>,
  ): Promise<DocxResult>;
  const mammoth: {
    convertToHtml: typeof convertToHtml;
    extractRawText: typeof extractRawText;
    convertToMarkdown: typeof convertToMarkdown;
  };
  export default mammoth;
}
