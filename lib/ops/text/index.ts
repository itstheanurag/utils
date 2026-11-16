import { statisticsOperations } from "./statistics";
import { encodingOperations } from "./encoding";
import { conversionsOperations } from "./conversions";
import { writingOperations } from "./writing";
import { jsonOperations } from "./json";
import { securityOperations } from "./security";
import { markupOperations } from "./markup";
import { developerOperations } from "./developer";
import { socialOperations } from "./social";
import { seoOperations } from "./seo";
import { cssOperations } from "./css";
import { businessOperations } from "./business";
import { editingOperations } from "./editing";
import { comparisonOperations } from "./comparison";
import { toNumber } from "../../utils";
import type { TextOperation, TextOptions } from "./types";

export { slugify } from "./casing";
export type { TextOptions } from "./types";

const operations = new Map<string, TextOperation>(
  Object.entries({
    ...statisticsOperations,
    ...encodingOperations,
    ...conversionsOperations,
    ...writingOperations,
    ...jsonOperations,
    ...securityOperations,
    ...markupOperations,
    ...developerOperations,
    ...socialOperations,
    ...seoOperations,
    ...cssOperations,
    ...businessOperations,
    ...editingOperations,
    ...comparisonOperations,
  }),
);

export async function runTextOp(
  op: string,
  input: string,
  options: TextOptions = {},
): Promise<string> {
  const text = input ?? "";
  const secondary = String(options.second ?? "");
  const count = Math.max(1, toNumber(options.count, 5));
  const operation = operations.get(op);
  return operation ? operation({ op, text, secondary, count, options }) : text;
}
