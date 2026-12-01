#!/usr/bin/env node
/**
 * Submit public sitemap URLs to IndexNow (Bing / partners).
 *
 * Usage:
 *   node scripts/submit-indexnow.mjs
 *   INDEXNOW_BASE_URL=https://example.com node scripts/submit-indexnow.mjs
 */
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const publicDir = join(root, "public");
const baseUrl = (process.env.INDEXNOW_BASE_URL || "https://relaygateway.net").replace(
  /\/$/,
  "",
);
const host = new URL(baseUrl).host;

function findKey() {
  if (process.env.INDEXNOW_KEY) return process.env.INDEXNOW_KEY;
  const match = readdirSync(publicDir).find((name) =>
    /^[a-f0-9]{32}\.txt$/i.test(name),
  );
  if (!match) {
    throw new Error(
      "No IndexNow key file in public/ (expected 32-hex .txt). Set INDEXNOW_KEY.",
    );
  }
  const key = match.replace(/\.txt$/i, "");
  const body = readFileSync(join(publicDir, match), "utf8").trim();
  if (body !== key) {
    throw new Error(`Key file ${match} content does not match filename.`);
  }
  return key;
}

async function loadUrls() {
  const sitemapUrl = `${baseUrl}/sitemap.xml`;
  const res = await fetch(sitemapUrl);
  if (!res.ok) throw new Error(`Failed to fetch ${sitemapUrl}: ${res.status}`);
  const xml = await res.text();
  const bare = host.replace(/^www\./, "");
  const allowed = new Set([host, bare, `www.${bare}`]);
  const urls = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)].map((m) =>
    m[1].trim(),
  );
  if (!urls.length) throw new Error(`No <loc> entries in ${sitemapUrl}`);
  return urls.filter((u) => {
    try {
      return allowed.has(new URL(u).host);
    } catch {
      return false;
    }
  });
}

async function main() {
  const key = findKey();
  const keyLocation = `${baseUrl}/${key}.txt`;
  const urlList = await loadUrls();
  if (!urlList.length) throw new Error(`No same-host URLs in sitemap for ${host}`);

  const endpoint =
    process.env.INDEXNOW_ENDPOINT || "https://api.indexnow.org/indexnow";
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host, key, keyLocation, urlList }),
  });
  const text = await res.text();
  console.log(
    JSON.stringify(
      {
        ok: res.ok,
        status: res.status,
        host,
        keyLocation,
        urlCount: urlList.length,
        response: text.slice(0, 500) || null,
      },
      null,
      2,
    ),
  );
  if (![200, 202].includes(res.status)) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
