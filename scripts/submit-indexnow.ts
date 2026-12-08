import { readFile } from "node:fs/promises";
import path from "node:path";

const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
const INDEXNOW_HOST = "utils.sbs";
const INDEXNOW_KEY =
  process.env.INDEXNOW_KEY || "9e3a7c1d5b8f42e0a6d4c2f81b3e5a92";
const INDEXNOW_KEY_LOCATION = `https://${INDEXNOW_HOST}/${INDEXNOW_KEY}.txt`;
const DEFAULT_SITEMAP = `https://${INDEXNOW_HOST}/sitemap.xml`;
const MAX_URLS_PER_BATCH = 10_000;

function parseArgs(argv: string[]) {
  let dryRun = false;
  let local = false;
  let sitemapUrl = DEFAULT_SITEMAP;
  const urls: string[] = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--local") {
      local = true;
    } else if (arg === "--url" && argv[i + 1]) {
      urls.push(argv[i + 1]);
      i += 1;
    } else if (arg === "--sitemap" && argv[i + 1]) {
      sitemapUrl = argv[i + 1];
      i += 1;
    }
  }

  return { dryRun, local, sitemapUrl, urls };
}

function decodeXmlEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function extractLocs(xml: string): string[] {
  const locs: string[] = [];
  const regex = /<loc>\s*([\s\S]*?)\s*<\/loc>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(xml)) !== null) {
    const value = decodeXmlEntities(match[1].trim());
    if (value) locs.push(value);
  }
  return locs;
}

async function readSitemapXml(
  sitemapUrl: string,
  local: boolean,
): Promise<string> {
  if (!local) {
    const response = await fetch(sitemapUrl);
    if (!response.ok) {
      throw new Error(
        `Failed to fetch sitemap ${sitemapUrl}: HTTP ${response.status}`,
      );
    }
    return response.text();
  }

  const parsed = new URL(sitemapUrl);
  const relPath = parsed.pathname.replace(/^\/+/, "") || "sitemap.xml";
  const filePath = path.resolve(process.cwd(), "out", relPath);
  return readFile(filePath, "utf8");
}

async function collectSitemapUrls(
  sitemapUrl: string,
  local: boolean,
  visited = new Set<string>(),
): Promise<string[]> {
  if (visited.has(sitemapUrl)) return [];
  visited.add(sitemapUrl);

  const xml = await readSitemapXml(sitemapUrl, local);
  const locs = extractLocs(xml);

  if (/<sitemapindex\b/i.test(xml)) {
    const nested: string[] = [];
    for (const childUrl of locs) {
      nested.push(...(await collectSitemapUrls(childUrl, local, visited)));
    }
    return nested;
  }

  return locs;
}

function normalizeHostUrls(urls: string[]): string[] {
  const seen = new Set<string>();
  const valid: string[] = [];

  for (const raw of urls) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "https:" || parsed.hostname !== INDEXNOW_HOST) {
        continue;
      }
      const canonical = parsed.toString();
      if (!seen.has(canonical)) {
        seen.add(canonical);
        valid.push(canonical);
      }
    } catch {
      // Skip malformed URLs.
    }
  }

  return valid;
}

async function main() {
  const { dryRun, local, sitemapUrl, urls } = parseArgs(process.argv.slice(2));
  const rawTargets =
    urls.length > 0 ? urls : await collectSitemapUrls(sitemapUrl, local);
  const targets = normalizeHostUrls(rawTargets);

  if (targets.length === 0) {
    console.log("No matching URLs found to submit.");
    return;
  }

  console.log(
    `[IndexNow] ${dryRun ? "Dry run" : "Submitting"} ${targets.length} URL(s) for ${INDEXNOW_HOST}${local ? " (local out/)" : ""}`,
  );
  console.log(`[IndexNow] Endpoint: ${INDEXNOW_ENDPOINT}`);
  console.log(`[IndexNow] Key file: ${INDEXNOW_KEY_LOCATION}`);
  console.log(`[IndexNow] Key: ${INDEXNOW_KEY}`);

  for (let i = 0; i < targets.length; i += MAX_URLS_PER_BATCH) {
    const chunk = targets.slice(i, i + MAX_URLS_PER_BATCH);
    const batchIndex = Math.floor(i / MAX_URLS_PER_BATCH);

    if (dryRun) {
      console.log(
        `  Batch ${batchIndex + 1}: ${chunk.length} URL(s) -> HTTP 200 (dry-run)`,
      );
      continue;
    }

    const response = await fetch(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({
        host: INDEXNOW_HOST,
        key: INDEXNOW_KEY,
        keyLocation: INDEXNOW_KEY_LOCATION,
        urlList: chunk,
      }),
    });

    const body = await response.text().catch(() => "");
    const ok = response.status === 200 || response.status === 202;
    console.log(
      `  Batch ${batchIndex + 1}: ${chunk.length} URL(s) -> HTTP ${response.status}${body ? ` (${body})` : ""}`,
    );

    if (!ok) {
      throw new Error(
        `IndexNow batch ${batchIndex + 1} failed with HTTP ${response.status}: ${body}`,
      );
    }
  }

  console.log(`Done. Total processed: ${targets.length}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
