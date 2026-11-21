export type FieldType =
  | "text"
  | "number"
  | "textarea"
  | "select"
  | "checkbox"
  | "color"
  | "range"
  | "url"
  | "date"
  | "time";

export type Field = {
  key: string;
  label: string;
  type: FieldType;
  defaultValue?: string | number | boolean;
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  help?: string;
  full?: boolean;
};

export type FormSchema = {
  fields: Field[];
  contentLabel?: string;
  contentPlaceholder?: string;
  contentRows?: number;
  submitLabel?: string;
  preview?: "text" | "html";
};

const unitOptions = (units: Record<string, string>) =>
  Object.entries(units).map(([value, label]) => ({ value, label }));

const lengthUnits = unitOptions({
  m: "Metres",
  km: "Kilometres",
  cm: "Centimetres",
  mm: "Millimetres",
  mi: "Miles",
  yd: "Yards",
  ft: "Feet",
  in: "Inches",
});

const weightUnits = unitOptions({
  kg: "Kilograms",
  g: "Grams",
  mg: "Milligrams",
  lb: "Pounds",
  oz: "Ounces",
  st: "Stones",
  t: "Tonnes",
});

const areaUnits = unitOptions({
  sqm: "Square metres",
  sqkm: "Square kilometres",
  sqft: "Square feet",
  sqyd: "Square yards",
  acre: "Acres",
  hectare: "Hectares",
  sqin: "Square inches",
});

const volumeUnits = unitOptions({
  l: "Litres",
  ml: "Millilitres",
  m3: "Cubic metres",
  gal: "US gallons",
  qt: "Quarts",
  pt: "Pints",
  cup: "Cups",
  floz: "Fluid ounces",
  tbsp: "Tablespoons",
  tsp: "Teaspoons",
});

const speedUnits = unitOptions({
  kmh: "km/h",
  mph: "mph",
  ms: "m/s",
  kn: "Knots",
  fps: "ft/s",
});

const timeUnits = unitOptions({
  s: "Seconds",
  min: "Minutes",
  h: "Hours",
  d: "Days",
  wk: "Weeks",
  mo: "Months",
  yr: "Years",
});

const dataUnits = unitOptions({
  b: "Bytes",
  kb: "Kilobytes (1000)",
  mb: "Megabytes",
  gb: "Gigabytes",
  tb: "Terabytes",
  kib: "Kibibytes (1024)",
  mib: "Mebibytes",
  gib: "Gibibytes",
  tib: "Tebibytes",
});

const pressureUnits = unitOptions({
  pa: "Pascal",
  kpa: "Kilopascal",
  bar: "Bar",
  psi: "PSI",
  atm: "Atmosphere",
  torr: "Torr",
});

const energyUnits = unitOptions({
  j: "Joules",
  kj: "Kilojoules",
  cal: "Calories",
  kcal: "Kilocalories",
  wh: "Watt-hours",
  kwh: "Kilowatt-hours",
  btu: "BTU",
});

const angleUnits = unitOptions({
  deg: "Degrees",
  rad: "Radians",
  grad: "Gradians",
  turn: "Turns",
});
const fuelUnits = unitOptions({ mpg: "US MPG", l100: "L/100 km", kml: "km/L" });

const cookingUnits = unitOptions({
  cup: "Cups",
  tbsp: "Tablespoons",
  tsp: "Teaspoons",
  ml: "Millilitres",
  g: "Grams",
  oz: "Ounces",
  lb: "Pounds",
});

const byteUnits = unitOptions({
  b: "Bytes",
  kb: "Kibibytes",
  mb: "Mebibytes",
  gb: "Gibibytes",
  tb: "Tebibytes",
  bit: "Bits",
  kbit: "Kilobits",
  mbit: "Megabits",
});

const frequencyUnits = unitOptions({
  hz: "Hertz",
  khz: "Kilohertz",
  mhz: "Megahertz",
  ghz: "Gigahertz",
});

const powerUnits = unitOptions({
  w: "Watts",
  kw: "Kilowatts",
  mw: "Megawatts",
  hp: "Horsepower",
});

const forceUnits = unitOptions({
  n: "Newtons",
  kn: "Kilonewtons",
  lbf: "Pounds-force",
  kgf: "Kilogram-force",
});

const torqueUnits = unitOptions({
  nm: "Newton-metres",
  ftlb: "Foot-pounds",
  inlb: "Inch-pounds",
});

const converter = (
  units: Array<{ value: string; label: string }>,
  from: string,
  to: string,
): Field[] => [
  {
    key: "from",
    label: "From unit",
    type: "select",
    defaultValue: from,
    options: units,
  },
  {
    key: "to",
    label: "To unit",
    type: "select",
    defaultValue: to,
    options: units,
  },
];

export const optionFields: Record<string, Field[]> = {
  "sort-lines": [
    {
      key: "mode",
      label: "Sort by",
      type: "select",
      defaultValue: "az",
      options: [
        { value: "az", label: "A → Z" },
        { value: "za", label: "Z → A" },
        { value: "length", label: "Line length" },
        { value: "numeric", label: "Numeric value" },
      ],
    },
    {
      key: "dedupe",
      label: "Remove duplicates",
      type: "checkbox",
      defaultValue: false,
    },
  ],
  "dedupe-lines": [
    {
      key: "caseInsensitive",
      label: "Ignore case",
      type: "checkbox",
      defaultValue: false,
    },
  ],
  "number-lines": [
    {
      key: "start",
      label: "Start at",
      type: "number",
      defaultValue: 1,
      min: 0,
    },
  ],
  "find-replace": [
    {
      key: "find",
      label: "Find",
      type: "text",
      placeholder: "Text to find",
      full: true,
    },
    {
      key: "replace",
      label: "Replace with",
      type: "text",
      placeholder: "Replacement",
      full: true,
    },
    {
      key: "regex",
      label: "Treat as regex",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "flags",
      label: "Regex flags",
      type: "text",
      defaultValue: "gi",
      placeholder: "gi",
    },
  ],
  replace: [
    {
      key: "find",
      label: "Find",
      type: "text",
      placeholder: "Text to find",
      full: true,
    },
    {
      key: "replace",
      label: "Replace with",
      type: "text",
      placeholder: "Replacement",
      full: true,
    },
    {
      key: "regex",
      label: "Treat as regex",
      type: "checkbox",
      defaultValue: false,
    },
    { key: "flags", label: "Regex flags", type: "text", defaultValue: "gi" },
  ],
  wrap: [
    {
      key: "width",
      label: "Line width",
      type: "number",
      defaultValue: 72,
      min: 10,
      max: 300,
      suffix: "chars",
    },
  ],
  repeat: [
    {
      key: "count",
      label: "Repeat count",
      type: "number",
      defaultValue: 5,
      min: 1,
      max: 500,
    },
    {
      key: "separator",
      label: "Separator",
      type: "text",
      defaultValue: "\\n",
      placeholder: "\\n",
    },
  ],
  randomize: [
    {
      key: "mode",
      label: "Randomize",
      type: "select",
      defaultValue: "lines",
      options: [
        { value: "lines", label: "Lines" },
        { value: "words", label: "Words" },
        { value: "characters", label: "Characters" },
      ],
    },
  ],
  split: [
    {
      key: "size",
      label: "Chunk size",
      type: "number",
      defaultValue: 1000,
      min: 1,
    },
    {
      key: "mode",
      label: "Split by",
      type: "select",
      defaultValue: "characters",
      options: [
        { value: "characters", label: "Characters" },
        { value: "words", label: "Words" },
      ],
    },
  ],
  summarize: [
    {
      key: "count",
      label: "Sentences in summary",
      type: "range",
      defaultValue: 5,
      min: 1,
      max: 15,
      step: 1,
    },
  ],
  shorten: [
    {
      key: "count",
      label: "Target sentences",
      type: "range",
      defaultValue: 5,
      min: 1,
      max: 15,
      step: 1,
    },
  ],
  caesar: [
    {
      key: "shift",
      label: "Shift",
      type: "number",
      defaultValue: 3,
      min: 1,
      max: 25,
    },
  ],
  base: [
    {
      key: "from",
      label: "From base",
      type: "select",
      defaultValue: "10",
      options: [
        { value: "2", label: "Binary (2)" },
        { value: "8", label: "Octal (8)" },
        { value: "10", label: "Decimal (10)" },
        { value: "16", label: "Hexadecimal (16)" },
      ],
    },
    {
      key: "to",
      label: "To base",
      type: "select",
      defaultValue: "16",
      options: [
        { value: "2", label: "Binary (2)" },
        { value: "8", label: "Octal (8)" },
        { value: "10", label: "Decimal (10)" },
        { value: "16", label: "Hexadecimal (16)" },
      ],
    },
  ],
  caption: [
    {
      key: "tone",
      label: "Tone",
      type: "select",
      defaultValue: "friendly",
      options: [
        { value: "friendly", label: "Friendly" },
        { value: "bold", label: "Bold" },
        { value: "professional", label: "Professional" },
        { value: "funny", label: "Funny" },
        { value: "minimal", label: "Minimal" },
      ],
    },
  ],
  "json-format": [
    {
      key: "indent",
      label: "Indent spaces",
      type: "select",
      defaultValue: "2",
      options: [
        { value: "2", label: "2 spaces" },
        { value: "4", label: "4 spaces" },
        { value: "8", label: "8 spaces" },
      ],
    },
  ],
  "px-rem": [
    {
      key: "root",
      label: "Root font size",
      type: "number",
      defaultValue: 16,
      min: 8,
      max: 32,
      suffix: "px",
    },
  ],
  "rem-px": [
    {
      key: "root",
      label: "Root font size",
      type: "number",
      defaultValue: 16,
      min: 8,
      max: 32,
      suffix: "px",
    },
  ],
  "convert-length": converter(lengthUnits, "m", "ft"),
  "convert-weight": converter(weightUnits, "kg", "lb"),
  "convert-temperature": [
    {
      key: "from",
      label: "From",
      type: "select",
      defaultValue: "C",
      options: [
        { value: "C", label: "Celsius" },
        { value: "F", label: "Fahrenheit" },
        { value: "K", label: "Kelvin" },
      ],
    },
    {
      key: "to",
      label: "To",
      type: "select",
      defaultValue: "F",
      options: [
        { value: "C", label: "Celsius" },
        { value: "F", label: "Fahrenheit" },
        { value: "K", label: "Kelvin" },
      ],
    },
  ],
  "convert-area": converter(areaUnits, "sqm", "sqft"),
  "convert-volume": converter(volumeUnits, "l", "gal"),
  "convert-speed": converter(speedUnits, "kmh", "mph"),
  "convert-time": converter(timeUnits, "h", "min"),
  "convert-data": converter(dataUnits, "mb", "gb"),
  "convert-pressure": converter(pressureUnits, "bar", "psi"),
  "convert-energy": converter(energyUnits, "kcal", "kj"),
  "convert-angle": converter(angleUnits, "deg", "rad"),
  "convert-fuel": converter(fuelUnits, "mpg", "l100"),
  "convert-cooking": converter(cookingUnits, "cup", "ml"),
  "convert-bytes": converter(byteUnits, "mb", "gb"),
  "convert-frequency": converter(frequencyUnits, "mhz", "ghz"),
  "convert-power": converter(powerUnits, "hp", "kw"),
  "convert-force": converter(forceUnits, "lbf", "n"),
  "convert-torque": converter(torqueUnits, "ftlb", "nm"),
  "aspect-ratio": [
    {
      key: "width",
      label: "Ratio width",
      type: "number",
      defaultValue: 16,
      min: 1,
    },
    {
      key: "height",
      label: "Ratio height",
      type: "number",
      defaultValue: 9,
      min: 1,
    },
    {
      key: "targetWidth",
      label: "Known width",
      type: "number",
      placeholder: "Optional",
      min: 0,
    },
    {
      key: "targetHeight",
      label: "Known height",
      type: "number",
      placeholder: "Optional",
      min: 0,
    },
  ],
  "basic-auth": [
    { key: "username", label: "Username", type: "text", defaultValue: "user" },
    {
      key: "password",
      label: "Password",
      type: "text",
      defaultValue: "password",
    },
  ],
  "caption-format": [
    {
      key: "style",
      label: "Caption shape",
      type: "select",
      defaultValue: "hook",
      options: [
        { value: "clean", label: "Clean paragraphs" },
        { value: "hook", label: "Hook + body" },
        { value: "list", label: "Bulleted lines" },
      ],
    },
    {
      key: "emoji",
      label: "Add a closing emoji",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "hashtags",
      label: "Hashtags",
      type: "text",
      placeholder: "design, tools, buildinpublic",
      help: "Comma or space separated. The # is added automatically.",
    },
  ],
};

export const formSchemas: Record<string, FormSchema> = {
  "meta-tags": {
    fields: [
      {
        key: "title",
        label: "Page title",
        type: "text",
        defaultValue: "utils — every tool in one tab",
        full: true,
      },
      {
        key: "description",
        label: "Meta description",
        type: "textarea",
        defaultValue:
          "500+ private, browser-based tools for images, PDFs, video, data and everyday work.",
        full: true,
      },
      {
        key: "url",
        label: "Canonical URL",
        type: "url",
        defaultValue: "https://utils.sbs",
      },
      {
        key: "image",
        label: "Social image URL",
        type: "url",
        defaultValue: "https://utils.sbs/og.jpg",
      },
    ],
    submitLabel: "Generate meta tags",
  },
  robots: {
    fields: [
      {
        key: "sitemap",
        label: "Sitemap URL",
        type: "url",
        defaultValue: "https://utils.sbs/sitemap.xml",
        full: true,
      },
      {
        key: "disallow",
        label: "Disallow paths (one per line)",
        type: "textarea",
        defaultValue: "/admin/\n/private/",
        full: true,
      },
    ],
    submitLabel: "Generate robots.txt",
  },
  sitemap: {
    fields: [],
    contentLabel: "URLs (one per line)",
    contentPlaceholder:
      "https://utils.sbs/\nhttps://utils.sbs/about\nhttps://utils.sbs/pricing",
    contentRows: 8,
    submitLabel: "Generate sitemap.xml",
  },
  schema: {
    fields: [
      {
        key: "type",
        label: "Schema type",
        type: "select",
        defaultValue: "Article",
        options: [
          { value: "Article", label: "Article" },
          { value: "Product", label: "Product" },
          { value: "FAQPage", label: "FAQ page" },
        ],
      },
      {
        key: "title",
        label: "Name / headline",
        type: "text",
        defaultValue: "How to choose the right tool",
        full: true,
      },
      {
        key: "description",
        label: "Description",
        type: "textarea",
        defaultValue:
          "A practical guide to choosing a tool that fits your workflow.",
        full: true,
      },
      {
        key: "url",
        label: "Page URL",
        type: "url",
        defaultValue: "https://utils.sbs/guide",
        full: true,
      },
    ],
    contentLabel: "FAQ questions (optional, one per line)",
    contentPlaceholder: "What is utils?\nIs it free?",
    submitLabel: "Generate JSON-LD",
  },
  "open-graph": {
    fields: [
      {
        key: "title",
        label: "og:title",
        type: "text",
        defaultValue: "utils — every tool in one tab",
        full: true,
      },
      {
        key: "description",
        label: "og:description",
        type: "textarea",
        defaultValue: "500+ private browser tools. No uploads. No accounts.",
        full: true,
      },
      {
        key: "url",
        label: "og:url",
        type: "url",
        defaultValue: "https://utils.sbs",
      },
      {
        key: "image",
        label: "og:image",
        type: "url",
        defaultValue: "https://utils.sbs/og.jpg",
      },
      {
        key: "type",
        label: "og:type",
        type: "select",
        defaultValue: "website",
        options: [
          { value: "website", label: "Website" },
          { value: "article", label: "Article" },
          { value: "product", label: "Product" },
        ],
      },
      {
        key: "site",
        label: "og:site_name",
        type: "text",
        defaultValue: "utils",
      },
    ],
    submitLabel: "Generate Open Graph tags",
  },
  "twitter-card": {
    fields: [
      {
        key: "title",
        label: "Card title",
        type: "text",
        defaultValue: "utils — every tool in one tab",
        full: true,
      },
      {
        key: "description",
        label: "Card description",
        type: "textarea",
        defaultValue: "500+ private browser tools for work and life.",
        full: true,
      },
      {
        key: "image",
        label: "Image URL",
        type: "url",
        defaultValue: "https://utils.sbs/card.jpg",
        full: true,
      },
      {
        key: "card",
        label: "Card type",
        type: "select",
        defaultValue: "summary_large_image",
        options: [
          { value: "summary_large_image", label: "Large image" },
          { value: "summary", label: "Summary" },
        ],
      },
      {
        key: "site",
        label: "Site handle",
        type: "text",
        defaultValue: "@yourhandle",
      },
    ],
    submitLabel: "Generate Twitter tags",
  },
  "serp-preview": {
    fields: [
      {
        key: "title",
        label: "Title",
        type: "text",
        defaultValue: "500+ free browser tools — utils",
        full: true,
      },
      {
        key: "url",
        label: "URL",
        type: "url",
        defaultValue: "https://utils.sbs/tools",
      },
      {
        key: "description",
        label: "Description",
        type: "textarea",
        defaultValue:
          "Resize images, edit PDFs, convert files and solve everyday problems without uploading anything.",
        full: true,
      },
    ],
    submitLabel: "Preview search result",
  },
  hreflang: {
    fields: [],
    contentLabel: "Language and URL pairs (language-code URL)",
    contentPlaceholder:
      "en https://utils.sbs/\nes https://utils.sbs/es/\nfr https://utils.sbs/fr/",
    contentRows: 6,
    submitLabel: "Generate hreflang tags",
  },
  canonical: {
    fields: [
      {
        key: "url",
        label: "Canonical URL",
        type: "url",
        defaultValue: "https://utils.sbs/page",
        full: true,
      },
    ],
    submitLabel: "Generate canonical tag",
  },
  utm: {
    fields: [
      {
        key: "url",
        label: "Destination URL",
        type: "url",
        defaultValue: "https://utils.sbs/landing",
        full: true,
      },
      {
        key: "source",
        label: "Source",
        type: "text",
        defaultValue: "newsletter",
      },
      { key: "medium", label: "Medium", type: "text", defaultValue: "email" },
      {
        key: "campaign",
        label: "Campaign",
        type: "text",
        defaultValue: "spring-launch",
      },
      { key: "term", label: "Term (optional)", type: "text" },
      { key: "content", label: "Content (optional)", type: "text" },
    ],
    submitLabel: "Build UTM URL",
  },
  "faq-schema": {
    fields: [],
    contentLabel: "Questions and answers",
    contentPlaceholder:
      "What is utils?\nA browser-based toolbox with 500+ utilities.\n\nIs it free?\nYes, every tool is free to use.",
    contentRows: 10,
    submitLabel: "Generate FAQ schema",
  },
  signature: {
    fields: [
      { key: "name", label: "Name", type: "text", defaultValue: "Alex Morgan" },
      {
        key: "role",
        label: "Role",
        type: "text",
        defaultValue: "Product Designer",
      },
      {
        key: "company",
        label: "Company",
        type: "text",
        defaultValue: "Studio North",
      },
      {
        key: "email",
        label: "Email",
        type: "text",
        defaultValue: "alex@example.com",
      },
      { key: "phone", label: "Phone", type: "text" },
      {
        key: "site",
        label: "Website",
        type: "url",
        defaultValue: "https://utils.sbs",
      },
    ],
    submitLabel: "Generate signature",
    preview: "html",
  },
  invoice: {
    fields: [
      {
        key: "from",
        label: "From",
        type: "text",
        defaultValue: "Studio North",
      },
      { key: "to", label: "Bill to", type: "text", defaultValue: "Acme Inc." },
      {
        key: "number",
        label: "Invoice number",
        type: "text",
        defaultValue: "INV-001",
      },
      {
        key: "currency",
        label: "Currency",
        type: "select",
        defaultValue: "USD",
        options: [
          { value: "USD", label: "USD" },
          { value: "EUR", label: "EUR" },
          { value: "GBP", label: "GBP" },
          { value: "INR", label: "INR" },
        ],
      },
      {
        key: "tax",
        label: "Tax %",
        type: "number",
        defaultValue: 0,
        min: 0,
        max: 100,
      },
      {
        key: "discount",
        label: "Discount %",
        type: "number",
        defaultValue: 0,
        min: 0,
        max: 100,
      },
    ],
    contentLabel: "Notes and payment terms",
    contentPlaceholder: "Payment due within 14 days.",
    contentRows: 3,
    submitLabel: "Generate invoice",
    preview: "html",
  },
  "business-quote": {
    fields: [
      {
        key: "from",
        label: "From",
        type: "text",
        defaultValue: "Studio North",
      },
      {
        key: "to",
        label: "Prepared for",
        type: "text",
        defaultValue: "Acme Inc.",
      },
      {
        key: "number",
        label: "Quote number",
        type: "text",
        defaultValue: "QT-001",
      },
      {
        key: "amount",
        label: "Amount",
        type: "number",
        defaultValue: 2400,
        min: 0,
      },
      {
        key: "tax",
        label: "Tax %",
        type: "number",
        defaultValue: 0,
        min: 0,
        max: 100,
      },
      {
        key: "valid",
        label: "Valid for",
        type: "text",
        defaultValue: "30 days",
      },
    ],
    contentLabel: "Scope and notes",
    contentPlaceholder:
      "Design sprint, two rounds of revisions and final handoff.",
    contentRows: 4,
    submitLabel: "Generate quote",
    preview: "html",
  },
  receipt: {
    fields: [
      {
        key: "from",
        label: "From",
        type: "text",
        defaultValue: "Studio North",
      },
      {
        key: "to",
        label: "Received from",
        type: "text",
        defaultValue: "Acme Inc.",
      },
      {
        key: "number",
        label: "Receipt number",
        type: "text",
        defaultValue: "RCT-001",
      },
      {
        key: "amount",
        label: "Amount paid",
        type: "number",
        defaultValue: 1200,
        min: 0,
      },
      {
        key: "tax",
        label: "Tax included %",
        type: "number",
        defaultValue: 0,
        min: 0,
        max: 100,
      },
      {
        key: "method",
        label: "Payment method",
        type: "select",
        defaultValue: "Card",
        options: [
          { value: "Card", label: "Card" },
          { value: "Cash", label: "Cash" },
          { value: "Bank transfer", label: "Bank transfer" },
          { value: "PayPal", label: "PayPal" },
          { value: "Other", label: "Other" },
        ],
      },
    ],
    contentLabel: "Notes",
    contentPlaceholder: "Paid in full. Thank you for your business.",
    contentRows: 3,
    submitLabel: "Generate receipt",
    preview: "html",
  },
  "purchase-order": {
    fields: [
      {
        key: "company",
        label: "Buyer",
        type: "text",
        defaultValue: "Studio North",
      },
      {
        key: "supplier",
        label: "Supplier",
        type: "text",
        defaultValue: "Paper Supply Co.",
      },
      {
        key: "number",
        label: "PO number",
        type: "text",
        defaultValue: "PO-001",
      },
      {
        key: "amount",
        label: "Order total",
        type: "number",
        defaultValue: 850,
        min: 0,
      },
      {
        key: "tax",
        label: "Tax %",
        type: "number",
        defaultValue: 0,
        min: 0,
        max: 100,
      },
      {
        key: "delivery",
        label: "Deliver to",
        type: "text",
        defaultValue: "12 Market Street, Bristol",
        full: true,
      },
    ],
    contentLabel: "Items and notes",
    contentPlaceholder:
      "500 × recycled A4 notebooks, delivered within 10 days.",
    contentRows: 4,
    submitLabel: "Generate purchase order",
    preview: "html",
  },
  "payment-reminder": {
    fields: [
      {
        key: "from",
        label: "Your name or company",
        type: "text",
        defaultValue: "Studio North",
      },
      {
        key: "client",
        label: "Client",
        type: "text",
        defaultValue: "Acme Inc.",
      },
      {
        key: "invoice",
        label: "Invoice number",
        type: "text",
        defaultValue: "INV-001",
      },
      {
        key: "amount",
        label: "Amount due",
        type: "number",
        defaultValue: 1200,
        min: 0,
      },
      {
        key: "due",
        label: "Original due date",
        type: "text",
        defaultValue: "14 November 2026",
      },
      {
        key: "tone",
        label: "Tone",
        type: "select",
        defaultValue: "friendly",
        options: [
          { value: "friendly", label: "Friendly" },
          { value: "professional", label: "Professional" },
          { value: "firm", label: "Firm" },
        ],
      },
    ],
    contentLabel: "Optional note",
    contentPlaceholder: "Let me know if you need the invoice resent.",
    contentRows: 3,
    submitLabel: "Write reminder",
  },
  proposal: {
    fields: [
      {
        key: "company",
        label: "Your company",
        type: "text",
        defaultValue: "Studio North",
      },
      {
        key: "client",
        label: "Client",
        type: "text",
        defaultValue: "Acme Inc.",
      },
      {
        key: "project",
        label: "Project",
        type: "text",
        defaultValue: "Website redesign",
      },
      {
        key: "budget",
        label: "Budget",
        type: "text",
        defaultValue: "$8,000",
      },
      {
        key: "timeline",
        label: "Timeline",
        type: "text",
        defaultValue: "6 weeks",
      },
    ],
    contentLabel: "Scope and deliverables",
    contentPlaceholder:
      "Discovery, wireframes, visual design and a developer-ready handoff.",
    contentRows: 5,
    submitLabel: "Generate proposal",
  },
  "text-redact": {
    fields: [
      {
        key: "replacement",
        label: "Replace with",
        type: "select",
        defaultValue: "██████",
        options: [
          { value: "██████", label: "Block bar" },
          { value: "[REDACTED]", label: "[REDACTED]" },
          { value: "***", label: "Asterisks" },
          { value: "XXX", label: "XXX" },
        ],
      },
      {
        key: "emails",
        label: "Email addresses",
        type: "checkbox",
        defaultValue: true,
      },
      {
        key: "phones",
        label: "Phone numbers",
        type: "checkbox",
        defaultValue: true,
      },
      {
        key: "cards",
        label: "Card-like numbers",
        type: "checkbox",
        defaultValue: true,
      },
      {
        key: "urls",
        label: "URLs",
        type: "checkbox",
        defaultValue: false,
      },
      {
        key: "custom",
        label: "Custom words or phrases (comma separated)",
        type: "text",
        placeholder: "Project Falcon, Jordan Lee",
        full: true,
      },
    ],
    contentLabel: "Text to redact",
    contentPlaceholder:
      "Contact alex@example.com or call +44 7700 900123 before sharing this document.",
    contentRows: 10,
    submitLabel: "Redact text",
  },
  "cover-letter": {
    fields: [
      {
        key: "name",
        label: "Your name",
        type: "text",
        defaultValue: "Alex Morgan",
      },
      {
        key: "role",
        label: "Role",
        type: "text",
        defaultValue: "Product Designer",
      },
      {
        key: "company",
        label: "Company",
        type: "text",
        defaultValue: "Acme Inc.",
      },
      {
        key: "skills",
        label: "Key strengths",
        type: "text",
        defaultValue: "design systems, research and clear communication",
        full: true,
      },
    ],
    submitLabel: "Generate cover letter",
  },
  resume: {
    fields: [
      { key: "name", label: "Name", type: "text", defaultValue: "Alex Morgan" },
      {
        key: "role",
        label: "Role",
        type: "text",
        defaultValue: "Product Designer",
      },
      {
        key: "email",
        label: "Email",
        type: "text",
        defaultValue: "alex@example.com",
      },
      {
        key: "skills",
        label: "Skills (comma separated)",
        type: "text",
        defaultValue: "Design systems, Prototyping, Research, Figma",
        full: true,
      },
      {
        key: "summary",
        label: "Summary",
        type: "textarea",
        defaultValue:
          "Product designer with 6 years of experience shipping useful, accessible products.",
        full: true,
      },
    ],
    submitLabel: "Build resume",
  },
  clamp: {
    fields: [
      { key: "min", label: "Minimum size", type: "text", defaultValue: "16px" },
      { key: "max", label: "Maximum size", type: "text", defaultValue: "48px" },
      {
        key: "minVw",
        label: "At viewport",
        type: "text",
        defaultValue: "320px",
      },
      {
        key: "maxVw",
        label: "Until viewport",
        type: "text",
        defaultValue: "1200px",
      },
    ],
    submitLabel: "Generate clamp()",
  },
  "px-rem": {
    fields: [
      {
        key: "root",
        label: "Root font size",
        type: "number",
        defaultValue: 16,
        suffix: "px",
      },
    ],
    contentLabel: "Pixel values",
    contentPlaceholder: "16\n24\n32",
    contentRows: 5,
    submitLabel: "Convert to rem",
  },
  "rem-px": {
    fields: [
      {
        key: "root",
        label: "Root font size",
        type: "number",
        defaultValue: 16,
        suffix: "px",
      },
    ],
    contentLabel: "REM values",
    contentPlaceholder: "1\n1.5\n2",
    contentRows: 5,
    submitLabel: "Convert to px",
  },
  viewport: {
    fields: [
      {
        key: "content",
        label: "Viewport content",
        type: "text",
        defaultValue: "width=device-width, initial-scale=1",
        full: true,
      },
    ],
    submitLabel: "Generate meta tag",
  },
  flexbox: {
    fields: [
      {
        key: "direction",
        label: "Direction",
        type: "select",
        defaultValue: "row",
        options: [
          { value: "row", label: "Row" },
          { value: "row-reverse", label: "Row reverse" },
          { value: "column", label: "Column" },
          { value: "column-reverse", label: "Column reverse" },
        ],
      },
      {
        key: "justify",
        label: "Justify content",
        type: "select",
        defaultValue: "flex-start",
        options: [
          { value: "flex-start", label: "Start" },
          { value: "center", label: "Center" },
          { value: "flex-end", label: "End" },
          { value: "space-between", label: "Space between" },
          { value: "space-around", label: "Space around" },
          { value: "space-evenly", label: "Space evenly" },
        ],
      },
      {
        key: "align",
        label: "Align items",
        type: "select",
        defaultValue: "center",
        options: [
          { value: "stretch", label: "Stretch" },
          { value: "flex-start", label: "Start" },
          { value: "center", label: "Center" },
          { value: "flex-end", label: "End" },
          { value: "baseline", label: "Baseline" },
        ],
      },
      {
        key: "wrap",
        label: "Wrap",
        type: "select",
        defaultValue: "nowrap",
        options: [
          { value: "nowrap", label: "No wrap" },
          { value: "wrap", label: "Wrap" },
          { value: "wrap-reverse", label: "Wrap reverse" },
        ],
      },
      { key: "gap", label: "Gap", type: "text", defaultValue: "16px" },
    ],
    submitLabel: "Generate flex CSS",
  },
  grid: {
    fields: [
      {
        key: "columns",
        label: "Columns",
        type: "text",
        defaultValue: "repeat(3, 1fr)",
      },
      { key: "rows", label: "Rows", type: "text", defaultValue: "auto" },
      { key: "gap", label: "Gap", type: "text", defaultValue: "16px" },
    ],
    submitLabel: "Generate grid CSS",
  },
  "button-css": {
    fields: [
      {
        key: "bg",
        label: "Background",
        type: "color",
        defaultValue: "#12130f",
      },
      {
        key: "color",
        label: "Text colour",
        type: "color",
        defaultValue: "#ffffff",
      },
      {
        key: "radius",
        label: "Border radius",
        type: "text",
        defaultValue: "999px",
      },
    ],
    submitLabel: "Generate button CSS",
  },
  pattern: {
    fields: [
      {
        key: "type",
        label: "Pattern",
        type: "select",
        defaultValue: "dots",
        options: [
          { value: "dots", label: "Dots" },
          { value: "grid", label: "Grid" },
          { value: "stripes", label: "Stripes" },
        ],
      },
      { key: "size", label: "Size", type: "text", defaultValue: "20px" },
      { key: "color", label: "Colour", type: "color", defaultValue: "#12130f" },
    ],
    submitLabel: "Generate background CSS",
  },
  breakpoints: {
    fields: [
      { key: "sm", label: "SM", type: "text", defaultValue: "640px" },
      { key: "md", label: "MD", type: "text", defaultValue: "768px" },
      { key: "lg", label: "LG", type: "text", defaultValue: "1024px" },
      { key: "xl", label: "XL", type: "text", defaultValue: "1280px" },
      { key: "xxl", label: "2XL", type: "text", defaultValue: "1536px" },
    ],
    submitLabel: "Generate breakpoints",
  },
  filter: {
    fields: [
      {
        key: "blur",
        label: "Blur",
        type: "range",
        defaultValue: 0,
        min: 0,
        max: 20,
        step: 0.5,
      },
      {
        key: "brightness",
        label: "Brightness",
        type: "range",
        defaultValue: 1,
        min: 0,
        max: 2,
        step: 0.05,
      },
      {
        key: "contrast",
        label: "Contrast",
        type: "range",
        defaultValue: 1,
        min: 0,
        max: 2,
        step: 0.05,
      },
      {
        key: "saturate",
        label: "Saturation",
        type: "range",
        defaultValue: 1,
        min: 0,
        max: 2,
        step: 0.05,
      },
      {
        key: "grayscale",
        label: "Grayscale",
        type: "range",
        defaultValue: 0,
        min: 0,
        max: 1,
        step: 0.05,
      },
      {
        key: "sepia",
        label: "Sepia",
        type: "range",
        defaultValue: 0,
        min: 0,
        max: 1,
        step: 0.05,
      },
      {
        key: "hue",
        label: "Hue rotate",
        type: "range",
        defaultValue: 0,
        min: 0,
        max: 360,
        step: 1,
      },
      {
        key: "invert",
        label: "Invert",
        type: "range",
        defaultValue: 0,
        min: 0,
        max: 1,
        step: 0.05,
      },
    ],
    submitLabel: "Generate filter CSS",
  },
  "viewport-convert": {
    fields: [
      {
        key: "viewport",
        label: "Viewport width",
        type: "number",
        defaultValue: 1440,
        suffix: "px",
      },
    ],
    contentLabel: "Pixel value",
    contentPlaceholder: "24",
    contentRows: 3,
    submitLabel: "Convert to vw",
  },
  "svg-optimize": {
    fields: [
      {
        key: "precision",
        label: "Coordinate precision",
        type: "select",
        defaultValue: "2",
        options: [
          { value: "0", label: "Whole numbers" },
          { value: "1", label: "1 decimal" },
          { value: "2", label: "2 decimals" },
          { value: "3", label: "3 decimals" },
        ],
      },
      {
        key: "removeComments",
        label: "Remove comments",
        type: "checkbox",
        defaultValue: true,
      },
      {
        key: "removeMetadata",
        label: "Remove metadata",
        type: "checkbox",
        defaultValue: true,
      },
      {
        key: "removeEmptyGroups",
        label: "Remove empty groups",
        type: "checkbox",
        defaultValue: true,
      },
    ],
    contentLabel: "SVG markup",
    contentPlaceholder: '<svg xmlns="http://www.w3.org/2000/svg" …>',
    contentRows: 12,
    submitLabel: "Optimize SVG",
  },
};

export function fieldsForForm(op: string): FormSchema | null {
  return formSchemas[op] ?? null;
}

export function fieldsForOptions(op: string): Field[] {
  return optionFields[op] ?? [];
}

export function defaultValues(
  fields: Field[],
): Record<string, string | number | boolean> {
  return Object.fromEntries(
    fields.map((field) => [
      field.key,
      field.defaultValue ?? (field.type === "checkbox" ? false : ""),
    ]),
  );
}
