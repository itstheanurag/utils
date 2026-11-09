import { calcFields } from "./calc-fields";
import { healthFields, timeFields } from "./calc-fields-extra";
import { runCalcCore } from "./calc-core";
import { runCalcHealth, runCalcTime } from "./calc-health-time";
import type { CalcOutput, Values } from "./calc-helpers";

export type { CalcOutput } from "./calc-helpers";
export { calcFields };

export const allCalcFields = { ...calcFields, ...healthFields, ...timeFields };

export async function runCalc(op: string, values: Values): Promise<CalcOutput> {
  const output =
    runCalcCore(op, values) ??
    runCalcHealth(op, values) ??
    runCalcTime(op, values);
  if (!output) throw new Error("This calculator is not implemented yet.");
  return output;
}
