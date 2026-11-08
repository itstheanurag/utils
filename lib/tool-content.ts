import type { Field } from "./forms";
import { fieldsForForm } from "./forms";
import type { Tool, ToolUI } from "./registry";
import { categoryBySlug, toolsInCategory } from "./registry";
import { imageFields } from "./image-ops";
import { pdfFields } from "./pdf-ops";
import { videoFields } from "./video-ops";
import { audioFields } from "./audio-ops";
import { dataFields } from "./data-ops";
import { subtitleFields } from "./subtitle-ops";
import { colorFields } from "./color-ops";
import { generatorFields } from "./generator-ops";
import { qrFields } from "./qr-ops";
import { mockupFields } from "./mockup-ops";
import { calcFields } from "./calc-fields";
import { healthFields, timeFields } from "./calc-fields-extra";

const fieldMaps: Partial<Record<ToolUI, Record<string, Field[]>>> = {
  image: imageFields,
  pdf: pdfFields,
  video: videoFields,
  audio: audioFields,
  data: dataFields,
  subtitle: subtitleFields,
  color: colorFields,
  generator: generatorFields,
  qr: qrFields,
  mockup: mockupFields,
  calc: { ...calcFields, ...healthFields, ...timeFields },
};

export function fieldsForTool(tool: Tool): Field[] {
  const map = fieldMaps[tool.ui];
  if (map) return map[tool.op] ?? [];
  return fieldsForForm(tool.op)?.fields ?? [];
}

const FORMULAS: Record<string, string> = {
  basic:
    "The expression is evaluated with the standard order of operations, using JavaScript number precision.",
  scientific:
    "Scientific functions are evaluated with the standard order of operations, including trigonometry and logarithms.",
  percentage: "Percentage = (part ÷ whole) × 100.",
  "percent-change":
    "Percentage change = (new value − old value) ÷ old value × 100.",
  ratio:
    "The ratio is reduced by dividing both numbers by their greatest common divisor.",
  average: "Mean = sum of all values ÷ number of values.",
  median:
    "Values are sorted and the middle value is returned; for an even count, the two middle values are averaged.",
  mode: "The mode is the value that appears most often in the list.",
  "standard-deviation":
    "Standard deviation = √(Σ(x − mean)² ÷ n), using the population formula.",
  fraction:
    "Fractions are converted to a common denominator, then added, subtracted, multiplied or divided as selected.",
  "lcm-gcd":
    "GCD is found with Euclid's algorithm; LCM = |a × b| ÷ GCD.",
  "prime-check": "The number is tested against divisors up to its square root.",
  "prime-factor": "The number is divided repeatedly by its smallest prime factors.",
  quadratic: "Quadratic roots use x = (−b ± √(b² − 4ac)) ÷ 2a.",
  triangle: "Triangle area = ½ × base × height.",
  circle: "Circle area = πr²; circumference = 2πr.",
  rectangle: "Rectangle area = width × height; perimeter = 2(width + height).",
  cylinder: "Cylinder volume = πr²h; surface area = 2πr(r + h).",
  sphere: "Sphere volume = 4/3πr³; surface area = 4πr².",
  pythagorean: "Hypotenuse c = √(a² + b²).",
  slope: "Slope m = (y₂ − y₁) ÷ (x₂ − x₁).",
  distance: "Distance = √((x₂ − x₁)² + (y₂ − y₁)²).",
  midpoint: "Midpoint = ((x₁ + x₂) ÷ 2, (y₁ + y₂) ÷ 2).",
  probability: "Probability = favourable outcomes ÷ total outcomes.",
  permutation:
    "Permutations use P(n,r) = n! ÷ (n−r)!. Combinations use C(n,r) = n! ÷ (r!(n−r)!).",
  factorial: "n! = n × (n−1) × … × 1.",
  fibonacci: "F(n) = F(n−1) + F(n−2), starting from 0 and 1.",
  statistics:
    "The calculator reports the count, mean, median, minimum, maximum, range, variance and population standard deviation.",
  loan: "Monthly payment uses the amortization formula M = P·i ÷ (1 − (1+i)⁻ⁿ), where i is the monthly rate and n is the number of payments.",
  "auto-loan":
    "The loan amount is the vehicle price minus the down payment and trade-in. The monthly payment uses the standard amortization formula.",
  mortgage:
    "Principal and interest use the amortization formula; property tax and insurance are added as monthly costs.",
  "credit-payoff":
    "Payoff time is derived from the fixed-payment amortization formula, using the monthly interest rate.",
  "compound-interest":
    "Future value = P(1 + r/n)^(nt), plus the future value of regular monthly contributions.",
  "simple-interest": "Simple interest = principal × annual rate × time in years.",
  "savings-goal":
    "The required monthly saving is the remaining gap divided by the future-value-of-annuity factor.",
  retirement:
    "The projection compounds the current balance and monthly contributions, then compares the result with 25× the target annual income.",
  roi: "ROI = (amount returned − amount invested) ÷ amount invested × 100.",
  cagr: "CAGR = (end value ÷ start value)^(1 ÷ years) − 1.",
  "break-even":
    "Break-even units = fixed costs ÷ (price per unit − variable cost per unit).",
  "profit-margin":
    "Profit margin = (price − cost) ÷ price × 100. Markup = (price − cost) ÷ cost × 100.",
  markup: "Selling price = cost × (1 + markup ÷ 100).",
  discount: "Sale price = original price × (1 − discount ÷ 100).",
  tip: "Tip = bill × tip rate. Total = bill + tip; per-person amounts divide by the party size.",
  vat: "VAT = net amount × rate. Gross = net + VAT; inclusive mode extracts VAT from the gross amount.",
  "salary-hourly":
    "Hourly pay = annual salary ÷ (hours per week × weeks worked per year).",
  "freelance-rate":
    "Target rate = (target income + business costs) ÷ billable hours per year.",
  "invoice-total":
    "Total = subtotal × (1 − discount ÷ 100) × (1 + tax ÷ 100) + extra fees.",
  currency:
    "The result uses the exchange rate you provide: amount × rate. No live market data is fetched.",
  "crypto-profit":
    "Net profit = quantity × (sell price − buy price) − fees.",
  inflation:
    "Future purchasing power = amount ÷ (1 + inflation rate)^years.",
  "aspect-ratio":
    "The missing dimension = (original dimension × target dimension) ÷ original matching dimension.",
};

const PROCESSING: Record<ToolUI, string> = {
  image:
    "Images are decoded and transformed with the Canvas API. Filters, resizing and format conversion happen locally, so the source file is never sent over the network.",
  pdf:
    "PDF pages are parsed and written with pdf-lib in the browser. The document stays on your device from upload to download.",
  video:
    "Video work uses the browser's media APIs, canvas and WebCodecs where available. Encoding and frame extraction run locally.",
  audio:
    "Audio is decoded with the Web Audio API, processed with standard digital-signal operations, and encoded back to WAV in the browser.",
  data:
    "The input is parsed with JavaScript and transformed in memory. No server round-trip is needed.",
  subtitle:
    "Subtitle files are parsed as text, adjusted with the selected timing or format options, and written back out as a downloadable file.",
  calc:
    "The calculator applies standard formulas with JavaScript number precision and shows the result immediately. Values are not sent anywhere.",
  color:
    "Colour values are converted with standard colour-space formulas and generated as CSS, design tokens or image palettes.",
  generator:
    "The generator produces its output locally from the options you choose. Random output uses the browser's built-in randomness.",
  qr:
    "QR codes are encoded with a local QR library and rendered as an image, SVG or data URL in the browser.",
  mockup:
    "Mockups are composed on a canvas from your artwork and the selected device or scene. The final image is rendered locally.",
  text:
    "Text is processed in the browser with JavaScript and downloaded from a local blob. Nothing is uploaded.",
  special:
    "This utility runs entirely in your browser and does not depend on a backend service for its result.",
};

export type ToolContent = {
  categoryName: string;
  what: string;
  how: string;
  inputs: Array<{ label: string; help: string }>;
  formula?: string;
  steps: string[];
  faqs: Array<{ question: string; answer: string }>;
};

export function buildToolContent(tool: Tool): ToolContent {
  const category = categoryBySlug.get(tool.category);
  const categoryName = category?.name ?? "Utility";
  const fields = fieldsForTool(tool);
  const formula = FORMULAS[tool.op];
  const lower = tool.name.toLowerCase();

  const inputs = fields.map((field) => ({
    label: field.label,
    help:
      field.help ??
      (field.type === "select" && field.options?.length
        ? `Choose one of ${field.options.length} options.`
        : field.type === "number"
          ? `Enter a numeric value${field.suffix ? ` in ${field.suffix}` : ""}.`
          : field.type === "checkbox"
            ? "Toggle this option on or off."
            : "Set this value before running the tool."),
  }));

  const steps = [
    `Open ${tool.name} and add your input${
      tool.accept ? ` (${tool.accept.replaceAll(",", ", ")})` : ""
    }.`,
    fields.length
      ? `Adjust the options: ${fields
          .slice(0, 4)
          .map((field) => field.label.toLowerCase())
          .join(", ")}${fields.length > 4 ? " and more" : ""}.`
      : "Use the default settings, or choose the format or detail level that matches your goal.",
    `Run the tool, check the preview or result, and download the output.`,
  ];

  const formatNote: Record<ToolUI, string> = {
    image:
      "It accepts common browser image formats such as PNG, JPEG and WebP, and lets you download the processed image in the output format you choose.",
    pdf: "It works with PDF input and produces a downloadable PDF or extracted text, depending on the operation.",
    video:
      "It accepts the video formats your browser can decode and exports a downloadable video, GIF or frame image.",
    audio:
      "It accepts audio formats your browser can decode and exports a downloadable WAV or converted file.",
    data: "It works with CSV, TSV, JSON and plain-text tables, and returns a downloadable data file.",
    subtitle:
      "It reads common subtitle formats such as SRT and VTT and writes the converted or adjusted file back out.",
    calc: "It accepts numeric inputs and returns a clearly formatted calculation with an explanation where relevant.",
    color:
      "It accepts colour values and returns CSS, JSON or a generated palette that you can copy or download.",
    generator:
      "It generates text, lists or images from the options you select and returns the result locally.",
    qr: "It generates a QR code as a downloadable image, SVG or data URL.",
    mockup:
      "It accepts image files and renders a composed mockup as a downloadable image.",
    text: "It works with plain text, code, markup and structured text, and returns a downloadable text file.",
    special:
      "It uses the browser APIs available for that task and returns the result directly in the page.",
  };

  const faqs = [
    {
      question: `What can I do with ${tool.name}?`,
      answer: `${tool.description} ${tool.name} is part of the ${categoryName} shelf on utils.sbs and is designed for quick, one-off tasks.`,
    },
    {
      question: `Is ${tool.name} free to use?`,
      answer: `Yes. ${tool.name} is free, requires no account, and has no per-file or per-use charge.`,
    },
    {
      question: `Are my files uploaded when I use ${tool.name}?`,
      answer: `No. ${tool.name} is designed to process your input locally in the browser. Files are not uploaded to a server for processing.`,
    },
    {
      question: `What formats does ${tool.name} support?`,
      answer: formatNote[tool.ui],
    },
    {
      question: formula
        ? `How accurate is ${tool.name}?`
        : `Can I use ${tool.name} on my phone?`,
      answer: formula
        ? `The result is produced from the formula shown on this page using the values you enter. Treat it as a reference calculation and verify important financial, medical or legal decisions independently.`
        : `Yes. ${tool.name} is responsive and works in modern mobile browsers. Very large files may be limited by the device's available memory.`,
    },
  ];

  return {
    categoryName,
    what: `${tool.name} is a free browser-based ${categoryName.toLowerCase()} tool from utils.sbs. ${tool.description} It is built for quick, focused jobs: open the page, add your input, adjust the options and take the result with you. No account, install or server upload is required.`,
    how: PROCESSING[tool.ui],
    inputs,
    formula,
    steps,
    faqs,
  };
}

export function relatedToolLinks(tool: Tool, limit = 6) {
  return toolsInCategory(tool.category)
    .filter((item) => item.slug !== tool.slug)
    .slice(0, limit);
}
