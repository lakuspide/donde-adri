/**
 * Genera los iconos instalables de la PWA a partir del logotipo oficial.
 *
 * El logotipo original vive en `fotos-originales/logo.webp` y tiene margen
 * transparente; se recorta antes de centrarlo sobre el fondo cálido de la app.
 * Los iconos `maskable` dejan una zona segura mayor para que Android no corte
 * el emblema al aplicar su máscara.
 *
 * Uso: `npm run icons`
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const source = path.join(root, 'fotos-originales/logo.webp');
const iconsDir = path.join(root, 'public/icons');
const background = '#f6f0e6';

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

fs.mkdirSync(iconsDir, { recursive: true });

async function render(size, scale, suffix) {
  const inner = Math.round(size * scale);
  const mark = await sharp(source)
    .trim({ threshold: 1 })
    .resize({ width: inner, height: inner, fit: 'inside' })
    .png()
    .toBuffer();

  const output = path.join(iconsDir, `icon-donde-adri${suffix}-${size}.png`);
  await sharp({
    create: { width: size, height: size, channels: 4, background },
  })
    .composite([{ input: mark, gravity: 'centre' }])
    .png({ compressionLevel: 9, palette: true, quality: 88 })
    .toFile(output);
  console.log(`${path.basename(output).padEnd(36)} ${(fs.statSync(output).size / 1024).toFixed(1)} kB`);
}

for (const size of sizes) {
  await render(size, 0.84, '');
}
for (const size of [192, 512]) {
  await render(size, 0.68, '-maskable');
}

// Apple touch icon: iOS uses 180 px and expects an opaque tile.
await render(180, 0.82, '-apple');

// Favicon PNGs and a small multi-resolution ICO for legacy tabs.
for (const size of [16, 32, 48]) {
  await render(size, 0.84, '-favicon');
}

const pngs = [16, 32, 48].map((size) => ({
  size,
  data: fs.readFileSync(path.join(iconsDir, `icon-donde-adri-favicon-${size}.png`)),
}));

const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(pngs.length, 4);

const directory = Buffer.alloc(16 * pngs.length);
let offset = 6 + directory.length;
pngs.forEach((png, index) => {
  const entry = index * 16;
  directory.writeUInt8(png.size >= 256 ? 0 : png.size, entry);
  directory.writeUInt8(png.size >= 256 ? 0 : png.size, entry + 1);
  directory.writeUInt8(0, entry + 2);
  directory.writeUInt8(0, entry + 3);
  directory.writeUInt16LE(1, entry + 4);
  directory.writeUInt16LE(32, entry + 6);
  directory.writeUInt32LE(png.data.length, entry + 8);
  directory.writeUInt32LE(offset, entry + 12);
  offset += png.data.length;
});

fs.writeFileSync(
  path.join(root, 'public/favicon-donde-adri.ico'),
  Buffer.concat([header, directory, ...pngs.map((png) => png.data)]),
);
console.log('favicon-donde-adri.ico');
