import { toNumber } from "../../utils";
import type { TextOptions, TextOperation } from "./types";

function roman(value: number): string {
  if (!Number.isInteger(value) || value <= 0 || value > 3999)
    throw new Error("Use a whole number between 1 and 3999.");
  const map: Array<[number, string]> = [
    [1000, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let rest = value;
  let out = "";
  for (const [n, symbol] of map) {
    while (rest >= n) {
      out += symbol;
      rest -= n;
    }
  }
  return out;
}

function unitConvert(
  input: string,
  options: TextOptions,
  rates: Record<string, number>,
): string {
  const value = toNumber(input, NaN);
  if (!Number.isFinite(value))
    throw new Error("Enter a numeric value to convert.");
  const from = String(options.from ?? Object.keys(rates)[0]);
  const to = String(
    options.to ?? Object.keys(rates)[1] ?? Object.keys(rates)[0],
  );
  const fromRate = rates[from];
  const toRate = rates[to];
  if (!fromRate || !toRate) throw new Error("Choose valid units.");
  const result = (value * fromRate) / toRate;
  return `${value} ${from} = ${Number(result.toPrecision(10))} ${to}`;
}

export const conversionsOperations = {
  roman: ({ text }) => {
    if (/^[IVXLCDM]+$/i.test(text.trim())) {
      const map: Record<string, number> = {
        I: 1,
        V: 5,
        X: 10,
        L: 50,
        C: 100,
        D: 500,
        M: 1000,
      };
      let total = 0;
      const chars = text.trim().toUpperCase();
      for (let i = 0; i < chars.length; i++)
        total +=
          (map[chars[i]] ?? 0) < (map[chars[i + 1]] ?? 0)
            ? -(map[chars[i]] ?? 0)
            : (map[chars[i]] ?? 0);
      return String(total);
    }
    return roman(toNumber(text, 0));
  },
  base: ({ text, options }) => {
    const value = text.trim();
    const from = toNumber(options.from, 10);
    const to = toNumber(options.to, 16);
    const parsed = parseInt(value.replace(/^0x/i, ""), from);
    if (Number.isNaN(parsed))
      throw new Error("That value is not valid in the selected base.");
    return parsed.toString(to).toUpperCase();
  },
  "fraction-decimal": ({ text }) => {
    const match = text.match(/^\s*(-?\d+)\s*\/\s*(\d+)\s*$/);
    if (!match) throw new Error("Enter a fraction like 3/8.");
    const decimal = Number(match[1]) / Number(match[2]);
    return `Decimal: ${decimal}\nPercentage: ${(decimal * 100).toFixed(2)}%\nSimplified: ${decimal}`;
  },
  "convert-length": ({ text, options }) => {
    return unitConvert(text, options, {
      m: 1,
      km: 1000,
      cm: 0.01,
      mm: 0.001,
      mi: 1609.344,
      yd: 0.9144,
      ft: 0.3048,
      in: 0.0254,
    });
  },
  "convert-weight": ({ text, options }) => {
    return unitConvert(text, options, {
      kg: 1,
      g: 0.001,
      mg: 0.000001,
      lb: 0.45359237,
      oz: 0.028349523,
      st: 6.35029318,
      t: 1000,
    });
  },
  "convert-temperature": ({ text, options }) => {
    const value = toNumber(text, 0);
    const from = String(options.from ?? "C");
    const to = String(options.to ?? "F");
    const celsius =
      from === "F"
        ? ((value - 32) * 5) / 9
        : from === "K"
          ? value - 273.15
          : value;
    const result =
      to === "F"
        ? (celsius * 9) / 5 + 32
        : to === "K"
          ? celsius + 273.15
          : celsius;
    return `${value}°${from} = ${result.toFixed(2)}°${to}`;
  },
  "convert-area": ({ text, options }) => {
    return unitConvert(text, options, {
      sqm: 1,
      sqkm: 1e6,
      sqft: 0.09290304,
      sqyd: 0.83612736,
      acre: 4046.8564224,
      hectare: 10000,
      sqin: 0.00064516,
    });
  },
  "convert-volume": ({ text, options }) => {
    return unitConvert(text, options, {
      l: 1,
      ml: 0.001,
      m3: 1000,
      gal: 3.785411784,
      qt: 0.946352946,
      pt: 0.473176473,
      cup: 0.2365882365,
      floz: 0.0295735296,
      tbsp: 0.0147867648,
      tsp: 0.0049289216,
    });
  },
  "convert-speed": ({ text, options }) => {
    return unitConvert(text, options, {
      kmh: 1,
      mph: 1.609344,
      ms: 3.6,
      kn: 1.852,
      fps: 1.09728,
    });
  },
  "convert-time": ({ text, options }) => {
    return unitConvert(text, options, {
      s: 1,
      min: 60,
      h: 3600,
      d: 86400,
      wk: 604800,
      mo: 2629800,
      yr: 31557600,
    });
  },
  "convert-data": ({ text, options }) => {
    return unitConvert(text, options, {
      b: 1,
      kb: 1000,
      mb: 1e6,
      gb: 1e9,
      tb: 1e12,
      kib: 1024,
      mib: 1048576,
      gib: 1073741824,
      tib: 1099511627776,
    });
  },
  "convert-pressure": ({ text, options }) => {
    return unitConvert(text, options, {
      pa: 1,
      kpa: 1000,
      bar: 100000,
      psi: 6894.757293,
      atm: 101325,
      torr: 133.322368,
    });
  },
  "convert-energy": ({ text, options }) => {
    return unitConvert(text, options, {
      j: 1,
      kj: 1000,
      cal: 4.184,
      kcal: 4184,
      wh: 3600,
      kwh: 3600000,
      btu: 1055.05585,
    });
  },
  "convert-angle": ({ text, options }) => {
    return unitConvert(text, options, {
      deg: 1,
      rad: 57.295779513,
      grad: 0.9,
      turn: 360,
    });
  },
  "convert-fuel": ({ text, options }) => {
    const amount = toNumber(text, NaN);
    if (!Number.isFinite(amount))
      throw new Error("Enter a numeric value to convert.");
    const from = String(options.from ?? "mpg");
    const to = String(options.to ?? "l100");
    const mpg =
      from === "mpg"
        ? amount
        : from === "l100"
          ? 235.214583 / amount
          : amount / 0.425143707;
    const result =
      to === "mpg" ? mpg : to === "l100" ? 235.214583 / mpg : mpg * 0.425143707;
    return `${amount} ${from} = ${Number(result.toPrecision(8))} ${to}`;
  },
  "convert-cooking": ({ text, options }) => {
    return unitConvert(text, options, {
      cup: 236.588,
      tbsp: 14.7868,
      tsp: 4.92892,
      ml: 1,
      g: 1,
      oz: 28.3495,
      lb: 453.592,
    });
  },
  "convert-bytes": ({ text, options }) => {
    return unitConvert(text, options, {
      b: 1,
      kb: 1024,
      mb: 1048576,
      gb: 1073741824,
      tb: 1099511627776,
      bit: 0.125,
      kbit: 128,
      mbit: 131072,
    });
  },
  "convert-frequency": ({ text, options }) => {
    return unitConvert(text, options, {
      hz: 1,
      khz: 1000,
      mhz: 1e6,
      ghz: 1e9,
    });
  },
  "convert-power": ({ text, options }) => {
    return unitConvert(text, options, {
      w: 1,
      kw: 1000,
      mw: 1e6,
      hp: 745.699872,
    });
  },
  "convert-force": ({ text, options }) => {
    return unitConvert(text, options, {
      n: 1,
      kn: 1000,
      lbf: 4.4482216153,
      kgf: 9.80665,
    });
  },
  "convert-torque": ({ text, options }) => {
    return unitConvert(text, options, {
      nm: 1,
      ftlb: 1.3558179483,
      inlb: 0.112984829,
    });
  },
} satisfies Record<string, TextOperation>;
