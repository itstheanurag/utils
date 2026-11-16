export type TextOptions = Record<string, string | number | boolean | undefined>;

export type TextContext = {
  op: string;
  text: string;
  options: TextOptions;
  secondary: string;
  count: number;
};
export type TextOperation = (context: TextContext) => string | Promise<string>;
