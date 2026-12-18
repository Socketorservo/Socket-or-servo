// Downloads Victorian fuel prices from the Service Victoria Fair Fuel Open Data API
// and writes a compact prices.json for the app. Runs once a day in GitHub Actions.
import { writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";

const BASE = process.env.FUEL_API_BASE || "https://api.fuel.service.vic.gov.au/open-data/v1";
const ID = process.env.FUEL_CONSUMER_ID;
if (!ID) { console.error("FUEL_CONSUMER_ID secret is missing."); process.exit(1); }

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(path) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(BASE + path, {
      headers: {
        "User-Agent": "SocketOrServo/1.0",
        "x-consumer-id": ID,
        "x-transactionid": randomUUID(),
        Accept: "application/json",
      },
    });
    if (res.ok) return res.json();
    console.error(`${path} returned HTTP ${res.status}`);
    if ([400, 403, 404].includes(res.status)) throw new Error(`HTTP ${res.status} for ${path}. Check the secret and the address.`);
    await wait(res.status === 429 ? 65000 : 8000);
  }
  throw new Error(`Gave up on ${path}`);
}

const data = await get("/fuel/prices");
const list = data.fuelPriceDetails || [];

let brands = {};
try {
  await wait(2000);
  const b = await get("/fuel/reference-data/brands");
  for (const x of b.brands || []) brands[x.id] = x.name;
} catch (e) {
  console.error("Brands unavailable, continuing without them:", e.message);
}

const sums = {}, counts = {};
const stations = [];
for (const d of list) {
  const st = d.fuelStation || {};
  const p = {};
  for (const f of d.fuelPrices || []) {
    if (!f.isAvailable || typeof f.price !== "number" || f.price < 80 || f.price > 400) continue;
    p[f.fuelType] = Math.round(f.price * 10) / 10;
    sums[f.fuelType] = (sums[f.fuelType] || 0) + f.price;
    counts[f.fuelType] = (counts[f.fuelType] || 0) + 1;
  }
  const loc = st.location || {};
  if (!st.id || !Object.keys(p).length) continue;
  stations.push({ i: st.id, n: st.name, b: st.brandId, a: st.address, la: loc.latitude, lo: loc.longitude, u: d.updatedAt, p });
}

if (stations.length < 100) {
  console.error(`Only ${stations.length} stations came back. Keeping the old prices.json.`);
  process.exit(1);
}

const avg = {};
for (const k of Object.keys(sums)) avg[k] = Math.round((sums[k] / counts[k]) * 10) / 10;

const out = {
  generated: new Date().toISOString(),
  source: "Servo Saver Public API (Service Victoria), CC BY 4.0, prices are 24 hours delayed",
  avg, counts, brands, stations,
};
await writeFile("prices.json", JSON.stringify(out));
console.log(`Saved ${stations.length} stations. Averages (c/L):`, avg);
