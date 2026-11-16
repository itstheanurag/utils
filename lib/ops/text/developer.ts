import { decodeJwt } from "./security";
import type { TextOperation } from "./types";

function parseCron(expression: string): string {
  const parts = expression.trim().split(/\s+/);
  if (parts.length < 5)
    throw new Error(
      "Cron expressions need 5 fields: minute hour day-of-month month day-of-week.",
    );
  const [minute, hour, day, month, weekday] = parts;
  const describe = (value: string, unit: string) =>
    value === "*"
      ? `every ${unit}`
      : /^\*\/\d+$/.test(value)
        ? `every ${value.split("/")[1]} ${unit}s`
        : value.includes(",")
          ? `${unit}s ${value}`
          : `${unit} ${value}`;
  return [
    `Minute: ${describe(minute, "minute")}`,
    `Hour: ${describe(hour, "hour")}`,
    `Day of month: ${describe(day, "day")}`,
    `Month: ${describe(month, "month")}`,
    `Day of week: ${describe(weekday, "weekday")}`,
    "",
    `Runs at ${hour === "*" ? "every hour" : hour.padStart(2, "0")}:${minute === "*" ? "every minute" : minute.padStart(2, "0")}, on ${day === "*" ? "every day" : `day ${day}`} of ${month === "*" ? "every month" : `month ${month}`}.`,
  ].join("\n");
}

function parseUrl(input: string): string {
  const url = new URL(
    input.trim().match(/^[a-z]+:\/\//i)
      ? input.trim()
      : `https://${input.trim()}`,
  );
  return [
    `Protocol: ${url.protocol}`,
    `Host: ${url.hostname}`,
    `Port: ${url.port || "(default)"}`,
    `Path: ${url.pathname}`,
    `Query: ${url.search || "(none)"}`,
    `Hash: ${url.hash || "(none)"}`,
    "",
    "Parameters:",
    ...[...url.searchParams.entries()].map(
      ([key, value]) => `  ${key} = ${value}`,
    ),
  ].join("\n");
}

function curlToFetch(input: string): string {
  const url = input.match(/https?:\/\/[^\s'"\\]+/)?.[0] ?? "https://utils.sbs";
  const method =
    input.match(/-X\s+([A-Z]+)/)?.[1] ??
    (input.includes("-d ") || input.includes("--data") ? "POST" : "GET");
  const headers: Record<string, string> = {};
  const headerRegex = /-H\s+['"]([^'"]+)['"]/g;
  let match: RegExpExecArray | null;
  while ((match = headerRegex.exec(input))) {
    const [key, ...rest] = match[1].split(":");
    headers[key.trim()] = rest.join(":").trim();
  }
  const body = input.match(/(?:-d|--data(?:-raw)?)\s+['"]([^'"]+)['"]/)?.[1];
  return `const response = await fetch(${JSON.stringify(url)}, {\n  method: ${JSON.stringify(method)},${Object.keys(headers).length ? `\n  headers: ${JSON.stringify(headers, null, 2)},` : ""}${body ? `\n  body: ${JSON.stringify(body)},` : ""}\n});\n\nconst data = await response.json();\nconsole.log(data);`;
}

export const developerOperations = {
  cron: ({ text }) => {
    return parseCron(text);
  },
  "jwt-decode": ({ text }) => {
    return decodeJwt(text);
  },
  "url-parse": ({ text }) => {
    return parseUrl(text);
  },
  "curl-to-fetch": ({ text }) => {
    return curlToFetch(text);
  },
} satisfies Record<string, TextOperation>;
