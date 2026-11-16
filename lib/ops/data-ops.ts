import type { Field } from "./forms";
import { escapeHtml, toNumber } from "../utils";

export type DataOutput = { text: string; meta?: string; filename?: string };

type Options = Record<string, string | number | boolean | undefined>;

export const dataFields: Record<string, Field[]> = {
  "csv-to-json": [
    {
      key: "delimiter",
      label: "Delimiter",
      type: "select",
      defaultValue: "auto",
      options: [
        { value: "auto", label: "Auto-detect" },
        { value: ",", label: "Comma" },
        { value: ";", label: "Semicolon" },
        { value: "\\t", label: "Tab" },
        { value: "|", label: "Pipe" },
      ],
    },
    {
      key: "pretty",
      label: "Pretty-print JSON",
      type: "checkbox",
      defaultValue: true,
    },
  ],
  "json-to-csv": [
    {
      key: "delimiter",
      label: "Delimiter",
      type: "select",
      defaultValue: ",",
      options: [
        { value: ",", label: "Comma" },
        { value: ";", label: "Semicolon" },
        { value: "\\t", label: "Tab" },
        { value: "|", label: "Pipe" },
      ],
    },
  ],
  format: [
    {
      key: "delimiter",
      label: "Output delimiter",
      type: "select",
      defaultValue: ",",
      options: [
        { value: ",", label: "Comma" },
        { value: ";", label: "Semicolon" },
        { value: "\\t", label: "Tab" },
        { value: "|", label: "Pipe" },
      ],
    },
  ],
  delimiter: [
    {
      key: "to",
      label: "New delimiter",
      type: "select",
      defaultValue: ";",
      options: [
        { value: ",", label: "Comma" },
        { value: ";", label: "Semicolon" },
        { value: "\\t", label: "Tab" },
        { value: "|", label: "Pipe" },
      ],
    },
  ],
  dedupe: [
    {
      key: "column",
      label: "Compare by",
      type: "text",
      placeholder: "All columns, or a column name",
    },
  ],
  sort: [
    {
      key: "column",
      label: "Sort column",
      type: "text",
      placeholder: "Column name",
      required: true,
    } as Field,
    {
      key: "order",
      label: "Order",
      type: "select",
      defaultValue: "asc",
      options: [
        { value: "asc", label: "Ascending" },
        { value: "desc", label: "Descending" },
      ],
    },
    {
      key: "numeric",
      label: "Numeric sort",
      type: "checkbox",
      defaultValue: true,
    },
  ],
  filter: [
    {
      key: "column",
      label: "Column",
      type: "text",
      placeholder: "Column name",
    },
    {
      key: "value",
      label: "Contains value",
      type: "text",
      placeholder: "Text to match",
    },
  ],
  transpose: [],
  count: [],
  stats: [],
  "to-markdown": [],
  "to-sql": [
    {
      key: "table",
      label: "Table name",
      type: "text",
      defaultValue: "my_table",
    },
  ],
  "to-tsv": [],
  "from-tsv": [],
  columns: [
    {
      key: "columns",
      label: "Columns to keep",
      type: "text",
      placeholder: "name, email, city",
      full: true,
    },
  ],
  "add-column": [
    {
      key: "name",
      label: "New column name",
      type: "text",
      defaultValue: "new_column",
    },
    {
      key: "value",
      label: "Value",
      type: "text",
      placeholder: "Constant value (or leave blank for row numbers)",
    },
  ],
  "remove-empty": [],
  "to-html": [],
  "to-xml": [],
  "to-yaml": [],
  "json-to-markdown": [],
  "json-to-sql": [
    {
      key: "table",
      label: "Table name",
      type: "text",
      defaultValue: "my_table",
    },
  ],
  "csv-to-jsonl": [
    {
      key: "delimiter",
      label: "Delimiter",
      type: "select",
      defaultValue: "auto",
      options: [
        { value: "auto", label: "Auto-detect" },
        { value: ",", label: "Comma" },
        { value: ";", label: "Semicolon" },
        { value: "\\t", label: "Tab" },
        { value: "|", label: "Pipe" },
      ],
    },
  ],
  "jsonl-to-csv": [
    {
      key: "delimiter",
      label: "Output delimiter",
      type: "select",
      defaultValue: ",",
      options: [
        { value: ",", label: "Comma" },
        { value: ";", label: "Semicolon" },
        { value: "\\t", label: "Tab" },
        { value: "|", label: "Pipe" },
      ],
    },
  ],
  pivot: [
    {
      key: "group",
      label: "Group by column",
      type: "text",
      placeholder: "department",
      full: true,
    },
    {
      key: "value",
      label: "Value column",
      type: "text",
      placeholder: "amount",
      help: "Not needed for a row count",
    },
    {
      key: "aggregate",
      label: "Aggregate",
      type: "select",
      defaultValue: "sum",
      options: [
        { value: "sum", label: "Sum" },
        { value: "count", label: "Count rows" },
        { value: "average", label: "Average" },
        { value: "min", label: "Minimum" },
        { value: "max", label: "Maximum" },
      ],
    },
  ],
  "split-column": [
    {
      key: "column",
      label: "Column to split",
      type: "text",
      placeholder: "full_name",
    },
    {
      key: "separator",
      label: "Separator",
      type: "text",
      defaultValue: " ",
      help: "Use \\t for a tab",
    },
    {
      key: "keep",
      label: "Keep the original column",
      type: "checkbox",
      defaultValue: false,
    },
  ],
  "search-replace": [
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
      placeholder: "Leave blank to delete matches",
      full: true,
    },
    {
      key: "column",
      label: "Limit to column",
      type: "text",
      placeholder: "All columns",
    },
    {
      key: "matchCase",
      label: "Match case",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "includeHeader",
      label: "Include the header row",
      type: "checkbox",
      defaultValue: false,
    },
  ],
  "rename-columns": [
    {
      key: "mapping",
      label: "Rename map",
      type: "textarea",
      placeholder: "old_name=new_name\ncity=town",
      help: "One old=new pair per line, or separate pairs with semicolons.",
      full: true,
    },
  ],
  trim: [
    {
      key: "mode",
      label: "Clean-up mode",
      type: "select",
      defaultValue: "trim",
      options: [
        { value: "trim", label: "Trim leading and trailing spaces" },
        { value: "collapse", label: "Trim and collapse inner spaces" },
      ],
    },
    {
      key: "removeEmptyColumns",
      label: "Remove empty columns",
      type: "checkbox",
      defaultValue: false,
    },
  ],
  "csv-head-tail": [
    {
      key: "count",
      label: "Rows to keep",
      type: "number",
      defaultValue: 10,
      min: 1,
    },
    {
      key: "position",
      label: "Take from",
      type: "select",
      defaultValue: "first",
      options: [
        { value: "first", label: "Start of the file" },
        { value: "last", label: "End of the file" },
      ],
    },
  ],
  chart: [
    {
      key: "type",
      label: "Chart type",
      type: "select",
      defaultValue: "bar",
      options: [
        { value: "bar", label: "Bar" },
        { value: "line", label: "Line" },
        { value: "area", label: "Area" },
        { value: "pie", label: "Pie" },
        { value: "scatter", label: "Scatter" },
        { value: "histogram", label: "Histogram" },
      ],
    },
    {
      key: "title",
      label: "Chart title",
      type: "text",
      placeholder: "Revenue by month",
    },
    {
      key: "x",
      label: "X axis / category column",
      type: "text",
      placeholder: "month",
    },
    {
      key: "y",
      label: "Y axis / value column",
      type: "text",
      placeholder: "revenue",
    },
    {
      key: "aggregate",
      label: "Aggregate",
      type: "select",
      defaultValue: "sum",
      options: [
        { value: "sum", label: "Sum" },
        { value: "avg", label: "Average" },
        { value: "count", label: "Count rows" },
      ],
    },
  ],
};

function detectDelimiter(text: string): string {
  const firstLine = text.split(/\r?\n/)[0] ?? "";
  const candidates = [",", ";", "\t", "|"];
  return (
    candidates.sort(
      (a, b) => firstLine.split(b).length - firstLine.split(a).length,
    )[0] ?? ","
  );
}

function delimiterFrom(value: unknown): string {
  const raw = String(value ?? ",");
  return raw === "\\t" ? "\t" : raw;
}

export function parseCsv(text: string, delimiter?: string): string[][] {
  const separator =
    delimiter && delimiter !== "auto"
      ? delimiterFrom(delimiter)
      : detectDelimiter(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === separator) {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      row.push(cell.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      cell = "";
    } else cell += char;
  }
  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter(
    (line, index) =>
      line.length > 1 || (index === 0 ? line[0] !== "" : line.some(Boolean)),
  );
}

export function toCsv(
  rows: Array<Array<string | number | boolean | null | undefined>>,
  delimiter = ",",
): string {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const value = cell === null || cell === undefined ? "" : String(cell);
          return /[",\n\r]|delimiter/.test(value) || value.includes(delimiter)
            ? `"${value.replace(/"/g, '""')}"`
            : value;
        })
        .join(delimiter),
    )
    .join("\n");
}

function rowsToObjects(rows: string[][]): Array<Record<string, string>> {
  if (!rows.length) return [];
  const headers = rows[0].map(
    (header, index) => header.trim() || `column_${index + 1}`,
  );
  return rows
    .slice(1)
    .map((row) =>
      Object.fromEntries(
        headers.map((header, index) => [header, row[index] ?? ""]),
      ),
    );
}

function objectsToRows(records: Array<Record<string, unknown>>): string[][] {
  const headers = [
    ...new Set(records.flatMap((record) => Object.keys(record))),
  ];
  return [
    headers,
    ...records.map((record) =>
      headers.map((header) => {
        const value = record[header];
        if (value === null || value === undefined) return "";
        if (typeof value === "object") return JSON.stringify(value);
        return String(value);
      }),
    ),
  ];
}

function sqlValue(value: string): string {
  if (value === "") return "NULL";
  if (/^-?\d+(\.\d+)?$/.test(value)) return value;
  return `'${value.replace(/'/g, "''")}'`;
}

function buildSql(
  records: Array<Record<string, unknown>>,
  table: string,
): string {
  if (!records.length) return "-- No rows";
  const headers = [
    ...new Set(records.flatMap((record) => Object.keys(record))),
  ];
  return records
    .map(
      (record) =>
        `INSERT INTO ${table} (${headers.map((header) => `"${header}"`).join(", ")}) VALUES (${headers.map((header) => sqlValue(String(record[header] ?? ""))).join(", ")});`,
    )
    .join("\n");
}

function markdownTable(records: Array<Record<string, unknown>>): string {
  if (!records.length) return "";
  const headers = Object.keys(records[0]);
  const escape = (value: unknown) =>
    String(value ?? "")
      .replace(/\|/g, "\\|")
      .replace(/\n/g, " ");
  return [
    `| ${headers.join(" | ")} |`,
    `| ${headers.map(() => "---").join(" | ")} |`,
    ...records.map(
      (record) =>
        `| ${headers.map((header) => escape(record[header])).join(" | ")} |`,
    ),
  ].join("\n");
}

export async function processData(
  op: string,
  input: string,
  options: Options = {},
): Promise<DataOutput> {
  if (!input.trim()) throw new Error("Paste some data first.");
  const delimiter = delimiterFrom(options.delimiter ?? ",");

  if (op === "csv-to-json") {
    const rows = parseCsv(input, String(options.delimiter ?? "auto"));
    const records = rowsToObjects(rows);
    return {
      text: JSON.stringify(records, null, options.pretty === false ? 0 : 2),
      filename: "data.json",
      meta: `${records.length} rows`,
    };
  }

  if (op === "csv-to-jsonl") {
    const rows = parseCsv(input, String(options.delimiter ?? "auto"));
    const records = rowsToObjects(rows);
    return {
      text: records.map((record) => JSON.stringify(record)).join("\n"),
      filename: "data.jsonl",
      meta: `${records.length} rows`,
    };
  }

  if (op === "jsonl-to-csv") {
    const records = input
      .split(/\r?\n/)
      .map((line, index) => ({ line: line.trim(), index }))
      .filter(({ line }) => line.length > 0)
      .map(({ line, index }) => {
        let parsed: unknown;
        try {
          parsed = JSON.parse(line);
        } catch {
          throw new Error(`Line ${index + 1} is not valid JSON.`);
        }
        if (
          parsed === null ||
          typeof parsed !== "object" ||
          Array.isArray(parsed)
        )
          throw new Error(`Line ${index + 1} must be a JSON object.`);
        return parsed as Record<string, unknown>;
      });
    if (!records.length) throw new Error("No JSON lines detected.");
    return {
      text: toCsv(objectsToRows(records), delimiter),
      filename: "data.csv",
      meta: `${records.length} rows`,
    };
  }

  if (
    op === "json-to-csv" ||
    op === "json-to-markdown" ||
    op === "json-to-sql"
  ) {
    const parsed = JSON.parse(input);
    const records: Array<Record<string, unknown>> = Array.isArray(parsed)
      ? parsed
      : [parsed];
    if (op === "json-to-csv")
      return {
        text: toCsv(objectsToRows(records), delimiter),
        filename: "data.csv",
        meta: `${records.length} rows`,
      };
    if (op === "json-to-markdown")
      return { text: markdownTable(records), meta: `${records.length} rows` };
    return {
      text: buildSql(records, String(options.table ?? "my_table")),
      filename: "data.sql",
    };
  }

  if (op === "from-tsv")
    return { text: toCsv(parseCsv(input, "\t"), ","), filename: "data.csv" };

  const rows = parseCsv(input, options.delimiterFrom as string | undefined);
  if (!rows.length) throw new Error("No rows detected.");
  const header = rows[0];
  const records = rowsToObjects(rows);

  if (op === "pivot") {
    const group = String(options.group ?? "").trim();
    const value = String(options.value ?? "").trim();
    const aggregate = String(options.aggregate ?? "sum");
    if (!group) throw new Error("Name the column to group by.");
    if (!header.includes(group))
      throw new Error(`Column “${group}” was not found.`);
    if (aggregate !== "count" && !value)
      throw new Error("Name a value column to aggregate.");
    if (value && !header.includes(value))
      throw new Error(`Column “${value}” was not found.`);

    const buckets = new Map<string, string[]>();
    for (const record of records) {
      const key = record[group] ?? "";
      const cells = buckets.get(key) ?? [];
      cells.push(value ? (record[value] ?? "") : "");
      buckets.set(key, cells);
    }

    const label = aggregate === "count" ? "rows" : `${aggregate}(${value})`;
    const out: Array<Array<string | number>> = [[group, label]];
    for (const [key, cells] of buckets) {
      if (aggregate === "count") {
        out.push([key, cells.length]);
        continue;
      }
      const numbers = cells.map(Number).filter(Number.isFinite);
      if (!numbers.length) {
        out.push([key, ""]);
        continue;
      }
      let result: number;
      if (aggregate === "average")
        result = numbers.reduce((a, b) => a + b, 0) / numbers.length;
      else if (aggregate === "min") result = Math.min(...numbers);
      else if (aggregate === "max") result = Math.max(...numbers);
      else result = numbers.reduce((a, b) => a + b, 0);
      out.push([key, Math.round(result * 1e6) / 1e6]);
    }
    return {
      text: toCsv(out, delimiter),
      filename: "pivot.csv",
      meta: `${buckets.size} groups`,
    };
  }

  if (op === "split-column") {
    const column = String(options.column ?? "").trim();
    const rawSeparator = String(options.separator ?? " ");
    const separator = rawSeparator === "\\t" ? "\t" : rawSeparator;
    const keep = options.keep === true;
    if (!column) throw new Error("Name the column to split.");
    const index = header.indexOf(column);
    if (index === -1) throw new Error(`Column “${column}” was not found.`);
    if (!separator) throw new Error("Enter a separator.");

    const dataRows = rows.slice(1);
    const split = dataRows.map((row) => (row[index] ?? "").split(separator));
    const width = Math.max(1, ...split.map((parts) => parts.length));
    const names = Array.from(
      { length: width },
      (_, part) => `${column}_${part + 1}`,
    );
    const insertAt = keep ? index + 1 : index;
    const replaced = keep ? 1 : 0;
    const newHeader = [
      ...header.slice(0, insertAt),
      ...names,
      ...header.slice(insertAt + replaced),
    ];
    const out = [
      newHeader,
      ...dataRows.map((row, rowIndex) => {
        const parts = Array.from(
          { length: width },
          (_, part) => split[rowIndex][part] ?? "",
        );
        return [
          ...row.slice(0, insertAt),
          ...parts,
          ...row.slice(insertAt + replaced),
        ];
      }),
    ];
    return {
      text: toCsv(out, delimiter),
      filename: "split.csv",
      meta: `${names.length} new columns`,
    };
  }

  if (op === "search-replace") {
    const find = String(options.find ?? "");
    if (!find) throw new Error("Enter the text to find.");
    const replacement = String(options.replace ?? "");
    const column = String(options.column ?? "").trim();
    const matchCase = options.matchCase === true;
    const includeHeader = options.includeHeader === true;
    const index = column ? header.indexOf(column) : -1;
    if (column && index === -1)
      throw new Error(`Column “${column}” was not found.`);

    const escaped = find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(escaped, matchCase ? "g" : "gi");
    let matches = 0;
    const out = rows.map((row, rowIndex) =>
      row.map((cell, cellIndex) => {
        if (!includeHeader && rowIndex === 0) return cell;
        if (index >= 0 && cellIndex !== index) return cell;
        return cell.replace(pattern, () => {
          matches += 1;
          return replacement;
        });
      }),
    );
    return {
      text: toCsv(out, delimiter),
      filename: "replaced.csv",
      meta: `${matches} replacement${matches === 1 ? "" : "s"}`,
    };
  }

  if (op === "rename-columns") {
    const raw = String(options.mapping ?? "").trim();
    if (!raw) throw new Error("Enter at least one old=new pair.");
    const pairs = raw
      .split(/\r?\n|;/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line): [string, string] => {
        const equal = line.indexOf("=");
        if (equal === -1)
          throw new Error(`Mapping “${line}” needs an old=new pair.`);
        return [line.slice(0, equal).trim(), line.slice(equal + 1).trim()];
      });
    const missing = pairs
      .map(([old]) => old)
      .filter((old) => !header.includes(old));
    if (missing.length)
      throw new Error(`Unknown column(s): ${missing.join(", ")}`);
    const lookup = new Map(pairs);
    return {
      text: toCsv(
        [header.map((name) => lookup.get(name) ?? name), ...rows.slice(1)],
        delimiter,
      ),
      filename: "renamed.csv",
      meta: `${pairs.length} header${pairs.length === 1 ? "" : "s"} renamed`,
    };
  }

  if (op === "trim") {
    const collapse = String(options.mode ?? "trim") === "collapse";
    const clean = (cell: string) =>
      collapse ? cell.trim().replace(/\s+/g, " ") : cell.trim();
    let out = rows.map((row, rowIndex) =>
      row.map((cell) => (rowIndex === 0 ? cell.trim() : clean(cell))),
    );
    if (options.removeEmptyColumns === true) {
      const width = Math.max(...out.map((row) => row.length));
      const keepIndexes = Array.from(
        { length: width },
        (_, index) => index,
      ).filter((index) =>
        out.some(
          (row, rowIndex) => rowIndex > 0 && (row[index] ?? "").trim() !== "",
        ),
      );
      out = out.map((row) => keepIndexes.map((index) => row[index] ?? ""));
    }
    return {
      text: toCsv(out, delimiter),
      filename: "trimmed.csv",
      meta: `${out.length - 1} rows cleaned`,
    };
  }

  if (op === "csv-head-tail") {
    const count = Math.max(1, Math.floor(toNumber(options.count, 10)));
    const data = rows.slice(1);
    const kept =
      String(options.position ?? "first") === "last"
        ? data.slice(-count)
        : data.slice(0, count);
    return {
      text: toCsv([header, ...kept], delimiter),
      filename: "sample.csv",
      meta: `${kept.length} of ${data.length} rows`,
    };
  }

  if (op === "format")
    return { text: toCsv(rows, delimiter), filename: "formatted.csv" };
  if (op === "delimiter")
    return {
      text: toCsv(rows, delimiterFrom(options.to ?? ";")),
      filename: "converted.csv",
    };
  if (op === "to-tsv") return { text: toCsv(rows, "\t"), filename: "data.tsv" };
  if (op === "count")
    return {
      text: `Rows (including header): ${rows.length}\nData rows: ${Math.max(0, rows.length - 1)}\nColumns: ${header.length}\n\nColumns:\n${header.map((name, index) => `${index + 1}. ${name}`).join("\n")}`,
      meta: `${rows.length - 1} rows`,
    };
  if (op === "transpose") {
    const max = Math.max(...rows.map((row) => row.length));
    const transposed = Array.from({ length: max }, (_, column) =>
      rows.map((row) => row[column] ?? ""),
    );
    return {
      text: toCsv(transposed, delimiter),
      filename: "transposed.csv",
      meta: `${transposed.length} rows`,
    };
  }
  if (op === "dedupe") {
    const column = String(options.column ?? "").trim();
    const index = column ? header.indexOf(column) : -1;
    if (column && index === -1)
      throw new Error(`Column “${column}” was not found.`);
    const seen = new Set<string>();
    const kept = rows.filter((row, rowIndex) => {
      if (rowIndex === 0) return true;
      const key = index >= 0 ? row[index] : row.join("\u0001");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    return {
      text: toCsv(kept, delimiter),
      filename: "deduped.csv",
      meta: `${rows.length - kept.length} removed`,
    };
  }
  if (op === "sort") {
    const column = String(options.column ?? "").trim() || header[0];
    const index = header.indexOf(column);
    if (index === -1) throw new Error(`Column “${column}” was not found.`);
    const direction = String(options.order ?? "asc") === "desc" ? -1 : 1;
    const sorted = [
      header,
      ...records
        .sort((a, b) => {
          const left = a[column] ?? "";
          const right = b[column] ?? "";
          if (
            options.numeric !== false &&
            !Number.isNaN(Number(left)) &&
            !Number.isNaN(Number(right))
          )
            return (Number(left) - Number(right)) * direction;
          return (
            left.localeCompare(right, undefined, { numeric: true }) * direction
          );
        })
        .map((record) => header.map((name) => record[name] ?? "")),
    ];
    return { text: toCsv(sorted, delimiter), filename: "sorted.csv" };
  }
  if (op === "filter") {
    const column = String(options.column ?? "").trim() || header[0];
    const value = String(options.value ?? "").toLowerCase();
    const kept = [
      header,
      ...records
        .filter((record) =>
          String(record[column] ?? "")
            .toLowerCase()
            .includes(value),
        )
        .map((record) => header.map((name) => record[name] ?? "")),
    ];
    return {
      text: toCsv(kept, delimiter),
      filename: "filtered.csv",
      meta: `${kept.length - 1} matching rows`,
    };
  }
  if (op === "columns") {
    const selected = String(options.columns ?? "")
      .split(",")
      .map((name) => name.trim())
      .filter(Boolean);
    if (!selected.length) throw new Error("Name at least one column to keep.");
    const missing = selected.filter((name) => !header.includes(name));
    if (missing.length)
      throw new Error(`Unknown column(s): ${missing.join(", ")}`);
    return {
      text: toCsv(
        rows.map((row) =>
          selected.map((name) => row[header.indexOf(name)] ?? ""),
        ),
        delimiter,
      ),
      filename: "columns.csv",
    };
  }
  if (op === "add-column") {
    const name = String(options.name ?? "new_column");
    const value = String(options.value ?? "");
    return {
      text: toCsv(
        rows.map((row, index) => [
          ...row,
          index === 0 ? name : value || String(index),
        ]),
        delimiter,
      ),
      filename: "updated.csv",
    };
  }
  if (op === "remove-empty") {
    const kept = rows.filter(
      (row, index) => index === 0 || row.some((cell) => cell.trim() !== ""),
    );
    return {
      text: toCsv(kept, delimiter),
      filename: "cleaned.csv",
      meta: `${rows.length - kept.length} rows removed`,
    };
  }
  if (op === "to-markdown") {
    const table = [
      header,
      ...records.map((record) => header.map((name) => record[name] ?? "")),
    ];
    return {
      text: `| ${table[0].join(" | ")} |\n| ${table[0].map(() => "---").join(" | ")} |\n${table
        .slice(1)
        .map(
          (row) =>
            `| ${row.map((cell) => cell.replace(/\|/g, "\\|")).join(" | ")} |`,
        )
        .join("\n")}`,
      filename: "table.md",
    };
  }
  if (op === "to-sql")
    return {
      text: buildSql(records, String(options.table ?? "my_table")),
      filename: "data.sql",
    };
  if (op === "to-html") {
    return {
      text: `<table>\n  <thead>\n    <tr>${header.map((name) => `<th>${escapeHtml(name)}</th>`).join("")}</tr>\n  </thead>\n  <tbody>\n${records.map((record) => `    <tr>${header.map((name) => `<td>${escapeHtml(record[name] ?? "")}</td>`).join("")}</tr>`).join("\n")}\n  </tbody>\n</table>`,
      filename: "table.html",
    };
  }
  if (op === "to-xml") {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rows>\n${records.map((record) => `  <row>\n${header.map((name) => `    <${name.replace(/[^a-zA-Z0-9_]/g, "_")}>${escapeHtml(record[name] ?? "")}</${name.replace(/[^a-zA-Z0-9_]/g, "_")}>`).join("\n")}\n  </row>`).join("\n")}\n</rows>`;
    return { text: xml, filename: "data.xml" };
  }
  if (op === "to-yaml") {
    return {
      text: records
        .map((record) =>
          header
            .map((name) => `${name}: ${JSON.stringify(record[name] ?? "")}`)
            .join("\n"),
        )
        .join("\n-\n")
        .replace(/^/, "-\n"),
      filename: "data.yaml",
    };
  }
  if (op === "stats") {
    const lines = [`Rows: ${records.length}`, `Columns: ${header.length}`, ""];
    for (const name of header) {
      const values = records.map((record) => record[name] ?? "");
      const numeric = values
        .map(Number)
        .filter((value) => Number.isFinite(value));
      if (numeric.length === values.length && values.length) {
        const sum = numeric.reduce((a, b) => a + b, 0);
        lines.push(
          `${name} (numeric)\n  Min: ${Math.min(...numeric)}\n  Max: ${Math.max(...numeric)}\n  Mean: ${(sum / numeric.length).toFixed(2)}\n  Sum: ${sum}`,
        );
      } else {
        const unique = new Set(values).size;
        const empty = values.filter((value) => value === "").length;
        lines.push(
          `${name} (text)\n  Unique: ${unique}\n  Empty: ${empty}\n  Top: ${[...values.reduce((map, value) => map.set(value, (map.get(value) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—"}`,
        );
      }
    }
    return { text: lines.join("\n") };
  }
  if (op === "stats-json") {
    return { text: JSON.stringify(records, null, 2) };
  }

  return { text: toCsv(rows, delimiter) };
}

export function dataRowsForPreview(text: string, limit = 8): string[][] {
  try {
    return parseCsv(text).slice(0, limit);
  } catch {
    return [];
  }
}
