import { tools, categories } from "../lib/registry.ts";
const counts = Object.fromEntries(
  categories.map((c) => [
    c.slug,
    tools.filter((t) => t.category === c.slug).length,
  ]),
);
console.log(
  `utils: ${tools.length} tools across ${categories.length} categories`,
);
console.table(counts);
