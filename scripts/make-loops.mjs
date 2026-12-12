#!/usr/bin/env node
/**
 * GIF-like hero loops for the inner pages: public/video/loop/<scene>.mp4
 *
 * Each clip is graded like its scroll sequence (white backdrop → pure white),
 * played forward then in reverse ("boomerang") so the loop never jumps, and
 * motion-interpolated from 24 fps to 60 fps so it plays smoothly on 60 Hz
 * screens. Silent, H.264, faststart, 1280px wide.
 *
 *   node scripts/make-loops.mjs                 # all
 *   node scripts/make-loops.mjs summit frescoes # some
 *   node scripts/make-loops.mjs --force
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "public", "video", "loop");

// Same grades as scripts/prepare-assets.mjs.
const LOOPS = [
  { id: "sigiriya-rotation", curve: "0/0 0.6/0.61 0.8/0.86 0.875/1 1/1" },
  { id: "frescoes", curve: "0/0 0.6/0.61 0.76/0.81 0.875/1 1/1" },
  { id: "summit", curve: "0/0 0.85/0.86 0.955/1 1/1" },
  { id: "royal-innovator", curve: "0/0 0.9/0.9 0.975/1 1/1" },
  { id: "support-character", curve: "0/0 0.9/0.9 0.975/1 1/1" },
  { id: "lion-gate", curve: "0/0 0.9/0.9 0.975/1 1/1" },
];

const args = process.argv.slice(2);
const force = args.includes("--force");
const only = args.filter((a) => !a.startsWith("--"));

function run(cmd, argv) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, argv, { stdio: ["ignore", "inherit", "inherit"] });
    p.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} exited with ${code}`))));
  });
}

async function make({ id, curve }) {
  const out = join(OUT, `${id}.mp4`);
  if (!force && existsSync(out)) return console.log(`  · ${id} up to date`);
  const t = Date.now();
  await run("ffmpeg", [
    "-v", "error", "-y", "-i", join(ROOT, "assets", "videos", `${id}.mp4`), "-an",
    "-filter_complex",
    `[0:v]curves=all='${curve}',scale=1280:-2:flags=lanczos,split[a][b];` +
      `[b]reverse,trim=start_frame=1,setpts=PTS-STARTPTS[r];` +
      `[a][r]concat=n=2:v=1,minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1[v]`,
    "-map", "[v]",
    "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
    out,
  ]);
  console.log(`  ✓ ${id}: ${(statSync(out).size / 1048576).toFixed(1)} MB, ${((Date.now() - t) / 1000).toFixed(0)}s`);
}

mkdirSync(OUT, { recursive: true });
const list = only.length ? LOOPS.filter((l) => only.includes(l.id)) : LOOPS;
await Promise.all(list.map(make));
