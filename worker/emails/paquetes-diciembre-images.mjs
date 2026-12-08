// Exports the images of the "Paquetes Familia y Pareja" newsletter (11-14 Dec 2026) to public/email/.
// Banners come from marketing (2026-12-07-paquetes-whatsapp); the art workshop photo from src/assets/photos.
// Run from the repo root: node worker/emails/paquetes-diciembre-images.mjs
import sharp from 'sharp';
import { statSync } from 'node:fs';

const M = 'marketing/contenidos/2026-12/2026-12-07-paquetes-whatsapp';
const PHOTOS = {
  'pk-familia': [`${M}/newsletter-banner-familia.jpg`, 1200, 600],
  'pk-pareja': [`${M}/newsletter-banner-pareja.jpg`, 1200, 600],
  'pk-taller': ['src/assets/photos/taller-pintura-2.jpg', 1200, 600],
};
for (const [name, [src, w, h]] of Object.entries(PHOTOS)) {
  const file = `public/email/${name}.jpg`;
  await sharp(src).rotate().resize(w, h, { fit: 'cover' }).jpeg({ quality: 78, mozjpeg: true }).toFile(file);
  const kb = statSync(file).size / 1024;
  console.log(file, Math.round(kb) + ' KB', kb > 200 ? 'TOO BIG' : '');
}
