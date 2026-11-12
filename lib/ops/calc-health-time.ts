import {
  CalcOutput,
  Values,
  daysBetween,
  diffParts,
  isLeap,
  n,
  parseClock,
  parseDate,
  read,
  value,
  ymd,
} from "./calc-helpers";
import { clamp } from "../utils";

export function runCalcHealth(op: string, values: Values): CalcOutput | null {
  const v = (key: string, fallback = 0) => value(values, key, fallback);
  const s = (key: string, fallback = "") => read(values, key, fallback);

  switch (op) {
    case "bmi": {
      const bmi = v("weight") / Math.pow(v("height") / 100, 2);
      const category =
        bmi < 18.5
          ? "Underweight"
          : bmi < 25
            ? "Healthy range"
            : bmi < 30
              ? "Overweight"
              : "Obesity range";
      return {
        text: `BMI: ${n(bmi, 1)}\nCategory: ${category}\nHealthy weight range: ${n(18.5 * Math.pow(v("height") / 100, 2), 1)}–${n(24.9 * Math.pow(v("height") / 100, 2), 1)} kg\n\nBMI is a screening tool, not a diagnosis.`,
      };
    }
    case "bmr": {
      const bmr =
        10 * v("weight") +
        6.25 * v("height") -
        5 * v("age") +
        (s("sex") === "male" ? 5 : -161);
      return {
        text: `BMR: ${n(bmr, 0)} kcal/day\nSedentary needs: ~${n(bmr * 1.2, 0)} kcal\nModerately active: ~${n(bmr * 1.55, 0)} kcal\n\nMifflin-St Jeor estimate.`,
      };
    }
    case "tdee": {
      const bmr =
        10 * v("weight") +
        6.25 * v("height") -
        5 * v("age") +
        (s("sex") === "male" ? 5 : -161);
      const factors: Record<string, number> = {
        sedentary: 1.2,
        light: 1.375,
        moderate: 1.55,
        active: 1.725,
        athlete: 1.9,
      };
      const tdee = bmr * (factors[s("activity")] ?? 1.55);
      return {
        text: `BMR: ${n(bmr, 0)} kcal\nTDEE: ${n(tdee, 0)} kcal/day\nMild deficit: ${n(tdee - 250, 0)} kcal\nMild surplus: ${n(tdee + 250, 0)} kcal`,
      };
    }
    case "calories-burned": {
      const mets: Record<string, number> = {
        walk: 3.5,
        run: 9.8,
        cycle: 6.8,
        swim: 7,
        weight: 5,
        yoga: 2.5,
      };
      const met = mets[s("activity")] ?? 5;
      return {
        text: `Estimated calories: ${n(((met * 3.5 * v("weight")) / 200) * v("minutes"), 0)} kcal\nActivity: ${s("activity")}\nDuration: ${n(v("minutes"), 0)} min\nMET: ${met}`,
      };
    }
    case "body-fat": {
      const bf =
        s("sex") === "male"
          ? 86.01 * Math.log10(Math.max(1, v("waist") - v("neck"))) -
            70.041 * Math.log10(v("height")) +
            36.76
          : 163.205 *
              Math.log10(Math.max(1, v("waist") + v("hip") - v("neck"))) -
            97.684 * Math.log10(v("height")) -
            78.387;
      return {
        text: `Estimated body fat: ${n(bf, 1)}%\nMethod: US Navy circumference formula\n\nThis is an estimate; measurement placement matters.`,
      };
    }
    case "ideal-weight": {
      const inches = v("height") / 2.54;
      const base =
        s("sex") === "male"
          ? 50 + 2.3 * Math.max(0, inches - 60)
          : 45.5 + 2.3 * Math.max(0, inches - 60);
      return {
        text: `Ideal body weight (Devine): ${n(base, 1)} kg\nHealthy BMI range: ${n(18.5 * Math.pow(v("height") / 100, 2), 1)}–${n(24.9 * Math.pow(v("height") / 100, 2), 1)} kg`,
      };
    }
    case "water-intake": {
      const base = v("weight") * 35;
      const exercise = (v("exercise") / 30) * 350;
      const climate =
        s("climate") === "hot" ? 1.15 : s("climate") === "cool" ? 0.95 : 1;
      const total = (base + exercise) * climate;
      return {
        text: `Daily target: ${n(total / 1000, 2)} L\n≈ ${n(total / 250, 0)} glasses (250 ml)\nBase: ${n(base / 1000, 2)} L\nExercise addition: ${n(exercise / 1000, 2)} L\n\nNeeds vary with health, food and climate.`,
      };
    }
    case "macros": {
      const ratios =
        s("goal") === "high-protein"
          ? [0.35, 0.35, 0.3]
          : s("goal") === "low-carb"
            ? [0.25, 0.25, 0.5]
            : [0.3, 0.4, 0.3];
      const calories = v("calories");
      return {
        text: `Protein: ${n((calories * ratios[0]) / 4, 0)} g (${n(ratios[0] * 100, 0)}%)\nCarbs: ${n((calories * ratios[1]) / 4, 0)} g (${n(ratios[1] * 100, 0)}%)\nFat: ${n((calories * ratios[2]) / 9, 0)} g (${n(ratios[2] * 100, 0)}%)\nCalories: ${n(calories, 0)} kcal`,
      };
    }
    case "protein": {
      const factors: Record<string, number> = {
        sedentary: 0.8,
        moderate: 1.2,
        strength: 1.6,
        endurance: 1.8,
      };
      const grams = v("weight") * (factors[s("activity")] ?? 1.2);
      return {
        text: `Daily protein: ${n(grams, 0)} g\nPer meal (3): ${n(grams / 3, 0)} g\nPer kg: ${n(factors[s("activity")] ?? 1.2, 1)} g/kg`,
      };
    }
    case "pace": {
      const seconds = parseClock(s("time"));
      const pace = seconds / v("distance");
      return {
        text: `Pace: ${Math.floor(pace / 60)}:${String(Math.round(pace % 60)).padStart(2, "0")} min/km\nSpeed: ${n(v("distance") / (seconds / 3600))} km/h\nTotal time: ${s("time")}\nDistance: ${n(v("distance"))} km`,
      };
    }
    case "finish-time": {
      const total = parseClock(s("pace")) * v("distance");
      return {
        text: `Finish time: ${Math.floor(total / 3600)}:${String(Math.floor((total % 3600) / 60)).padStart(2, "0")}:${String(Math.round(total % 60)).padStart(2, "0")}\nPace: ${s("pace")} /km\nDistance: ${n(v("distance"))} km`,
      };
    }
    case "heart-zones": {
      const max = 220 - v("age");
      const reserve = max - v("resting");
      const zones = [50, 60, 70, 80, 90].map((percent) =>
        Math.round(v("resting") + reserve * (percent / 100)),
      );
      return {
        text: `Max heart rate: ${max} bpm\nZones (Karvonen):\nZone 1: ${zones[0]}–${zones[1]} bpm\nZone 2: ${zones[1]}–${zones[2]} bpm\nZone 3: ${zones[2]}–${zones[3]} bpm\nZone 4: ${zones[3]}–${zones[4]} bpm\nZone 5: ${zones[4]}+ bpm\n\nEstimates only.`,
      };
    }
    case "one-rep-max": {
      const oneRm = v("weight") * (1 + v("reps") / 30);
      return {
        text: `Estimated 1RM: ${n(oneRm, 1)} kg\n90%: ${n(oneRm * 0.9, 1)} kg\n80%: ${n(oneRm * 0.8, 1)} kg\n70%: ${n(oneRm * 0.7, 1)} kg\nFormula: Epley`,
      };
    }
    case "due-date": {
      const due = new Date(
        parseDate(values.lmp).getTime() + (280 + (v("cycle") - 28)) * 86400000,
      );
      return {
        text: `Estimated due date: ${due.toLocaleDateString("en-US", { dateStyle: "long" })}\nBased on LMP + 280 days, adjusted for cycle length.\n\nThis is an estimate. Confirm with a clinician.`,
      };
    }
    case "sleep": {
      const [hour, minute] = s("wake", "07:00").split(":").map(Number);
      const wake = new Date();
      wake.setHours(hour, minute, 0, 0);
      const times = [6, 5, 4, 3].map((cycles) => {
        const bed = new Date(wake.getTime() - (cycles * 90 + 15) * 60000);
        return `${cycles} cycles (${n(cycles * 1.5, 1)} h): ${bed.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
      });
      return {
        text: `If you wake at ${s("wake")}:\n\n${times.join("\n")}\n\nAssumes ~15 minutes to fall asleep and 90-minute cycles.`,
      };
    }
    case "steps": {
      const stride =
        (v("height") * (s("sex") === "male" ? 0.415 : 0.413)) / 100;
      const distance = (v("steps") * stride) / 1000;
      return {
        text: `Distance: ${n(distance)} km\nSteps: ${n(v("steps"), 0)}\nStride: ${n(stride * 100, 1)} cm\nEstimated calories: ${n(distance * 70 * 0.5, 0)} kcal`,
      };
    }
    case "waist-hip": {
      const ratio = v("waist") / Math.max(1, v("hip"));
      const risk =
        s("sex") === "male"
          ? ratio < 0.9
            ? "Low"
            : ratio < 1
              ? "Moderate"
              : "High"
          : ratio < 0.8
            ? "Low"
            : ratio < 0.85
              ? "Moderate"
              : "High";
      return {
        text: `Waist-to-hip ratio: ${n(ratio, 2)}\nCategory: ${risk}\n\nWHO-style screening thresholds, not a diagnosis.`,
      };
    }
    case "lean-mass": {
      const lbm =
        s("sex") === "male"
          ? 0.407 * v("weight") + 0.267 * v("height") - 19.2
          : 0.252 * v("weight") + 0.473 * v("height") - 48.3;
      return {
        text: `Lean body mass: ${n(lbm, 1)} kg\nFat mass: ${n(Math.max(0, v("weight") - lbm), 1)} kg\nBody fat: ${n(Math.max(0, (1 - lbm / v("weight")) * 100), 1)}%`,
      };
    }
    case "bac": {
      const factor = s("sex") === "male" ? 0.68 : 0.55;
      const bac = Math.max(
        0,
        ((v("drinks") * 14) / (v("weight") * 1000 * factor)) * 100 -
          0.015 * v("hours"),
      );
      return {
        text: `Estimated BAC: ${n(bac, 3)}%\n\nDo not use this to decide whether to drive. Alcohol affects people differently; only time and professional judgement are reliable.`,
      };
    }
    case "ovulation": {
      const start = parseDate(values.lmp);
      const ovulation = new Date(
        start.getTime() + (v("cycle") - 14) * 86400000,
      );
      const fertileStart = new Date(ovulation.getTime() - 5 * 86400000);
      const fertileEnd = new Date(ovulation.getTime() + 1 * 86400000);
      return {
        text: `Estimated ovulation: ${ovulation.toLocaleDateString("en-US", { dateStyle: "long" })}\nFertile window: ${fertileStart.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${fertileEnd.toLocaleDateString("en-US", { month: "short", day: "numeric" })}\nNext period: ${new Date(start.getTime() + v("cycle") * 86400000).toLocaleDateString("en-US", { dateStyle: "long" })}\n\nEstimates assume a regular cycle and are not contraception.`,
      };
    }
    default:
      return null;
  }
}

function timezoneOffset(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const map = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const asUtc = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    Number(map.hour === "24" ? "00" : map.hour),
    Number(map.minute),
    Number(map.second),
  );
  return asUtc - date.getTime();
}

function zonedTimeToUtc(input: string, timeZone: string): Date {
  const guess = new Date(`${input.replace(" ", "T")}:00Z`);
  if (Number.isNaN(guess.getTime()))
    throw new Error("Use a date and time like 2026-06-01T09:30.");
  let result = guess;
  for (let i = 0; i < 3; i++)
    result = new Date(guess.getTime() - timezoneOffset(result, timeZone));
  return result;
}

export function runCalcTime(op: string, values: Values): CalcOutput | null {
  const v = (key: string, fallback = 0) => value(values, key, fallback);
  const s = (key: string, fallback = "") => read(values, key, fallback);

  switch (op) {
    case "age": {
      const birth = parseDate(values.birth);
      const on = parseDate(values.on);
      if (on < birth)
        throw new Error("The second date must be after the birth date.");
      const parts = diffParts(birth, on);
      const days = daysBetween(birth, on);
      return {
        text: `Age: ${parts.years} years, ${parts.months} months, ${parts.days} days\nTotal days: ${n(days, 0)}\nTotal weeks: ${n(days / 7, 1)}\nTotal months: ${n(parts.years * 12 + parts.months, 0)}\nTotal hours: ${n(days * 24, 0)}`,
      };
    }
    case "date-diff": {
      const start = parseDate(values.start);
      const end = parseDate(values.end);
      const parts = diffParts(start, end);
      return {
        text: `${Math.abs(parts.years)} years, ${Math.abs(parts.months)} months, ${Math.abs(parts.days)} days\nDays: ${n(Math.abs(daysBetween(start, end)), 0)}\nWeeks: ${n(Math.abs(daysBetween(start, end)) / 7, 1)}\nHours: ${n(Math.abs(daysBetween(start, end)) * 24, 0)}\n\n${end >= start ? "Date 2 is after Date 1." : "Date 2 is before Date 1."}`,
      };
    }
    case "add-days":
    case "subtract-days": {
      const direction = op === "add-days" ? 1 : -1;
      const result = new Date(
        parseDate(values.date).getTime() + direction * v("days") * 86400000,
      );
      return {
        text: `${ymd(result)}\n${result.toLocaleDateString("en-US", { weekday: "long", dateStyle: "long" })}`,
      };
    }
    case "countdown":
    case "days-until": {
      const target = parseDate(values.date);
      const now = new Date();
      const days = Math.ceil(
        (new Date(
          target.getFullYear(),
          target.getMonth(),
          target.getDate(),
        ).getTime() -
          new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate(),
          ).getTime()) /
          86400000,
      );
      return {
        text: `${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"} ${days >= 0 ? "until" : "since"} ${target.toLocaleDateString("en-US", { dateStyle: "long" })}\n${n(Math.abs(days) / 7, 1)} weeks\n${n(Math.abs(days) / 30.44, 1)} months\n\nTarget: ${ymd(target)}`,
      };
    }
    case "workdays": {
      const start = parseDate(values.start);
      const end = parseDate(values.end);
      const holidays = new Set(
        s("holidays")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      );
      const direction = end >= start ? 1 : -1;
      let cursor = new Date(start);
      let count = 0;
      while (ymd(cursor) !== ymd(end)) {
        cursor = new Date(cursor.getTime() + direction * 86400000);
        const day = cursor.getDay();
        if (day !== 0 && day !== 6 && !holidays.has(ymd(cursor))) count++;
      }
      return {
        text: `Business days: ${count}\nCalendar days: ${n(Math.abs(daysBetween(start, end)), 0)}\nHolidays excluded: ${holidays.size}`,
      };
    }
    case "epoch": {
      const timestamp = s("timestamp").trim();
      const picked = s("date").trim();
      if (picked && !timestamp) {
        const dateValue = parseDate(picked);
        return {
          text: `Unix seconds: ${Math.floor(dateValue.getTime() / 1000)}\nUnix milliseconds: ${dateValue.getTime()}\nISO: ${dateValue.toISOString()}`,
        };
      }
      if (timestamp) {
        const raw = Number(timestamp);
        const dateValue = new Date(
          timestamp.length > 10 || raw > 99999999999 ? raw : raw * 1000,
        );
        if (Number.isNaN(dateValue.getTime()))
          throw new Error("That timestamp is not valid.");
        return {
          text: `Unix seconds: ${Math.floor(dateValue.getTime() / 1000)}\nUnix milliseconds: ${dateValue.getTime()}\nISO: ${dateValue.toISOString()}\nLocal: ${dateValue.toLocaleString()}\nUTC: ${dateValue.toUTCString()}`,
        };
      }
      throw new Error("Enter a timestamp or pick a date.");
    }
    case "timezone": {
      const from = s("from", "UTC");
      const to = s("to", "America/New_York");
      const utc = zonedTimeToUtc(s("datetime"), from);
      return {
        text: `${s("datetime")} in ${from}\n→ ${new Intl.DateTimeFormat("en-US", { timeZone: to, dateStyle: "full", timeStyle: "short" }).format(utc)} (${to})\n\nUTC: ${utc.toISOString()}\n\nUses IANA time zone names, for example Europe/London or Asia/Kolkata.`,
      };
    }
    case "week-number": {
      const dateValue = parseDate(values.date);
      const target = new Date(
        Date.UTC(
          dateValue.getFullYear(),
          dateValue.getMonth(),
          dateValue.getDate(),
        ),
      );
      const day = target.getUTCDay() || 7;
      target.setUTCDate(target.getUTCDate() + 4 - day);
      const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
      const week = Math.ceil(
        ((target.getTime() - yearStart.getTime()) / 86400000 + 1) / 7,
      );
      return {
        text: `ISO week: ${week}\nISO year: ${target.getUTCFullYear()}\nDate: ${dateValue.toLocaleDateString("en-US", { dateStyle: "full" })}`,
      };
    }
    case "day-of-year": {
      const dateValue = parseDate(values.date);
      const start = new Date(dateValue.getFullYear(), 0, 0);
      const day = Math.floor(
        (dateValue.getTime() - start.getTime()) / 86400000,
      );
      return {
        text: `Day of year: ${day}\nDays remaining: ${365 + (isLeap(dateValue.getFullYear()) ? 1 : 0) - day}\nDate: ${dateValue.toLocaleDateString("en-US", { dateStyle: "full" })}`,
      };
    }
    case "leap-year": {
      const year = Math.floor(v("year"));
      const leap = isLeap(year);
      return {
        text: `${year} ${leap ? "is" : "is not"} a leap year.\n${leap ? "It has 366 days." : "It has 365 days."}\nRule: divisible by 4, except centuries unless divisible by 400.`,
      };
    }
    case "date-format": {
      const dateValue = parseDate(values.date);
      const style = s("style", "long");
      const formatted =
        style === "iso"
          ? dateValue.toISOString()
          : dateValue.toLocaleDateString("en-US", {
              dateStyle: style as "short" | "medium" | "long" | "full",
            });
      return {
        text: `Formatted: ${formatted}\nISO: ${dateValue.toISOString()}\nUnix: ${Math.floor(dateValue.getTime() / 1000)}\n\nCustom: ${dateValue.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" })}`,
      };
    }
    case "duration": {
      const total =
        (v("hours1") + v("hours2")) * 3600 +
        (v("minutes1") + v("minutes2")) * 60 +
        v("seconds1") +
        v("seconds2");
      return {
        text: `Total: ${Math.floor(total / 3600)}h ${Math.floor((total % 3600) / 60)}m ${total % 60}s\nDecimal hours: ${n(total / 3600, 1)}\nTotal minutes: ${n(total / 60, 1)}`,
      };
    }
    case "time-card": {
      const start = parseClock(s("start"));
      let end = parseClock(s("end"));
      if (end < start) end += 24 * 3600;
      const worked = Math.max(0, end - start - v("break") * 60);
      return {
        text: `Hours worked: ${n(worked / 3600, 2)} h\nBreak: ${n(v("break") / 60, 2)} h\nGross pay: ${money((worked / 3600) * v("rate"))}\n\n${s("start")} → ${s("end")}, ${v("break")} min unpaid break`,
      };
    }
    case "meeting-planner": {
      const zones = s("zones")
        .split(",")
        .map((zone) => zone.trim())
        .filter(Boolean);
      const base = new Date(`${s("date")}T12:00:00Z`);
      const rows = zones.map((zone) => {
        try {
          return `${zone}: ${new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit", weekday: "short" }).format(base)}`;
        } catch {
          return `${zone}: invalid time zone`;
        }
      });
      return {
        text: `Overlap snapshot at 12:00 UTC on ${s("date")}:\n\n${rows.join("\n")}\n\nGood meeting windows are usually 09:00–17:00 local. Adjust the UTC baseline to check other slots.`,
      };
    }
    default:
      return null;
  }
}

function money(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}
