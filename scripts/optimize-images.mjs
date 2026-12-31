import { execFile } from "node:child_process";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { HOME_PHOTOS, homeWidths, SERVICE_PHOTOS, serviceWidths, tileWidths } from "../src/content/photos.js";

const execFileAsync = promisify(execFile);
const root = path.join(process.cwd(), "public", "images");
async function imageMagickCommand() {
  for (const command of ["magick", "convert"]) {
    try {
      await execFileAsync(command, ["-version"]);
      return command;
    } catch {
      // Try the other ImageMagick command name.
    }
  }
  return null;
}

const cropped = (w, h, x, y) => ["-crop", `${w}x${h}+${x}+${y}`, "+repage"];

// The home photographs are final: resized and cropped, never regraded or upscaled.
async function homeImages(imageMagick) {
  const sets = [
    ...Object.entries(HOME_PHOTOS).map(([name, { phone }]) => ["", name, [
      ...homeWidths(name).map((width) => [name, width, []]),
      ...phone.widths.map((width) => [`${name}-phone`, width, cropped(...phone.crop)]),
    ]]),
    ...Object.entries(SERVICE_PHOTOS).map(([slug, { tile: [side, x, y] }]) => ["services", slug, [
      ...serviceWidths(slug).map((width) => [slug, width, []]),
      ...tileWidths(slug).map((width) => [`${slug}-tile`, width, cropped(side, side, x, y)]),
    ]]),
  ];
  for (const [folder, name, jobs] of sets) {
    const input = path.join(process.cwd(), "assets", "photos", "home", folder, `${name}.jpg`);
    const outputDir = path.join(root, "home", folder);
    await mkdir(outputDir, { recursive: true });
    for (const [base, width, crop] of jobs) {
      const output = path.join(outputDir, `${base}-${width}.webp`);
      await execFileAsync(imageMagick, [input, "-auto-orient", ...crop, "-filter", "Lanczos", "-resize", `${width}x>`, "-quality", "82", "-define", "webp:method=6", "-strip", `webp:${output}`]);
      console.log(`Created ${path.relative(process.cwd(), output)}`);
    }
  }
}

async function main() {
  const imageMagick = await imageMagickCommand();
  if (!imageMagick) {
    throw new Error("ImageMagick is required to optimize images (expected `magick` or `convert` on PATH).");
  }

  await homeImages(imageMagick);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
