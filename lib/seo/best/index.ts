import type { BestPage } from "../types";
import { imageBest } from "./image";
import { pdfBest } from "./pdf";
import { dataBest } from "./data";
import { securityBest } from "./security";
import { mediaBest } from "./media";
import { qrBest } from "./qr";

export const bestPages: BestPage[] = [
  ...imageBest,
  ...pdfBest,
  ...dataBest,
  ...securityBest,
  ...mediaBest,
  ...qrBest,
];
