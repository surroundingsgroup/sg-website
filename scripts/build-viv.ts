import { config as loadEnv } from "dotenv"; loadEnv({ path: ".env.local" });
import { createClient } from "@sanity/client";
import { createReadStream } from "node:fs";
const client = createClient({ projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID, dataset: "production", apiVersion: "2024-10-01", token: process.env.SANITY_API_WRITE_TOKEN, useCdn: false });
const SP = "/private/tmp/claude-501/-Users-billypavlock-Claude/58dc0c78-f227-4b52-b207-d12f90119001/scratchpad";
const REELS = [
  { file: `${SP}/staged_reels/viv/01.mp4`, poster: `${SP}/viv_build/poster_1.jpg`, title: "A Resident's VIV" },
  { file: `${SP}/staged_reels/viv/02.mp4`, poster: `${SP}/viv_build/poster_2.jpg`, title: "Inside a Residence" },
  { file: `${SP}/staged_reels/viv/03.mp4`, poster: `${SP}/viv_build/poster_3.jpg`, title: "The EDGE District" },
];
const run = async () => {
  const hero = await client.assets.upload("image", createReadStream(`${SP}/viv_build/hero.jpg`), { filename: "viv-hero.jpg" });
  const videoReels = [];
  for (let i = 0; i < REELS.length; i++) {
    const r = REELS[i];
    const vid = await client.assets.upload("file", createReadStream(r.file), { filename: `viv-reel-${i + 1}.mp4`, contentType: "video/mp4" });
    const pos = await client.assets.upload("image", createReadStream(r.poster), { filename: `viv-reel-${i + 1}-poster.jpg` });
    videoReels.push({ _type: "file", _key: `reel-${i}`, asset: { _type: "reference", _ref: vid._id }, title: r.title, poster: { _type: "image", asset: { _type: "reference", _ref: pos._id } } });
    console.log(`  ✓ reel ${i + 1} (${r.title})`);
  }
  await client.createOrReplace({
    _id: "project-viv-st-pete", _type: "project", title: "VIV",
    slug: { _type: "slug", current: "viv-st-pete" }, vertical: "Multifamily",
    client: "VIV / Belpointe", location: "EDGE District, St. Petersburg, Florida",
    description: "A social content program for VIV — two 15-story towers bringing 269 residences to downtown St. Petersburg's creative EDGE District.",
    developer: "Belpointe OZ", architect: "MSA Architects", completed: "2025",
    residences: "269 residences · two 15-story towers", neighborhood: "EDGE District, St. Petersburg",
    story: "VIV rises in downtown St. Petersburg's EDGE District as two 15-story towers with 269 residences, designed by MSA Architects for Belpointe. It brought new height to the EDGE, pairing studio-to-three-bedroom homes with a club room, pool, and fitness center above ground-floor retail.\nWe run an ongoing content program for VIV — built around its amenities, resident stories, and the walkable, creative energy of the EDGE District.",
    coordinates: { _type: "geopoint", lat: 27.772, lng: -82.645 },
    featured: false,
    heroImage: { _type: "image", asset: { _type: "reference", _ref: hero._id }, alt: "VIV rooftop pool, St. Petersburg" },
    videoReels,
  });
  console.log("✓ published project-viv-st-pete");
};
run().catch((e) => { console.error(e); process.exit(1); });
