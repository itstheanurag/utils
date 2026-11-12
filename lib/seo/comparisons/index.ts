import type { FormatComparison } from "../types";
import { imageComparisons } from "./image";
import { dataComparisons } from "./data";
import { mediaComparisons } from "./media";
import { documentComparisons } from "./documents";
import { designComparisons } from "./design";

export const formatComparisons: FormatComparison[] = [
  ...imageComparisons,
  ...dataComparisons,
  ...mediaComparisons,
  ...documentComparisons,
  ...designComparisons,
];
