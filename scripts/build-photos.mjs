/**
 * Normaliza y comprime las fotos del local.
 *
 * Los originales viven en `fotos-originales/` (fuera de `public/`, así no se
 * despliegan). Este script genera WebP a varios anchos en
 * `public/images/donde-adri/fotos/`, con recorte opcional para quitar los
 * rótulos publicitarios que traen algunas imágenes.
 *
 * Uso: `npm run fotos`
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const source = path.join(root, 'fotos-originales');
const target = path.join(root, 'public/images/donde-adri/fotos');

/**
 * `crop` recorta antes de escalar: [izquierda, superior, ancho, alto] en
 * píxeles del original. Las fotos con texto de anuncio se recortan a la
 * comida para que no compitan con el texto de la interfaz.
 */
const photos = [
  { file: 'fachada.jpg', out: 'fachada', widths: [480, 640, 960, 1440] },
  { file: 'interior-donde-adri.jpg', out: 'interior', widths: [480, 640, 960, 1440, 1920] },
  { file: 'frutas-categoria.jpg', out: 'frutas-categoria', widths: [480, 640, 960] },
  { file: 'fruta-mora.jpg', out: 'fruta-mora', widths: [480, 640, 960] },
  { file: 'fruta-maracuya.jpg', out: 'fruta-maracuya', widths: [480, 640, 960] },
  { file: 'fruta-guanabana.jpg', out: 'fruta-guanabana', widths: [480, 640, 960] },
  { file: 'fruta-pina.jpg', out: 'fruta-pina', widths: [480, 640, 960] },
  { file: 'fruta-guayaba.jpg', out: 'fruta-guayaba', widths: [480, 640, 960] },
  { file: 'fruta-lulo.jpg', out: 'fruta-lulo', widths: [480, 640, 960] },
  { file: 'fruta-tomate-arbol.jpg', out: 'fruta-tomate-arbol', widths: [480, 640, 960] },
  { file: 'fruta-mango.jpg', out: 'fruta-mango', widths: [480, 640, 960] },
  { file: 'fruta-papaya.jpg', out: 'fruta-papaya', widths: [480, 640, 960] },
  { file: 'arepas.jpg', out: 'arepas', widths: [480, 640, 960] },
  { file: 'chuletas.jpg', out: 'chuletas', widths: [480, 640, 960] },
  { file: 'bandeja-paisa.jpg', out: 'bandeja-paisa', widths: [480, 640, 960] },
  {
    // Wide crop for the home promo banner: the plate, not the beans pot.
    file: 'bandeja-paisa.jpg',
    out: 'bandeja-paisa-banner',
    widths: [480, 640, 960],
    crop: [60, 720, 1030, 560],
  },
  { file: 'dorada-frita.jpg', out: 'dorada-frita', widths: [480, 640, 960] },
  { file: 'hamburguesa.jpg', out: 'hamburguesa', widths: [480, 640, 960] },
  { file: 'sandwich-qbanos.jpg', out: 'sandwich-qbanos', widths: [480, 640, 960] },
  { file: 'super-patacon.jpg', out: 'super-patacon', widths: [480, 640, 960] },
  { file: 'alitas.jpg', out: 'alitas', widths: [480, 640, 960] },
  {
    file: 'empanadas.jpg',
    out: 'empanadas',
    widths: [480, 640, 960],
    crop: [60, 20, 1190, 840],
  },
  {
    file: 'cazuela-mariscos.jpg',
    out: 'cazuela-mariscos',
    widths: [480, 640, 960],
    crop: [70, 460, 1080, 600],
  },
  {
    file: 'sancocho.jpg',
    out: 'sancocho',
    widths: [480, 640, 960],
    crop: [0, 800, 1066, 800],
  },
  { file: 'bebida-frutas.jpg', out: 'bebida-frutas', widths: [480, 640, 960] },
  { file: 'logo.webp', out: 'logo', widths: [240, 480, 720], quality: 82, trim: true },
  { file: 'menu-dia.jpg', out: 'menu-dia', widths: [480, 640, 960], quality: 80 },
  { file: 'cerveza-corona.jpg', out: 'cerveza-corona', widths: [480, 640, 960] },
  { file: 'cerveza-san-miguel.jpg', out: 'cerveza-san-miguel', widths: [480, 640, 960] },
  { file: 'cerveza-heineken.jpg', out: 'cerveza-heineken', widths: [480, 640, 960] },
  { file: 'cerveza-club-colombia.jpg', out: 'cerveza-club-colombia', widths: [480, 640, 960] },
  { file: 'cerveza-desperados.jpg', out: 'cerveza-desperados', widths: [480, 640, 960] },
  { file: 'cerveza-estrella-damm.jpg', out: 'cerveza-estrella-damm', widths: [480, 640, 960] },
  { file: 'cerveza-miller.jpg', out: 'cerveza-miller', widths: [480, 640, 960] },
  { file: 'cerveza-voll-damm.jpg', out: 'cerveza-voll-damm', widths: [480, 640, 960] },
  { file: 'cerveza-free-damm.jpg', out: 'cerveza-free-damm', widths: [480, 640, 960] },
  { file: 'cerveza-budweiser.jpg', out: 'cerveza-budweiser', widths: [480, 640, 960] },
  { file: 'refresco-coca-cola-botella.jpg', out: 'refresco-cola', widths: [480, 640, 960] },
  { file: 'refresco-coca-cola-zero-botella.jpg', out: 'refresco-cola-zero', widths: [480, 640, 960] },
  { file: 'refresco-sprite-botella.jpg', out: 'refresco-lima-limon', widths: [480, 640, 960] },
  { file: 'refresco-nestea-botella.jpg', out: 'refresco-te-helado', widths: [480, 640, 960] },
  { file: 'refresco-tonica-schweppes.jpg', out: 'refresco-tonica', widths: [480, 640, 960] },
  { file: 'refresco-tonica-pink-schweppes.jpg', out: 'refresco-tonica-pink', widths: [480, 640, 960] },
  { file: 'refresco-postobon-manzana.jpg', out: 'refresco-postobon-manzana', widths: [480, 640, 960] },
  { file: 'refresco-postobon-uva.jpg', out: 'refresco-postobon-uva', widths: [480, 640, 960] },
  { file: 'refresco-postobon-colombiana.jpg', out: 'refresco-postobon-colombiana', widths: [480, 640, 960] },
  { file: 'refresco-pony-malta.jpg', out: 'refresco-pony-malta', widths: [480, 640, 960] },
  { file: 'refresco-vichy-catalan.jpg', out: 'refresco-vichy-catalan', widths: [480, 640, 960] },
  { file: 'agua-mineral.jpg', out: 'agua-mineral', widths: [480, 640, 960] },
  { file: 'cacaolat.jpg', out: 'cacaolat', widths: [480, 640, 960] },
  { file: 'cafe-con-leche.jpg', out: 'cafe-con-leche', widths: [480, 640, 960] },
  { file: 'refresco-fanta-limon.jpg', out: 'refresco-fanta-limon', widths: [480, 640, 960] },
  { file: 'refresco-fanta-maracuya.jpg', out: 'refresco-fanta-maracuya', widths: [480, 640, 960] },
  { file: 'refresco-aquarius-limon.jpg', out: 'refresco-aquarius-limon', widths: [480, 640, 960] },
  { file: 'refresco-aquarius-naranja.jpg', out: 'refresco-aquarius-naranja', widths: [480, 640, 960] },
  { file: 'picada.jpg', out: 'picada', widths: [480, 640, 960] },
  { file: 'sobrebarriga.jpg', out: 'sobrebarriga', widths: [480, 640, 960] },
  { file: 'lengua-salsa.jpg', out: 'lengua-salsa', widths: [480, 640, 960] },
];

fs.mkdirSync(target, { recursive: true });

let total = 0;
for (const photo of photos) {
  const input = path.join(source, photo.file);
  if (!fs.existsSync(input)) {
    console.warn(`Falta ${photo.file}, se omite.`);
    continue;
  }

  for (const width of photo.widths) {
    let pipeline = sharp(input).rotate();
    if (photo.trim) {
      pipeline = pipeline.trim({ threshold: 1 });
    }
    if (photo.crop) {
      const [left, top, cropWidth, cropHeight] = photo.crop;
      pipeline = pipeline.extract({
        left,
        top,
        width: cropWidth,
        height: cropHeight,
      });
    }

    const name = `${photo.out}-${width}.webp`;
    const output = path.join(target, name);
    const info = await pipeline
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: photo.quality ?? 68, effort: 6, smartSubsample: true })
      .toFile(output);

    total += info.size;
    console.log(`${name.padEnd(32)} ${(info.size / 1024).toFixed(1)} kB`);
  }
}

// Social preview: keep the restaurant recognizable in link cards, with the
// newly uploaded transparent logo centered over a subdued photo of the room.
const socialTarget = path.join(root, 'public/images/donde-adri/og-card.jpg');
const socialBackground = await sharp(path.join(source, 'interior-donde-adri.jpg'))
  .rotate()
  .resize(1200, 630, { fit: 'cover' })
  .modulate({ brightness: 0.48, saturation: 0.72 })
  .blur(4)
  .toBuffer();
const socialLogo = await sharp(path.join(source, 'logo.webp'))
  .resize(620, 560, { fit: 'inside', withoutEnlargement: false })
  .png()
  .toBuffer();
const socialScrim = Buffer.from(
  '<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="s"><stop stop-color="#050505" stop-opacity=".52"/><stop offset=".5" stop-color="#050505" stop-opacity=".18"/><stop offset="1" stop-color="#050505" stop-opacity=".52"/></linearGradient></defs><rect width="1200" height="630" fill="url(#s)"/></svg>',
);
await sharp(socialBackground)
  .composite([{ input: socialScrim }, { input: socialLogo, gravity: 'centre' }])
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile(socialTarget);
const socialSize = fs.statSync(socialTarget).size;
console.log(`og-card.jpg`.padEnd(32) + ` ${(socialSize / 1024).toFixed(1)} kB`);

console.log(`\n${(total / 1024).toFixed(0)} kB en total.`);
