#!/usr/bin/env node
/**
 * SIGIRI LABS — asset preparation pipeline
 *
 * Converts the supplied MP4 masters (assets/videos) into scroll-scrubbable
 * WebP image sequences + manifests, responsive still images, posters and a
 * compressed seek-friendly MP4 fallback for every scene.
 *
 * Requirements: ffmpeg + ffprobe on PATH (built with libwebp).
 *
 * Usage:
 *   node scripts/prepare-assets.mjs                 # all scenes, all sizes
 *   node scripts/prepare-assets.mjs lion-gate       # one scene
 *   node scripts/prepare-assets.mjs --sizes=mobile  # only some sizes
 *   node scripts/prepare-assets.mjs --force         # re-encode existing output
 *
 * Originals are never modified: everything is written to public/.
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import os from "node:os";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC_VIDEOS = join(ROOT, "assets", "videos");
const SRC_IMAGES = join(ROOT, "assets", "images");
const SRC_BRAND = join(ROOT, "assets", "brand");
const OUT = join(ROOT, "public");

/**
 * Per-scene grading. The AI-rendered clips were produced on slightly grey
 * studio backdrops (#E2E2E2 for the rock, a #C6–#F0 vignette for the frescoes,
 * etc.). A highlight-only curve lifts the backdrop to pure #FFFFFF while
 * leaving mid-tones (stone, foliage, skin, fabric) virtually untouched, so the
 * frames sit seamlessly on the white page without visible rectangles.
 * Values were chosen by side-by-side visual testing of representative frames.
 */
const SCENES = [
  { id: "lion-gate", file: "lion-gate.mp4", curve: "0/0 0.9/0.9 0.975/1 1/1" },
  { id: "sigiriya-rotation", file: "sigiriya-rotation.mp4", curve: "0/0 0.6/0.61 0.8/0.86 0.875/1 1/1" },
  { id: "frescoes", file: "frescoes.mp4", curve: "0/0 0.6/0.61 0.76/0.81 0.875/1 1/1" },
  { id: "summit", file: "summit.mp4", curve: "0/0 0.85/0.86 0.955/1 1/1" },
  { id: "classroom-01", file: "classroom-01.mp4", curve: "0/0 0.6/0.61 0.8/0.86 0.9/1 1/1" },
  { id: "classroom-02", file: "classroom-02.mp4", curve: "0/0 0.6/0.61 0.75/0.8 0.85/1 1/1" },
  { id: "royal-innovator", file: "royal-innovator.mp4", curve: "0/0 0.9/0.9 0.975/1 1/1" },
  { id: "support-character", file: "support-character.mp4", curve: "0/0 0.9/0.9 0.975/1 1/1" },
  { id: "warriors", file: "warriors.mp4", curve: "0/0 0.6/0.61 0.78/0.84 0.85/1 1/1" },
];

/** Responsive renditions. Desktop keeps the master 1920px resolution. */
const SIZES = [
  { name: "desktop", width: 1920, quality: 66 },
  { name: "tablet", width: 1280, quality: 66 },
  { name: "mobile", width: 960, quality: 64 },
  // Phones (< 768px): lighter frames so a scene downloads before the user scrolls into it.
  { name: "phone", width: 720, quality: 50 },
];

const args = process.argv.slice(2);
const force = args.includes("--force");
const sizeArg = args.find((a) => a.startsWith("--sizes="));
const onlySizes = sizeArg ? sizeArg.split("=")[1].split(",") : null;
const onlyScenes = args.filter((a) => !a.startsWith("--"));

function checkTool(name) {
  const r = spawnSync(name, ["-version"], { encoding: "utf8" });
  if (r.status !== 0) {
    console.error(`✗ ${name} not found on PATH. Install FFmpeg (https://ffmpeg.org) and retry.`);
    process.exit(1);
  }
}

function run(cmd, argv) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, argv, { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => (err += d));
    p.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} failed (${code}):\n${err.slice(-2000)}`))));
  });
}

function probe(file) {
  const r = spawnSync(
    "ffprobe",
    ["-v", "error", "-select_streams", "v:0", "-count_packets", "-show_entries",
      "stream=width,height,r_frame_rate,nb_read_packets,duration", "-of", "json", file],
    { encoding: "utf8" },
  );
  const s = JSON.parse(r.stdout).streams[0];
  const [n, d] = s.r_frame_rate.split("/").map(Number);
  return { width: s.width, height: s.height, fps: n / d, frames: Number(s.nb_read_packets), duration: Number(s.duration) };
}

const ensure = (dir) => mkdirSync(dir, { recursive: true });
const countFrames = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".webp")).length : 0);

async function processScene(scene) {
  const src = join(SRC_VIDEOS, scene.file);
  if (!existsSync(src)) throw new Error(`Missing source video ${src}`);
  const info = probe(src);
  const base = join(OUT, "sequences", scene.id);
  ensure(base);
  const grade = `curves=all='${scene.curve}'`;

  const sequences = {};
  for (const size of SIZES) {
    const height = Math.round((info.height / info.width) * size.width / 2) * 2;
    sequences[size.name] = {
      path: `/sequences/${scene.id}/${size.name}/frame_{index}.webp`,
      width: size.width,
      height,
    };
    if (onlySizes && !onlySizes.includes(size.name)) continue;
    const dir = join(base, size.name);
    if (!force && countFrames(dir) === info.frames) {
      console.log(`  · ${scene.id}/${size.name} up to date (${info.frames} frames)`);
      continue;
    }
    rmSync(dir, { recursive: true, force: true });
    ensure(dir);
    const t = Date.now();
    await run("ffmpeg", [
      "-v", "error", "-y", "-i", src,
      "-vf", `${grade},scale=${size.width}:-2:flags=lanczos`,
      "-c:v", "libwebp", "-quality", String(size.quality), "-compression_level", "4",
      "-preset", "picture", "-start_number", "1",
      join(dir, "frame_%04d.webp"),
    ]);
    const bytes = readdirSync(dir).reduce((a, f) => a + statSync(join(dir, f)).size, 0);
    console.log(`  ✓ ${scene.id}/${size.name}: ${countFrames(dir)} frames, ${(bytes / 1048576).toFixed(1)} MB, ${((Date.now() - t) / 1000).toFixed(0)}s`);
  }

  // Posters: first and last frame (graded), used for preloader, reduced motion and failures.
  const posterFirst = join(base, "poster.webp");
  const posterLast = join(base, "poster-end.webp");
  if (force || !existsSync(posterFirst)) {
    await run("ffmpeg", ["-v", "error", "-y", "-i", src, "-vf", `${grade},scale=1600:-2`, "-frames:v", "1", "-c:v", "libwebp", "-quality", "80", posterFirst]);
    await run("ffmpeg", ["-v", "error", "-y", "-sseof", "-0.1", "-i", src, "-vf", `${grade},scale=1600:-2`, "-frames:v", "1", "-c:v", "libwebp", "-quality", "80", posterLast]);
  }

  // Compressed MP4 fallback: short GOP so currentTime seeking is frame-accurate in both directions.
  const videoDir = join(OUT, "video");
  ensure(videoDir);
  const fallback = join(videoDir, `${scene.id}.mp4`);
  if (force || !existsSync(fallback)) {
    await run("ffmpeg", [
      "-v", "error", "-y", "-i", src, "-an",
      "-vf", `${grade},scale=1280:-2`,
      "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-crf", "26",
      "-g", "6", "-keyint_min", "6", "-sc_threshold", "0", "-movflags", "+faststart",
      fallback,
    ]);
  }

  const manifest = {
    id: scene.id,
    source: `assets/videos/${scene.file}`,
    frameCount: info.frames,
    width: info.width,
    height: info.height,
    duration: info.duration,
    frameRate: info.fps,
    poster: `/sequences/${scene.id}/poster.webp`,
    posterEnd: `/sequences/${scene.id}/poster-end.webp`,
    fallbackVideo: `/video/${scene.id}.mp4`,
    sequences,
    padding: 4,
    grade: scene.curve,
  };
  writeFileSync(join(base, "manifest.json"), JSON.stringify(manifest, null, 2));
  return manifest;
}

async function processImages() {
  const out = join(OUT, "images");
  ensure(out);
  const files = readdirSync(SRC_IMAGES).filter((f) => f.endsWith(".webp"));
  for (const f of files) {
    const name = f.replace(".jpg.webp", "");
    for (const w of [1600, 800]) {
      const target = join(out, `${name}-${w}.webp`);
      if (!force && existsSync(target)) continue;
      await run("ffmpeg", ["-v", "error", "-y", "-i", join(SRC_IMAGES, f), "-vf", `scale=${w}:-2:flags=lanczos`, "-c:v", "libwebp", "-quality", "80", target]);
    }
  }
  // Open Graph image (1200x630) built from the Lion Gate reference image.
  const og = join(OUT, "og-image.jpg");
  if (force || !existsSync(og)) {
    await run("ffmpeg", ["-v", "error", "-y", "-i", join(SRC_IMAGES, "1.jpg.webp"), "-vf", "scale=1200:-2,crop=1200:630", "-q:v", "3", og]);
  }
  // Brand mark (trimmed wordmark PNG).
  const brandOut = join(OUT, "brand");
  ensure(brandOut);
  const logo = join(brandOut, "sigirilabs-logo.webp");
  if (force || !existsSync(logo)) {
    await run("ffmpeg", ["-v", "error", "-y", "-i", join(SRC_BRAND, "sigirilabs-logo.png"), "-vf", "scale=1000:-2", "-c:v", "libwebp", "-lossless", "1", logo]);
  }
  console.log(`  ✓ ${files.length} still images, OG image and brand mark`);
}

async function main() {
  checkTool("ffmpeg");
  checkTool("ffprobe");
  const scenes = onlyScenes.length ? SCENES.filter((s) => onlyScenes.includes(s.id)) : SCENES;
  const workers = Math.max(1, Math.min(3, Math.floor(os.cpus().length / 4)));
  console.log(`SIGIRI LABS asset pipeline — ${scenes.length} scene(s), ${workers} parallel worker(s)`);
  await processImages();
  const queue = [...scenes];
  const manifests = [];
  await Promise.all(
    Array.from({ length: workers }, async () => {
      while (queue.length) {
        const s = queue.shift();
        console.log(`▶ ${s.id}`);
        manifests.push(await processScene(s));
      }
    }),
  );
  // Combined index so the app can import every manifest at build time.
  const index = {};
  for (const s of SCENES) {
    const p = join(OUT, "sequences", s.id, "manifest.json");
    if (existsSync(p)) index[s.id] = JSON.parse((await import("node:fs")).readFileSync(p, "utf8"));
  }
  writeFileSync(join(ROOT, "src", "config", "asset-manifest.generated.json"), JSON.stringify(index, null, 2));
  console.log("✓ Done. Manifest index written to src/config/asset-manifest.generated.json");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
