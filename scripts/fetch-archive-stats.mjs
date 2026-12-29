// Prebuild: count wars/battles pages in the War History Archive sitemap so the
// numbers on the page are derived at build time, never baked. On failure the
// page omits them (Think Small rule).
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const outPath = resolve(dirname(fileURLToPath(import.meta.url)), "../src/data/archive.json");

try {
  const res = await fetch("https://war-history.probir.dev/sitemap.xml", {
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(String(res.status));
  const xml = await res.text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const wars = locs.filter((u) => /\/wars\/\d/.test(u)).length;
  const battles = locs.filter((u) => /\/battles\/\d/.test(u)).length;
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, JSON.stringify({ ok: true, wars, battles }, null, 2));
  console.log(`archive stats: ${wars} wars, ${battles} battles`);
} catch (err) {
  console.warn(`archive sitemap fetch failed (${err.message}) — page will omit counts`);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, JSON.stringify({ ok: false }));
}
