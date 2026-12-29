// Build-time: generate a dot-matrix world map + projected battle markers so
// the hero SVG has real geography. Output: src/data/world-map.json
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const land110 = require("world-atlas/land-110m.json");
const { feature } = await import("topojson-client");
const d3 = await import("d3-geo");

const here = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(here, "../src/data/world-map.json");

const W = 640, H = 320;
const projection = d3.geoEquirectangular().fitSize([W, H], { type: "Sphere" });
const land = feature(land110, land110.objects.land);

// dot grid over livable latitudes
const dots = [];
for (let lat = -55; lat <= 75; lat += 3) {
  for (let lon = -180; lon <= 180; lon += 3) {
    if (d3.geoContains(land, [lon, lat])) {
      const [x, y] = projection([lon, lat]);
      dots.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
    }
  }
}

// famous battles: name, year (negative = BC), lat, lon
const battles = [
  { n: "Megiddo", y: -1457, lat: 32.6, lon: 35.2, label: true },
  { n: "Marathon", y: -490, lat: 38.0, lon: 24.0 },
  { n: "Gaugamela", y: -331, lat: 36.4, lon: 43.3 },
  { n: "Cannae", y: -216, lat: 41.2, lon: 16.1, label: true },
  { n: "Alesia", y: -52, lat: 47.5, lon: 4.5 },
  { n: "Teutoburg", y: 9, lat: 52.4, lon: 8.1 },
  { n: "Adrianople", y: 378, lat: 42.0, lon: 26.5 },
  { n: "Tours", y: 732, lat: 47.4, lon: 0.7 },
  { n: "Hastings", y: 1066, lat: 50.9, lon: 0.5 },
  { n: "Hattin", y: 1187, lat: 32.8, lon: 35.4 },
  { n: "Baghdad", y: 1258, lat: 33.3, lon: 44.4 },
  { n: "Agincourt", y: 1415, lat: 50.0, lon: 2.0 },
  { n: "Constantinople", y: 1453, lat: 41.0, lon: 28.9 },
  { n: "Tenochtitlan", y: 1521, lat: 19.4, lon: -99.1, label: true },
  { n: "Lepanto", y: 1571, lat: 38.2, lon: 21.2 },
  { n: "Poltava", y: 1709, lat: 49.6, lon: 34.6 },
  { n: "Yorktown", y: 1781, lat: 37.2, lon: -76.5 },
  { n: "Austerlitz", y: 1805, lat: 49.1, lon: 16.8 },
  { n: "Waterloo", y: 1815, lat: 50.7, lon: 4.4 },
  { n: "Gettysburg", y: 1863, lat: 39.8, lon: -77.2 },
  { n: "Tsushima", y: 1905, lat: 34.4, lon: 129.4 },
  { n: "Verdun", y: 1916, lat: 49.2, lon: 5.4 },
  { n: "Stalingrad", y: 1942, lat: 48.7, lon: 44.5, label: true },
  { n: "Normandy", y: 1944, lat: 49.4, lon: -0.9 },
  { n: "Iwo Jima", y: 1945, lat: 24.8, lon: 141.3, label: true },
  { n: "Dien Bien Phu", y: 1954, lat: 21.4, lon: 103.0 },
  { n: "Tet", y: 1968, lat: 16.5, lon: 107.6 },
  { n: "Kargil", y: 1999, lat: 34.6, lon: 76.9 },
  { n: "Mosul", y: 2017, lat: 36.3, lon: 43.1 },
].map((b) => {
  const [x, yPx] = projection([b.lon, b.lat]);
  return { n: b.n, y: b.y, x: Math.round(x * 10) / 10, py: Math.round(yPx * 10) / 10, label: !!b.label };
});

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify({ ok: true, w: W, h: H, dots, battles }, null, 0));
console.log(`map: ${dots.length} land dots, ${battles.length} battles`);
