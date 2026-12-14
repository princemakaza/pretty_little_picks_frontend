// Generates optimised brand assets from the source logo + an SVG redraw of the logo.
// Run with: npm run assets
import sharp from "sharp";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const pub = (...p) => path.join(root, "public", ...p);
const app = (...p) => path.join(root, "src", "app", ...p);

const PINK = "#EC6A9C";
const BOW = "#FFC1D6";
const PURPLE = "#A866B4";
const LILAC = "#D4B3DE";
const PEACH = "#FDD9C7";

const heart = (x, y, s, fill) =>
  `<path transform="translate(${x} ${y}) scale(${s})" fill="${fill}" d="M0 -6C-3-12-14-11-14-2c0 7 9 12 14 17 5-5 14-10 14-17 0-9-11-10-14-4z"/>`;

const bow = `
  <path d="M-70 -28 L-8 -4 L-8 4 L-62 34 Z" fill="${BOW}" stroke="${PINK}" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M70 -28 L8 -4 L8 4 L62 34 Z" fill="${BOW}" stroke="${PINK}" stroke-width="1.5" stroke-linejoin="round"/>
  <circle r="22" fill="${PINK}" stroke="#D85A8C" stroke-width="2"/>`;

/** Bow + hearts mark (square), used for favicon / app icon */
const markSvg = (bg = true) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  ${bg ? `<rect width="200" height="200" rx="48" fill="#FFF8FB"/>` : ""}
  <g transform="translate(100 128)">${bow}</g>
  ${heart(100, 62, 1.5, PINK)}
  ${heart(40, 64, 1.15, BOW)}
  ${heart(160, 64, 1.15, LILAC)}
</svg>`;

/** Full logo redraw */
const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" role="img" aria-label="Pretty Little Picks: Little treats, big smiles">
  <circle cx="300" cy="300" r="290" fill="#fff" stroke="#E8DDE8" stroke-width="8"/>
  <g transform="translate(300 160)">${bow}</g>
  ${heart(300, 108, 1.3, PINK)}
  ${heart(210, 140, 1.5, BOW)}
  ${heart(390, 140, 1.5, LILAC)}
  <g fill="${BOW}" font-family="sans-serif" font-size="26">
    <text x="118" y="250">+</text><text x="462" y="250">+</text>
    <text x="133" y="338">+</text><text x="450" y="338">+</text>
  </g>
  <text x="300" y="272" text-anchor="middle" font-family="'Playfair Display', Georgia, serif" font-style="italic" font-size="96" fill="${PINK}">Pretty</text>
  <text x="300" y="336" text-anchor="middle" font-family="'Playfair Display', Georgia, serif" font-style="italic" font-weight="700" font-size="64" fill="${PURPLE}">Little Picks</text>
  <rect x="145" y="378" width="310" height="36" rx="18" fill="${PEACH}"/>
  <text x="300" y="402" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="700" font-size="16" fill="#6B4436">Little treats, big smiles</text>
</svg>`;

/** Illustrated placeholder for packs that don't have photos yet */
const packPlaceholder = (
  title,
  items,
  tint,
) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1200">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFF1F6"/><stop offset="1" stop-color="${tint}"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="1200" fill="url(#bg)"/>
  <rect x="210" y="250" width="780" height="760" rx="48" fill="#ffffff" fill-opacity=".55" stroke="#ffffff" stroke-width="10"/>
  <rect x="210" y="250" width="780" height="70" rx="30" fill="#ffffff" fill-opacity=".8"/>
  ${items
    .map((it, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = 300 + col * 220;
      const y = 400 + row * 260;
      return `<g transform="translate(${x} ${y})">
        <rect width="170" height="190" rx="36" fill="${[BOW, LILAC, PEACH][i % 3]}"/>
        <text x="85" y="112" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="30" fill="#5A2A40">${it}</text>
      </g>`;
    })
    .join("")}
  <g transform="translate(600 210)">${bow}</g>
  <text x="600" y="1110" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="64" fill="#8E4C9B">${title}</text>
</svg>`;

async function main() {
  await mkdir(pub("brand"), { recursive: true });
  await mkdir(pub("products"), { recursive: true });

  // 1. Logo: crop the source to a clean circle on transparent background, export PNG + WebP
  const src = await readFile(pub("brand", "logo-source.jpeg"));
  const size = 1200;
  const circleMask = Buffer.from(
    `<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - 72}" fill="#fff"/></svg>`,
  );
  const logo = await sharp(src)
    .resize(size, size)
    .composite([{ input: circleMask, blend: "dest-in" }])
    .png()
    .toBuffer();
  await sharp(logo).resize(600, 600).png({ compressionLevel: 9 }).toFile(pub("brand", "logo.png"));
  await sharp(logo).resize(600, 600).webp({ quality: 90 }).toFile(pub("brand", "logo.webp"));

  // 2. SVG versions
  await writeFile(pub("brand", "logo.svg"), logoSvg);
  await writeFile(pub("brand", "mark.svg"), markSvg(false));

  // 3. Favicon / app icons (Next.js picks these up from src/app)
  await writeFile(app("icon.svg"), markSvg(true));
  await sharp(Buffer.from(markSvg(true)))
    .resize(180, 180)
    .png()
    .toFile(app("apple-icon.png"));
  await sharp(Buffer.from(markSvg(true)))
    .resize(512, 512)
    .png()
    .toFile(pub("brand", "icon-512.png"));
  await sharp(Buffer.from(markSvg(true)))
    .resize(192, 192)
    .png()
    .toFile(pub("brand", "icon-192.png"));
  // favicon.ico: a 48px PNG inside an ICO container
  const png48 = await sharp(Buffer.from(markSvg(true)))
    .resize(48, 48)
    .png()
    .toBuffer();
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  header.writeUInt8(48, 6);
  header.writeUInt8(48, 7);
  header.writeUInt8(0, 8);
  header.writeUInt8(0, 9);
  header.writeUInt16LE(1, 10);
  header.writeUInt16LE(32, 12);
  header.writeUInt32LE(png48.length, 14);
  header.writeUInt32LE(22, 18);
  await writeFile(app("favicon.ico"), Buffer.concat([header, png48]));

  // 4. Product photos: auto-rotate, cap at 1600px, strip metadata
  const photos = [
    "normal-tissue-blue",
    "normal-tissue-yellow",
    "normal-tissue-purple",
    "normal-tissue-green",
    "normal-tissue-pink",
    "lifestyle-studio",
    "lifestyle-flatlay",
  ];
  for (const p of photos) {
    const file = pub("products", `${p}.jpg`);
    const buf = await readFile(file);
    const out = await sharp(buf)
      .rotate()
      .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 84, mozjpeg: true })
      .toBuffer();
    await writeFile(file, out);
  }
  const founder = await readFile(pub("brand", "founder.jpg"));
  await writeFile(
    pub("brand", "founder.jpg"),
    await sharp(founder)
      .rotate()
      .resize(1200, 1600, { fit: "inside" })
      .jpeg({ quality: 84, mozjpeg: true })
      .toBuffer(),
  );

  // 5. Placeholders for packs without photos yet
  await sharp(
    Buffer.from(
      packPlaceholder("Scrunchie Pack", ["Lotion", "Wipes", "Scrunchie", "Gloss", "Balm"], "#F3D9EE"),
    ),
  )
    .jpeg({ quality: 88 })
    .toFile(pub("products", "scrunchie-pack.jpg"));
  await sharp(Buffer.from(packPlaceholder("Perfume Pack", ["Lotion", "30 ml", "Wipes", "Gloss"], "#FBE0D2")))
    .jpeg({ quality: 88 })
    .toFile(pub("products", "perfume-pack.jpg"));

  console.log("✦ Brand assets generated");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
