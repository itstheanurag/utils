import type { Field } from "../ops/forms";
import { fieldsForForm } from "../ops/forms";
import type { Tool, ToolUI } from "../registry";
import { categoryBySlug, toolsInCategory } from "../registry";
import { isDuplicateToolSlug } from "../seo/seo-canonical";
import { imageFields } from "../ops/image-ops";
import { pdfFields } from "../ops/pdf-ops";
import { videoFields } from "../ops/video-ops";
import { audioFields } from "../ops/audio-ops";
import { dataFields } from "../ops/data-ops";
import { subtitleFields } from "../ops/subtitle-ops";
import { colorFields } from "../ops/color-ops";
import { generatorFields } from "../ops/generator-ops";
import { qrFields } from "../ops/qr-ops";
import { mockupFields } from "../ops/mockup-ops";
import { calcFields } from "../ops/calc-fields";
import { healthFields, timeFields } from "../ops/calc-fields-extra";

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
  "lcm-gcd": "GCD is found with Euclid's algorithm; LCM = |a × b| ÷ GCD.",
  "prime-check": "The number is tested against divisors up to its square root.",
  "prime-factor":
    "The number is divided repeatedly by its smallest prime factors.",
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
  "simple-interest":
    "Simple interest = principal × annual rate × time in years.",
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
  "crypto-profit": "Net profit = quantity × (sell price − buy price) − fees.",
  inflation: "Future purchasing power = amount ÷ (1 + inflation rate)^years.",
  "aspect-ratio":
    "The missing dimension = (original dimension × target dimension) ÷ original matching dimension.",
};

const PROCESSING: Record<ToolUI, string> = {
  image:
    "Images are decoded and transformed with the Canvas API. Filters, resizing and format conversion happen locally, so the source file is never sent over the network.",
  pdf: "PDF pages are parsed and written with pdf-lib in the browser. The document stays on your device from upload to download.",
  video:
    "Video work uses the browser's media APIs, canvas and WebCodecs where available. Encoding and frame extraction run locally.",
  audio:
    "Audio is decoded with the Web Audio API, processed with standard digital-signal operations, and encoded back to WAV in the browser.",
  data: "The input is parsed with JavaScript and transformed in memory. No server round-trip is needed.",
  subtitle:
    "Subtitle files are parsed as text, adjusted with the selected timing or format options, and written back out as a downloadable file.",
  calc: "The calculator applies standard formulas with JavaScript number precision and shows the result immediately. Values are not sent anywhere.",
  color:
    "Colour values are converted with standard colour-space formulas and generated as CSS, design tokens or image palettes.",
  generator:
    "The generator produces its output locally from the options you choose. Random output uses the browser's built-in randomness.",
  qr: "QR codes are encoded with a local QR library and rendered as an image, SVG or data URL in the browser.",
  mockup:
    "Mockups are composed on a canvas from your artwork and the selected device or scene. The final image is rendered locally.",
  files:
    "Files are read with the browser's File API and processed as bytes or text in memory — zipped, split, decoded, compared or previewed. Nothing is uploaded.",
  text: "Text is processed in the browser with JavaScript and downloaded from a local blob. Nothing is uploaded.",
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
  engine: string;
  quickAnswer: string;
  inputFormats: string;
  outputFormats: string;
  useCases: string[];
  limitations: string;
};

const ENGINE: Record<ToolUI, string> = {
  image: "the Canvas API",
  pdf: "pdf-lib",
  video: "canvas, MediaRecorder and WebCodecs",
  audio: "the Web Audio API",
  data: "JavaScript",
  subtitle: "JavaScript text parsing",
  calc: "JavaScript arithmetic",
  color: "JavaScript and Canvas colour conversions",
  generator: "JavaScript and Canvas",
  qr: "a local QR encoder",
  mockup: "Canvas composition",
  files: "the File API, JavaScript and JSZip",
  text: "JavaScript",
  special: "browser APIs",
};

const INPUT_FORMATS: Record<ToolUI, string> = {
  image: "PNG, JPEG, WebP or another browser-decodable image",
  pdf: "PDF, or images for image-to-PDF operations",
  video: "MP4, WebM or another browser-decodable video",
  audio: "MP3, WAV, OGG, M4A or another browser-decodable audio file",
  data: "CSV, TSV, JSON or plain text",
  subtitle: "SRT, VTT or plain subtitle text",
  calc: "Numbers and the options shown on this page",
  color: "HEX, RGB or HSL values, or an image for colour sampling",
  generator: "Text prompts and the options shown on this page",
  qr: "Text, URLs or contact fields",
  mockup: "Image files and the selected device or scene",
  files:
    "Any file type, including ZIP archives, text, CSV, JSON, XLSX, Markdown and font files",
  text: "Plain text, code, markup or JSON",
  special: "Depends on the tool; usually browser input or a file",
};

const OUTPUT_FORMATS: Record<ToolUI, string> = {
  image: "A processed image or archive in the selected output format",
  pdf: "A PDF, extracted text or archive, depending on the operation",
  video: "A video, GIF or frame image",
  audio: "A WAV or converted audio file",
  data: "A CSV, TSV, JSON or plain-text file",
  subtitle: "An adjusted SRT, VTT or plain-text subtitle file",
  calc: "A formatted result with intermediate values where relevant",
  color: "CSS, JSON or a generated colour palette",
  generator: "Generated text, a list or an image",
  qr: "A PNG, SVG or data-URL QR code",
  mockup: "A rendered mockup image",
  files:
    "A ZIP archive, converted file, report or rendered preview, depending on the operation",
  text: "A downloadable text or code file",
  special: "A result shown in the page or downloaded as a file",
};

const USE_CASES: Record<ToolUI, string[]> = {
  image: [
    "Prepare an image for a website, email or social post.",
    "Convert between modern image formats without a desktop editor.",
    "Reduce file size or crop a screenshot before sharing it.",
  ],
  pdf: [
    "Organise, split or combine pages before sending a document.",
    "Extract text or convert a PDF for another workflow.",
    "Add a signature, watermark or page numbers to a document.",
  ],
  video: [
    "Trim a clip or remove a section before publishing.",
    "Convert a recording into a format that is easier to share.",
    "Export a frame, GIF or compressed version for the web.",
  ],
  audio: [
    "Trim, fade or join recordings into one clean file.",
    "Normalise volume or change the speed of a clip.",
    "Convert audio to WAV for editing or archiving.",
  ],
  data: [
    "Clean up a CSV before importing it into another tool.",
    "Convert between tabular formats such as CSV, TSV and JSON.",
    "Inspect or reshape a dataset without a spreadsheet app.",
  ],
  subtitle: [
    "Convert subtitle files between SRT, VTT and plain text.",
    "Shift or retime captions after editing a video.",
    "Clean duplicate cues and line breaks before uploading captions.",
  ],
  calc: [
    "Check a calculation before making a decision.",
    "Work through a homework or reference problem with visible steps.",
    "Sanity-check a financial, health or geometry estimate.",
  ],
  color: [
    "Build a palette for a website or design system.",
    "Convert colour values between HEX, RGB and HSL.",
    "Check contrast or sample colours from an image.",
  ],
  generator: [
    "Create placeholder content for a design or prototype.",
    "Generate a list, name or sample data set quickly.",
    "Explore variations before writing the final copy.",
  ],
  qr: [
    "Create a QR code for a URL, menu, event or contact card.",
    "Generate a code for print, packaging or a presentation.",
    "Download a scalable SVG or a ready-to-use PNG.",
  ],
  mockup: [
    "Preview artwork on a device or scene before publishing.",
    "Create a presentation image for a design portfolio.",
    "Export a mockup without opening a full design suite.",
  ],
  files: [
    "Bundle files into a ZIP or look inside an archive.",
    "Inspect a mystery file’s real type, bytes and checksum.",
    "Split, join or bulk-rename files without a desktop app.",
    "Preview CSV, JSON, XLSX, Markdown and font files before opening them.",
  ],
  text: [
    "Clean, transform or compare text before using it elsewhere.",
    "Convert markup, JSON or structured text between formats.",
    "Count, format or inspect content quickly in the browser.",
  ],
  special: [
    "Handle a quick browser or system task without installing an app.",
    "Inspect or test something directly in the current tab.",
    "Get a focused utility result without a sign-up flow.",
  ],
};

const LIMITATIONS: Record<ToolUI, string> = {
  image:
    "Very large images can hit the device's memory limit, and output quality depends on the browser's canvas encoder.",
  pdf: "Scanned PDFs may not expose selectable text, and very large documents can be slow on low-memory devices.",
  video:
    "Encoding speed and supported codecs depend on the browser and device. Long or high-resolution videos may be limited by available memory.",
  audio:
    "Browser codec support varies. WAV is used for export where predictable, uncompressed output matters.",
  data: "Malformed CSV, unusual delimiters or inconsistent columns may need cleanup before processing.",
  subtitle:
    "Overlapping cues or unusual text encodings may require manual cleanup after conversion.",
  calc: "Results are reference calculations. Verify financial, medical, legal or safety-critical decisions independently.",
  color:
    "Screen colour and colour-space differences can change how values appear on other devices.",
  generator:
    "Generated output should be reviewed before publishing, and random results differ between runs.",
  qr: "Test-scan QR codes before printing, especially at small sizes or on low-contrast materials.",
  mockup:
    "Output resolution is limited by the source image and the browser's maximum canvas size.",
  files:
    "Very large files are limited by the device's available memory. Binary viewers load a page at a time, and legacy or encrypted archives may not open.",
  text: "Very large inputs may be limited by the browser's available memory.",
  special:
    "Capabilities depend on the browser APIs available on the current device.",
};

export function buildToolContent(tool: Tool): ToolContent {
  if (tool.op === "code-to-image")
    return {
      categoryName: "Coding",
      what: "Code to Image turns source code into a styled screenshot without uploading it. Open the editor, paste your snippet, choose a preset and export the image.",
      how: "Syntax tokens are colored in your browser and drawn onto a canvas. Indentation, blank lines and spacing are preserved in the exported image.",
      inputs: [
        {
          label: "Code",
          help: "Paste code, preserving its existing indentation and line breaks.",
        },
        {
          label: "Screenshot theme",
          help: "Choose a code theme and background. Drag either image edge to adjust the width.",
        },
      ],
      steps: [
        "Click Create code image to open the editor.",
        "Paste your code and choose its language and screenshot theme.",
        "Choose an image format and resolution, then export.",
      ],
      faqs: [
        {
          question: "Does Code to Image preserve formatting?",
          answer:
            "Yes. Your original code and indentation are preserved. Narrowing the image wraps long lines visually without changing the source code.",
        },
        {
          question: "Which image formats can I export?",
          answer:
            "PNG, WebP, JPG and JPEG are available. AVIF is offered when your browser can encode it.",
        },
        {
          question: "Is my code uploaded?",
          answer:
            "No. Editing, syntax coloring and image export happen locally in your browser.",
        },
        {
          question: "Can I use it on my phone?",
          answer: "Yes. The modal and toolbar adapt to smaller screens.",
        },
      ],
      engine: "the Canvas API",
      quickAnswer:
        "Create a syntax-highlighted image from code with preset themes, light and dark modes, and local PNG, WebP or JPEG export.",
      inputFormats: "Source code and plain text",
      outputFormats: "PNG, WebP, JPG/JPEG, and AVIF in compatible browsers",
      useCases: [
        "Share code in documentation and tutorials.",
        "Create readable snippets for social posts and presentations.",
      ],
      limitations:
        "Very large snippets can exceed browser canvas limits. Syntax colors use lightweight language tokenization. AVIF encoding depends on your browser.",
    };

  const category = categoryBySlug.get(tool.category);
  const categoryName = category?.name ?? "Utility";
  const fields = fieldsForTool(tool);
  const formula = FORMULAS[tool.op];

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
    files:
      "It accepts any file type, reads it locally, and returns a ZIP, converted file, report or in-page preview depending on the operation.",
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
    engine: ENGINE[tool.ui],
    quickAnswer: `${tool.name} is a free browser-based ${categoryName.toLowerCase()} tool. ${tool.description} It runs with ${ENGINE[tool.ui]} locally, requires no account and does not upload your files. Open the page, add your input, adjust any options and download the result.`,
    inputFormats: INPUT_FORMATS[tool.ui],
    outputFormats: OUTPUT_FORMATS[tool.ui],
    useCases: USE_CASES[tool.ui],
    limitations: LIMITATIONS[tool.ui],
  };
}

export function relatedToolLinks(tool: Tool, limit = 6) {
  return toolsInCategory(tool.category)
    .filter(
      (item) => item.slug !== tool.slug && !isDuplicateToolSlug(item.slug),
    )
    .slice(0, limit);
}
