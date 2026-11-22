/**
 * One-time: build the AER (Tampa) multifamily project — reel-forward.
 * Hero (landscape frame) + 4 native reels (with distinct posters) + story.
 * Main film (Vimeo) can be added later via mainVideoUrl.
 *
 * Run:  npx tsx scripts/build-aer.ts
 */
import { config as loadEnv } from "dotenv";
loadEnv({ path: ".env.local" });
import { createClient } from "@sanity/client";
import { createReadStream } from "node:fs";

const token = process.env.SANITY_API_WRITE_TOKEN;
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
if (!token || !projectId) { console.error("Missing env"); process.exit(1); }
const client = createClient({
  projectId,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: "2024-10-01",
  token, useCdn: false,
});

const SP = "/private/tmp/claude-501/-Users-billypavlock-Claude/58dc0c78-f227-4b52-b207-d12f90119001/scratchpad";

const REELS = [
  { file: `${SP}/staged_reels/aer/01.mp4`, poster: `${SP}/aer_build/poster_1.jpg`, title: "A Day on the River" },
  { file: `${SP}/staged_reels/aer/02.mp4`, poster: `${SP}/aer_build/poster_2.jpg`, title: "Arts & Entertainment" },
  { file: `${SP}/staged_reels/aer/03.mp4`, poster: `${SP}/aer_build/poster_3.jpg`, title: "The Amenities" },
  { file: `${SP}/staged_reels/aer/04.mp4`, poster: `${SP}/aer_build/poster_4.jpg`, title: "Screening Room" },
];

async function run() {
  console.log("Uploading hero…");
  const heroAsset = await client.assets.upload("image", createReadStream(`${SP}/aer_build/hero.jpg`), { filename: "aer-hero.jpg" });

  console.log("Uploading reels + posters…");
  const videoReels = [];
  for (let i = 0; i < REELS.length; i++) {
    const r = REELS[i];
    const vid = await client.assets.upload("file", createReadStream(r.file), { filename: `aer-reel-${i + 1}.mp4`, contentType: "video/mp4" });
    const pos = await client.assets.upload("image", createReadStream(r.poster), { filename: `aer-reel-${i + 1}-poster.jpg` });
    videoReels.push({
      _type: "file", _key: `reel-${i}`,
      asset: { _type: "reference", _ref: vid._id },
      title: r.title,
      poster: { _type: "image", asset: { _type: "reference", _ref: pos._id } },
    });
    console.log(`  ✓ reel ${i + 1} (${r.title})`);
  }

  await client.createOrReplace({
    _id: "project-aer-tampa",
    _type: "project",
    title: "AER",
    slug: { _type: "slug", current: "aer-tampa" },
    vertical: "Multifamily",
    client: "AER / American Land Ventures",
    location: "River Arts District, Tampa, Florida",
    description:
      "A lifestyle content shoot for AER — Arts & Entertainment Residences — a 31-story luxury tower in downtown Tampa's River Arts District, steps from the Straz Center and the Riverwalk.",
    developer: "American Land Ventures + Gazit Horizons",
    architect: "Cube 3",
    completed: "2024",
    residences: "334 residences · 31 stories",
    neighborhood: "River Arts District, Downtown Tampa",
    story:
      "AER — short for Arts & Entertainment Residences — is a 31-story, 334-residence tower in downtown Tampa's River Arts District, steps from the Straz Center and the Riverwalk. Designed by Cube 3 for American Land Ventures and Gazit Horizons, it's among the tallest residential towers in the city.\nWe shot AER for the energy of its location: the riverfront lifestyle, the arts-and-entertainment character of the neighborhood, and the design-forward amenities that define the building.",
    coordinates: { _type: "geopoint", lat: 27.9475, lng: -82.462 },
    featured: false,
    heroImage: { _type: "image", asset: { _type: "reference", _ref: heroAsset._id }, alt: "AER, Downtown Tampa" },
    videoReels,
  });
  console.log("\n✓ published project-aer-tampa (reel-forward). Live ~60s (ISR).");
}
run().catch((e) => { console.error(e); process.exit(1); });
