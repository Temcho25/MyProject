// Builds the site as plain files for cPanel hosting: out/ + site.zip next to the project.
// Usage: npm run build:static   (SITE_URL overrides the domain)
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const WIDTHS = [96, 256, 384, 640, 828, 1280, 1920, 2560];
const url = process.env.SITE_URL || "https://insta-tour.com";
fs.rmSync("out", { recursive: true, force: true });
fs.rmSync(".next-static", { recursive: true, force: true });
execSync("npx next build", { stdio: "inherit", env: { ...process.env, STATIC_EXPORT: "1", NEXT_PUBLIC_SITE_URL: url } });
// With a custom distDir the export lands inside it.
if (!fs.existsSync("out")) fs.renameSync(".next-static", "out");

const jobs = [];
for (const dir of ["images", "brand"]) {
  for (const f of fs.readdirSync(path.join("public", dir), { recursive: true })) {
    if (!/\.(webp|png|jpe?g)$/i.test(f)) continue;
    const base = path.join("out/_img", dir, f.replace(/\.\w+$/, ""));
    fs.mkdirSync(path.dirname(base), { recursive: true });
    for (const width of WIDTHS)
      jobs.push(() => sharp(path.join("public", dir, f)).resize({ width, withoutEnlargement: true }).webp({ quality: 78 }).toFile(`${base}-${width}.webp`));
  }
}
await Promise.all(Array.from({ length: 6 }, async () => { while (jobs.length) await jobs.pop()(); }));
fs.copyFileSync("hosting/.htaccess", "out/.htaccess");

// Every image the pages ask for must exist.
const missing = new Set();
for (const f of fs.readdirSync("out", { recursive: true })) {
  if (!f.endsWith(".html")) continue;
  for (const [u] of fs.readFileSync(path.join("out", f), "utf8").matchAll(/\/_img\/[^\s"'\\,)]+\.webp/g)) if (!fs.existsSync("out" + u)) missing.add(u);
}
for (const f of fs.readdirSync("out", { recursive: true })) if (f.endsWith(".html") && fs.readFileSync(path.join("out", f), "utf8").includes("/_next/image")) missing.add(f + " uses /_next/image");
if (missing.size) throw new Error("Missing images:\n" + [...missing].join("\n"));
fs.rmSync("site.zip", { force: true });
execSync("cd out && zip -qr -0 ../site.zip . -x '*.DS_Store'");
console.log("Ready: out/ and site.zip", Math.round(fs.statSync("site.zip").size / 1e6) + " MB");
