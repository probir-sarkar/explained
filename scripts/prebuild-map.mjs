// Prebuild: dot-matrix world map + projected battle markers for the hero.
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

try {
  execFileSync("node", ["scripts/gen-map.mjs"], { stdio: "inherit" });
} catch (err) {
  console.warn(`map generation failed (${err.message}) — hero falls back to timeline`);
  const outPath = resolve(dirname(fileURLToPath(import.meta.url)), "../src/data/world-map.json");
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, JSON.stringify({ ok: false }));
}
