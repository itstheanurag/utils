import type { AlternativePage } from "../types";
import { imageAlternatives } from "./image";
import { pdfAlternatives } from "./pdf";
import { conversionAlternatives } from "./conversion";
import { mediaAlternatives } from "./media";

export const alternativePages: AlternativePage[] = [
  ...imageAlternatives,
  ...pdfAlternatives,
  ...conversionAlternatives,
  ...mediaAlternatives,
];
