// Usage: node scripts/convert-to-webp.mjs
// Writes a resized .webp next to each landing-page image listed below; originals are left in place.
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const PHOTO = { maxWidth: 1920, quality: 75 };
const LOGO = { maxWidth: 1024, quality: 85 };
const BADGE = { maxWidth: 600, quality: 85 };

const colleges = fs.readdirSync("public/assets/colleges").filter((f) => f.endsWith(".png"));

const targets = [
  ...["11", "12", "2", "7", "9"].map((n) => [`public/slider/${n}.jpg`, PHOTO]),
  ["public/assets/auf-logo-only.png", LOGO],
  ["public/assets/great-dane.png", LOGO],
  ["public/assets/auf-data-privacy-seal.png", LOGO],
  ["public/assets/intl_recog/THE Sustainability Impact Ratings 2026 cmyk logo_COL.jpg", BADGE],
  ...colleges.map((f) => [`public/assets/colleges/${f}`, LOGO]),
];

for (const [input, { maxWidth, quality }] of targets) {
  const output = input.replace(/\.(png|jpe?g)$/i, ".webp");
  const info = await sharp(input)
    .rotate()
    .toColorspace("srgb")
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality, alphaQuality: 90, effort: 6 })
    .toFile(output);
  const before = fs.statSync(input).size;
  console.log(`${path.basename(output)}  ${(before / 1024).toFixed(0)} KB -> ${(info.size / 1024).toFixed(0)} KB`);
}
