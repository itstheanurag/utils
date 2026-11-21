import type { Language } from "./code-image";

const json =
  '{"name":"utils","active":true,"items":[{"id":1,"label":"Editor"},{"id":2,"label":"Preview"}]}';
export function codeToolSample(op: string): string {
  if (op === "yaml-to-json")
    return "name: utils\nactive: true\nitems:\n  - id: 1\n    label: Editor";
  if (op === "curl-to-fetch")
    return 'curl "https://example.com/api/items" -X GET -H "Accept: application/json"';
  if (op === "cron") return "0 9 * * 1-5";
  if (op === "jwt-decode")
    return "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFsaWNlIiwiYWRtaW4iOnRydWUsImlhdCI6MTcwMDAwMDAwMH0.signature";
  if (op === "url-parse" || op === "url-encode")
    return "https://example.com/search?q=code%20tools&page=2#results";
  if (op === "url-decode")
    return "https%3A%2F%2Fexample.com%2Fsearch%3Fq%3Dcode%20tools";
  if (op === "query-to-json") return "name=utils&active=true&page=2";
  if (op.startsWith("json"))
    return op === "json-format"
      ? json
      : JSON.stringify(JSON.parse(json), null, 2);
  if (op.includes("sql"))
    return "select users.id, users.name, count(orders.id) as orders from users left join orders on users.id = orders.user_id where users.active = true group by users.id, users.name order by orders desc;";
  if (op.includes("xml"))
    return '<catalog><item id="1"><name>Editor</name></item><item id="2"><name>Preview</name></item></catalog>';
  if (op.includes("html"))
    return op.endsWith("decode")
      ? "&lt;h1&gt;Hello &amp; welcome&lt;/h1&gt;"
      : '<section class="card">\n  <h1>Hello, world</h1>\n  <p>Small tools, carefully made.</p>\n</section>';
  if (op.includes("css"))
    return ".card {\n  display: flex;\n  gap: 16px;\n  padding: 24px;\n  border-radius: 12px;\n}";
  if (op.includes("js"))
    return '// Greet the reader\nfunction greet(name) {\n  const message = `Hello, ${name}!`;\n  return message;\n}\nconsole.log(greet("world"));';
  if (op === "regex")
    return "Alex met Sam in Berlin. They discussed JavaScript and tools.";
  if (op === "diff")
    return 'const version = 1;\nconst tools = ["editor", "preview"];';
  return "Hello, world!";
}
export function codeToolLanguage(
  op: string,
  result = false,
): Language | undefined {
  if (op === "json-to-ts") return result ? "typescript" : "json";
  if (op === "yaml-to-json") return result ? "json" : undefined;
  if (op === "json-to-yaml") return result ? undefined : "json";
  if (op === "curl-to-fetch") return result ? "javascript" : "bash";
  if (op === "jwt-decode") return result ? "json" : undefined;
  if (op.includes("json")) return "json";
  if (op.includes("sql")) return "sql";
  if (op.includes("js")) return "javascript";
  if (op.includes("css")) return "css";
  if (op.includes("html") || op.includes("xml")) return "html";
}
export function codeToolFilename(op: string, slug: string): string {
  if (op === "json-to-ts") return "types.ts";
  if (op === "curl-to-fetch" || op === "js-minify") return "output.js";
  if (op === "json-to-yaml") return "output.yaml";
  if (op === "json-to-xml" || op === "xml-format") return "output.xml";
  if (op === "json-to-csv") return "output.csv";
  if (op === "json-to-js") return "output.js";
  const language = codeToolLanguage(op, true);
  const ext =
    language === "javascript"
      ? "js"
      : language === "typescript"
        ? "ts"
        : (language ?? "txt");
  return `${slug}.${ext}`;
}
