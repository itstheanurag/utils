import {
  CalcOutput,
  Values,
  evaluate,
  factorial,
  gcd,
  loanPayment,
  money,
  n,
  parseNumbers,
  pct,
  read,
  value,
} from "./calc-helpers";
import { clamp } from "../utils";

export function runCalcCore(op: string, values: Values): CalcOutput | null {
  const v = (key: string, fallback = 0) => value(values, key, fallback);
  const s = (key: string, fallback = "") => read(values, key, fallback);

  switch (op) {
    case "basic":
    case "scientific": {
      const result = evaluate(s("expression", "2+2"));
      return { text: `${result}`, value: result };
    }
    case "percentage": {
      const x = v("x");
      const y = v("y");
      if (s("mode") === "is")
        return { text: `${n(x)} is ${n((x / y) * 100)}% of ${n(y)}` };
      if (s("mode") === "change")
        return {
          text: `Change from ${n(x)} to ${n(y)}: ${n(((y - x) / Math.abs(x)) * 100)}%`,
        };
      return { text: `${n(x)}% of ${n(y)} = ${n((x / 100) * y)}` };
    }
    case "percent-change": {
      const from = v("from");
      const to = v("to");
      const change = ((to - from) / Math.abs(from)) * 100;
      return {
        text: `Original: ${n(from)}\nNew: ${n(to)}\nChange: ${change >= 0 ? "+" : ""}${n(change)}%\nDifference: ${n(to - from)}\n\n${change > 0 ? "Increase" : change < 0 ? "Decrease" : "No change"}`,
      };
    }
    case "ratio": {
      const a = v("a");
      const b = v("b");
      const c = v("c");
      const d = v("d");
      const divisor = gcd(a, b);
      if (d > 0)
        return {
          text: `Simplified: ${a / divisor}:${b / divisor}\nGiven ${a}:${b} = ${c}:${d}\nEquivalent: ${Math.abs(a / b - c / d) < 0.0001 ? "Yes ✓" : "No ✗"}`,
        };
      return {
        text: `Ratio: ${a}:${b}\nSimplified: ${a / divisor}:${b / divisor}\nDecimal: ${n(a / b, 4)}\nMissing D: ${n((c * b) / a)}`,
      };
    }
    case "average": {
      const nums = parseNumbers(s("numbers"));
      if (!nums.length) throw new Error("Enter some numbers.");
      const sum = nums.reduce((a, b) => a + b, 0);
      const sorted = [...nums].sort((a, b) => a - b);
      return {
        text: `Count: ${nums.length}\nSum: ${n(sum)}\nMean: ${n(sum / nums.length)}\nMedian: ${n(sorted.length % 2 ? sorted[Math.floor(sorted.length / 2)] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2)}\nMin: ${n(sorted[0])}\nMax: ${n(sorted[sorted.length - 1])}\nRange: ${n(sorted[sorted.length - 1] - sorted[0])}`,
      };
    }
    case "median": {
      const nums = parseNumbers(s("numbers")).sort((a, b) => a - b);
      const median =
        nums.length % 2
          ? nums[Math.floor(nums.length / 2)]
          : (nums[nums.length / 2 - 1] + nums[nums.length / 2]) / 2;
      return { text: `Median: ${n(median)}\nSorted: ${nums.join(", ")}` };
    }
    case "mode": {
      const nums = parseNumbers(s("numbers"));
      const freq = new Map<number, number>();
      nums.forEach((item) => freq.set(item, (freq.get(item) ?? 0) + 1));
      const max = Math.max(...freq.values());
      return {
        text: `Mode: ${[...freq.entries()]
          .filter(([, count]) => count === max)
          .map(([item]) => item)
          .join(", ")}\nFrequency: ${max}\nCount: ${nums.length}`,
      };
    }
    case "standard-deviation": {
      const nums = parseNumbers(s("numbers"));
      if (nums.length < 2) throw new Error("Enter at least two numbers.");
      const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
      const variance =
        nums.reduce((sum, item) => sum + Math.pow(item - mean, 2), 0) /
        (s("type") === "population" ? nums.length : nums.length - 1);
      return {
        text: `Count: ${nums.length}\nMean: ${n(mean)}\nVariance: ${n(variance)}\nStandard deviation: ${n(Math.sqrt(variance))}\nStandard error: ${n(Math.sqrt(variance) / Math.sqrt(nums.length))}`,
      };
    }
    case "fraction": {
      const n1 = v("n1"),
        d1 = v("d1"),
        n2 = v("n2"),
        d2 = v("d2");
      if (!d1 || !d2) throw new Error("Denominators cannot be zero.");
      let numerator = 0;
      let denominator = 1;
      if (s("op") === "add")
        [numerator, denominator] = [n1 * d2 + n2 * d1, d1 * d2];
      else if (s("op") === "subtract")
        [numerator, denominator] = [n1 * d2 - n2 * d1, d1 * d2];
      else if (s("op") === "multiply")
        [numerator, denominator] = [n1 * n2, d1 * d2];
      else [numerator, denominator] = [n1 * d2, d1 * n2];
      const divisor = gcd(numerator, denominator);
      return {
        text: `Result: ${numerator / divisor}/${denominator / divisor}\nDecimal: ${n(numerator / denominator, 6)}\nPercentage: ${n((numerator / denominator) * 100)}%`,
      };
    }
    case "lcm-gcd": {
      const a = v("a"),
        b = v("b");
      return { text: `GCD: ${gcd(a, b)}\nLCM: ${Math.abs(a * b) / gcd(a, b)}` };
    }
    case "prime-check": {
      const target = Math.floor(v("number"));
      if (target < 2) return { text: `${target} is not prime.` };
      let prime = true;
      for (let i = 2; i <= Math.sqrt(target); i++)
        if (target % i === 0) {
          prime = false;
          break;
        }
      return {
        text: prime ? `${target} is prime.` : `${target} is not prime.`,
      };
    }
    case "prime-factor": {
      let target = Math.floor(v("number"));
      if (target < 2) throw new Error("Enter an integer of 2 or more.");
      const factors: number[] = [];
      for (let factor = 2; factor <= Math.sqrt(target); factor++) {
        while (target % factor === 0) {
          factors.push(factor);
          target /= factor;
        }
      }
      if (target > 1) factors.push(target);
      const counts = new Map<number, number>();
      factors.forEach((factor) =>
        counts.set(factor, (counts.get(factor) ?? 0) + 1),
      );
      return {
        text: `Prime factors: ${[...counts].map(([factor, count]) => (count > 1 ? `${factor}^${count}` : String(factor))).join(" × ")}\n\nAll: ${factors.join(", ")}`,
      };
    }
    case "quadratic": {
      const a = v("a"),
        b = v("b"),
        c = v("c");
      if (a === 0) throw new Error("For a quadratic, a cannot be 0.");
      const discriminant = b * b - 4 * a * c;
      if (discriminant > 0)
        return {
          text: `Two real roots:\nx₁ = ${n((-b + Math.sqrt(discriminant)) / (2 * a))}\nx₂ = ${n((-b - Math.sqrt(discriminant)) / (2 * a))}\nDiscriminant: ${n(discriminant)}`,
        };
      if (discriminant === 0)
        return {
          text: `One repeated root:\nx = ${n(-b / (2 * a))}\nDiscriminant: 0`,
        };
      return {
        text: `Two complex roots:\nx₁ = ${n(-b / (2 * a))} + ${n(Math.sqrt(-discriminant) / (2 * a))}i\nx₂ = ${n(-b / (2 * a))} − ${n(Math.sqrt(-discriminant) / (2 * a))}i\nDiscriminant: ${n(discriminant)}`,
      };
    }
    case "triangle": {
      if (s("mode") === "sss") {
        const a = v("a"),
          b = v("b"),
          c = v("c");
        const semi = (a + b + c) / 2;
        const area = Math.sqrt(
          Math.max(0, semi * (semi - a) * (semi - b) * (semi - c)),
        );
        return {
          text: `Area: ${n(area)}\nPerimeter: ${n(a + b + c)}\nSemi-perimeter: ${n(semi)}`,
        };
      }
      return {
        text: `Area: ${n((v("base") * v("height")) / 2)}\nFormula: ½ × ${n(v("base"))} × ${n(v("height"))}`,
      };
    }
    case "circle": {
      const r = Math.max(0, v("radius"));
      return {
        text: `Area: ${n(Math.PI * r * r)}\nCircumference: ${n(2 * Math.PI * r)}\nDiameter: ${n(r * 2)}`,
      };
    }
    case "rectangle": {
      const width = v("width"),
        height = v("height");
      return {
        text: `Area: ${n(width * height)}\nPerimeter: ${n(2 * (width + height))}\nDiagonal: ${n(Math.sqrt(width * width + height * height))}`,
      };
    }
    case "cylinder": {
      const r = v("radius"),
        h = v("height");
      return {
        text: `Volume: ${n(Math.PI * r * r * h)}\nSurface area: ${n(2 * Math.PI * r * (r + h))}\nLateral area: ${n(2 * Math.PI * r * h)}`,
      };
    }
    case "sphere": {
      const r = v("radius");
      return {
        text: `Volume: ${n((4 / 3) * Math.PI * Math.pow(r, 3))}\nSurface area: ${n(4 * Math.PI * r * r)}`,
      };
    }
    case "pythagorean": {
      const a = v("a"),
        b = v("b"),
        c = v("c");
      if (a && b)
        return {
          text: `Hypotenuse: ${n(Math.sqrt(a * a + b * b))}\nArea: ${n((a * b) / 2)}`,
        };
      if (a && c)
        return {
          text: `Missing leg: ${n(Math.sqrt(Math.max(0, c * c - a * a)))}`,
        };
      if (b && c)
        return {
          text: `Missing leg: ${n(Math.sqrt(Math.max(0, c * c - b * b)))}`,
        };
      throw new Error("Enter two sides.");
    }
    case "slope": {
      const x1 = v("x1"),
        y1 = v("y1"),
        x2 = v("x2"),
        y2 = v("y2");
      if (x2 === x1) return { text: "Slope is undefined (vertical line)." };
      const slope = (y2 - y1) / (x2 - x1);
      const intercept = y1 - slope * x1;
      return {
        text: `Slope: ${n(slope)}\nAngle: ${n((Math.atan(slope) * 180) / Math.PI)}°\nEquation: y = ${n(slope)}x ${intercept >= 0 ? "+" : "−"} ${n(Math.abs(intercept))}\nDistance: ${n(Math.hypot(x2 - x1, y2 - y1))}`,
      };
    }
    case "distance":
      return {
        text: `Distance: ${n(Math.hypot(v("x2") - v("x1"), v("y2") - v("y1")))}`,
      };
    case "midpoint":
      return {
        text: `Midpoint: (${n((v("x1") + v("x2")) / 2)}, ${n((v("y1") + v("y2")) / 2)})`,
      };
    case "probability": {
      const total = v("total");
      if (total <= 0)
        throw new Error("Total outcomes must be greater than zero.");
      return {
        text: `Probability: ${n(v("favorable") / total, 4)}\nPercentage: ${n((v("favorable") / total) * 100)}%\nOdds against: ${n((total - v("favorable")) / Math.max(1, v("favorable")))}:1`,
      };
    }
    case "permutation": {
      const nn = Math.floor(v("n")),
        r = Math.floor(v("r"));
      if (r > nn) throw new Error("r cannot be greater than n.");
      const p = factorial(nn) / factorial(nn - r);
      return {
        text:
          s("mode") === "combination"
            ? `C(${nn}, ${r}) = ${n(p / factorial(r), 0)}`
            : `P(${nn}, ${r}) = ${n(p, 0)}`,
      };
    }
    case "factorial":
      return {
        text: `${Math.floor(v("number"))}! = ${factorial(Math.floor(v("number"))).toLocaleString("en-US")}`,
      };
    case "fibonacci": {
      const count = clamp(Math.floor(v("number")), 1, 100);
      const sequence = [0, 1];
      while (sequence.length < count)
        sequence.push(
          sequence[sequence.length - 1] + sequence[sequence.length - 2],
        );
      return { text: sequence.slice(0, count).join(", ") };
    }
    case "statistics": {
      const nums = parseNumbers(s("numbers"));
      if (!nums.length) throw new Error("Enter numbers.");
      const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
      const sorted = [...nums].sort((a, b) => a - b);
      const variance =
        nums.reduce((sum, item) => sum + Math.pow(item - mean, 2), 0) /
        nums.length;
      return {
        text: `Count: ${nums.length}\nMean: ${n(mean)}\nMedian: ${n(sorted.length % 2 ? sorted[Math.floor(sorted.length / 2)] : (sorted[nums.length / 2 - 1] + sorted[nums.length / 2]) / 2)}\nMin: ${n(sorted[0])}\nMax: ${n(sorted[nums.length - 1])}\nRange: ${n(sorted[nums.length - 1] - sorted[0])}\nVariance: ${n(variance)}\nStd. deviation: ${n(Math.sqrt(variance))}`,
      };
    }

    case "loan":
    case "auto-loan": {
      const principal =
        op === "auto-loan"
          ? Math.max(0, v("amount") - v("down") - v("trade"))
          : v("amount");
      const months = op === "auto-loan" ? v("months") : v("years") * 12;
      const payment = loanPayment(principal, v("rate"), months);
      return {
        text: `Monthly payment: ${money(payment)}\nTotal paid: ${money(payment * months)}\nTotal interest: ${money(payment * months - principal)}\nPrincipal: ${money(principal)}\nTerm: ${months} months`,
      };
    }
    case "mortgage": {
      const principal = Math.max(0, v("amount") - v("down"));
      const months = v("years") * 12;
      const payment = loanPayment(principal, v("rate"), months);
      return {
        text: `Principal: ${money(principal)}\nPrincipal & interest: ${money(payment)}\nProperty tax: ${money(v("tax") / 12)}\nInsurance: ${money(v("insurance") / 12)}\nEstimated monthly total: ${money(payment + (v("tax") + v("insurance")) / 12)}\nTotal interest: ${money(payment * months - principal)}`,
      };
    }
    case "credit-payoff": {
      const balance = v("balance");
      const rate = v("rate") / 100 / 12;
      const payment = v("payment");
      if (payment <= balance * rate)
        throw new Error("The payment must cover the monthly interest.");
      const months = Math.ceil(
        -Math.log(1 - (rate * balance) / payment) / Math.log(1 + rate),
      );
      return {
        text: `Months to payoff: ${months}\nYears: ${n(months / 12, 1)}\nTotal paid: ${money(payment * months)}\nTotal interest: ${money(payment * months - balance)}`,
      };
    }
    case "compound-interest": {
      const principal = v("principal"),
        monthly = v("monthly"),
        rate = v("rate") / 100,
        years = v("years");
      const periods =
        s("frequency") === "monthly"
          ? 12
          : s("frequency") === "quarterly"
            ? 4
            : 1;
      const periodRate = rate / periods;
      const totalPeriods = years * periods;
      const growth = principal * Math.pow(1 + periodRate, totalPeriods);
      const contribution =
        monthly * ((Math.pow(1 + periodRate, totalPeriods) - 1) / periodRate);
      const total = growth + contribution;
      return {
        text: `Future value: ${money(total)}\nStarting amount grows to: ${money(growth)}\nContributions grow to: ${money(contribution)}\nTotal contributed: ${money(principal + monthly * 12 * years)}\nInterest earned: ${money(total - principal - monthly * 12 * years)}`,
      };
    }
    case "simple-interest": {
      const interest = v("principal") * (v("rate") / 100) * v("years");
      return {
        text: `Interest: ${money(interest)}\nTotal amount: ${money(v("principal") + interest)}`,
      };
    }
    case "savings-goal": {
      const months = Math.max(1, v("months"));
      const rate = v("rate") / 100 / 12;
      const futureCurrent = v("current") * Math.pow(1 + rate, months);
      const gap = Math.max(0, v("goal") - futureCurrent);
      const factor =
        rate === 0 ? months : (Math.pow(1 + rate, months) - 1) / rate;
      return {
        text: `Monthly saving needed: ${money(gap / factor)}\nProjected current savings: ${money(futureCurrent)}\nRemaining gap: ${money(gap)}\nMonths: ${months}`,
      };
    }
    case "retirement": {
      const monthlyRate = v("rate") / 100 / 12;
      const months = v("years") * 12;
      const projected =
        v("current") * Math.pow(1 + monthlyRate, months) +
        v("monthly") * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
      const target = v("income") * 25;
      return {
        text: `Projected nest egg: ${money(projected)}\nTarget (25× income): ${money(target)}\nGap: ${money(target - projected)}\n${projected >= target ? "On track at this contribution level." : "Consider raising contributions or extending the timeline."}`,
      };
    }
    case "roi": {
      const profit = v("returned") - v("invested");
      return {
        text: `Profit: ${money(profit)}\nROI: ${n((profit / v("invested")) * 100)}%\nMultiple: ${n(v("returned") / v("invested"))}×`,
      };
    }
    case "cagr":
      return {
        text: `CAGR: ${n((Math.pow(v("end") / v("start"), 1 / v("years")) - 1) * 100)}%\nTotal growth: ${n((v("end") / v("start") - 1) * 100)}%\nYears: ${n(v("years"), 1)}`,
      };
    case "break-even": {
      const contribution = v("price") - v("cost");
      if (contribution <= 0)
        throw new Error("Price must exceed variable cost.");
      return {
        text: `Contribution margin: ${money(contribution)}\nBreak-even units: ${n(v("fixed") / contribution, 0)}\nBreak-even revenue: ${money((v("fixed") / contribution) * v("price"))}`,
      };
    }
    case "profit-margin": {
      const profit = v("price") - v("cost");
      return {
        text: `Profit: ${money(profit)}\nMargin: ${n((profit / v("price")) * 100)}%\nMarkup: ${n((profit / v("cost")) * 100)}%`,
      };
    }
    case "markup":
      return {
        text: `Selling price: ${money(v("cost") * (1 + v("markup") / 100))}\nProfit: ${money((v("cost") * v("markup")) / 100)}`,
      };
    case "discount": {
      const saving = (v("price") * v("discount")) / 100;
      return {
        text: `Sale price: ${money(v("price") - saving)}\nYou save: ${money(saving)}\nDiscount: ${pct(v("discount"))}`,
      };
    }
    case "tip": {
      const tip = (v("bill") * v("tip")) / 100;
      const total = v("bill") + tip;
      return {
        text: `Tip: ${money(tip)}\nTotal: ${money(total)}\nPer person: ${money(total / Math.max(1, v("people")))}\nTip per person: ${money(tip / Math.max(1, v("people")))}`,
      };
    }
    case "vat": {
      const rate = v("rate") / 100;
      if (s("mode") === "inclusive") {
        const net = v("amount") / (1 + rate);
        return {
          text: `Gross: ${money(v("amount"))}\nNet: ${money(net)}\nVAT: ${money(v("amount") - net)}`,
        };
      }
      return {
        text: `Net: ${money(v("amount"))}\nVAT: ${money(v("amount") * rate)}\nGross: ${money(v("amount") * (1 + rate))}`,
      };
    }
    case "salary-hourly": {
      const hours = v("hours") * v("weeks");
      return {
        text: `Hourly: ${money(v("salary") / hours)}\nWeekly: ${money(v("salary") / v("weeks"))}\nMonthly: ${money(v("salary") / 12)}\nWorking hours/year: ${n(hours, 0)}`,
      };
    }
    case "freelance-rate": {
      const billable = v("billable") * v("weeks");
      return {
        text: `Target hourly rate: ${money((v("income") + v("costs")) / billable)}\nDay rate (8h): ${money(((v("income") + v("costs")) / billable) * 8)}\nBillable hours/year: ${n(billable, 0)}\nRevenue target: ${money(v("income") + v("costs"))}`,
      };
    }
    case "invoice-total": {
      const discounted = v("subtotal") * (1 - v("discount") / 100);
      const tax = (discounted * v("tax")) / 100;
      return {
        text: `Subtotal: ${money(v("subtotal"))}\nDiscount: −${money(v("subtotal") - discounted)}\nTax: ${money(tax)}\nFees: ${money(v("fees"))}\nTotal: ${money(discounted + tax + v("fees"))}`,
      };
    }
    case "currency": {
      const rate = value(values, "rate", 1);
      return {
        text: `${n(v("amount"))} ${s("from", "USD")} = ${n(v("amount") * rate, 4)} ${s("to", "EUR")}\nRate used: 1 ${s("from", "USD")} = ${n(rate, 6)} ${s("to", "EUR")}\n\nThis uses the rate you provide; no live market data is fetched.`,
      };
    }
    case "crypto-profit": {
      const gross = v("quantity") * (v("sell") - v("buy"));
      const net = gross - v("fees");
      return {
        text: `Cost basis: ${money(v("quantity") * v("buy"))}\nProceeds: ${money(v("quantity") * v("sell"))}\nFees: ${money(v("fees"))}\nNet profit: ${money(net)}\nReturn: ${n((net / Math.max(1, v("quantity") * v("buy"))) * 100)}%`,
      };
    }
    case "inflation": {
      const future = v("amount") / Math.pow(1 + v("rate") / 100, v("years"));
      return {
        text: `Future purchasing power: ${money(future)}\nValue lost: ${money(v("amount") - future)}\nFuture cost of today's ${money(v("amount"))}: ${money(v("amount") * Math.pow(1 + v("rate") / 100, v("years")))}`,
      };
    }
    case "aspect-ratio": {
      const width = Math.max(1, v("width"));
      const height = Math.max(1, v("height"));
      if (v("targetWidth"))
        return { text: `Height: ${n((v("targetWidth") * height) / width)}` };
      if (v("targetHeight"))
        return { text: `Width: ${n((v("targetHeight") * width) / height)}` };
      return {
        text: `Aspect ratio: ${width}:${height}\nDecimal: ${n(width / height, 4)}`,
      };
    }
    default:
      return null;
  }
}
