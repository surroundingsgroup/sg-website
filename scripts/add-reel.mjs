/**
 * Append one reel to a project's videoReels.
 * Usage: node scripts/add-reel.mjs <projectId> "<srcVideoPath>" "<title>" [posterPct=0.4]
 * Transcodes to web MP4, extracts a poster frame, uploads both, appends (keeps existing reels).
 */
import { config as loadEnv } from "dotenv"; loadEnv({ path: ".env.local" });
import { createClient } from "@sanity/client";
import { createReadStream } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { unlinkSync } from "node:fs";

const [, , id, src, title, pctArg] = process.argv;
if (!id || !src || !title) { console.error('Usage: add-reel.mjs <projectId> "<src>" "<title>" [pct]'); process.exit(1); }
const pct = parseFloat(pctArg || "0.4");

const c = createClient({ projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID, dataset: "production", apiVersion: "2024-10-01", token: process.env.SANITY_API_WRITE_TOKEN, useCdn: false });
const slug = title.replace(/\s+/g, "-").toLowerCase().replace(/[^a-z0-9-]/g, "");
const outVid = join(tmpdir(), `reel-${slug}-${Date.now()}.mp4`);
const outPos = join(tmpdir(), `reel-${slug}-${Date.now()}.jpg`);

execFileSync("ffmpeg", ["-y", "-i", src, "-vf", "scale='min(1080,iw)':-2", "-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "128k", outVid], { stdio: "ignore" });
const dur = parseFloat(execFileSync("ffprobe", ["-v", "quiet", "-show_entries", "format=duration", "-of", "csv=p=0", src]).toString().trim());
execFileSync("ffmpeg", ["-y", "-ss", String(Math.round(dur * pct * 100) / 100), "-i", src, "-frames:v", "1", "-vf", "scale=720:-2", outPos], { stdio: "ignore" });

const ex = (await c.fetch("*[_id==$id][0].videoReels", { id })) || [];
const vid = await c.assets.upload("file", createReadStream(outVid), { filename: `${id}-${slug}.mp4`, contentType: "video/mp4" });
const pos = await c.assets.upload("image", createReadStream(outPos), { filename: `${id}-${slug}-poster.jpg` });
await c.patch(id).setIfMissing({ videoReels: [] }).append("videoReels", [{ _type: "file", _key: `reel-${ex.length}-${Date.now()}`, asset: { _type: "reference", _ref: vid._id }, title, poster: { _type: "image", asset: { _type: "reference", _ref: pos._id } } }]).commit();
try { unlinkSync(outVid); unlinkSync(outPos); } catch {}
console.log(`✓ ${id}: appended "${title}" (now ${ex.length + 1} reels)`);
