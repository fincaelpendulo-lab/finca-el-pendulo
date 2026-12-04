// Exports the images of the "Cerrando Ciclos" retreat newsletter (12-13 Dec 2026) to public/email/.
// Carlos asked (2026-12-04) for his two flyers plus stock photos, no Finca photos. Sources live in
// worker/emails/cerrando-ciclos/fuentes (stock from Openverse: CC0, CC BY and CC BY-SA, credited in the email).
// Run from the repo root: node worker/emails/cerrando-ciclos-images.mjs
import sharp from 'sharp';
import { statSync } from 'node:fs';

const F = 'worker/emails/cerrando-ciclos/fuentes';
// name: [source file, width, height or null to keep the proportion]
const PHOTOS = {
  'cc-flyer-retiro': [`${F}/flyer-retiro.jpg`, 854, null],
  'cc-flyer-precios': [`${F}/flyer-precios.jpg`, 854, null],
  'cc-cacao': [`${F}/stock-cacao.jpg`, 400, 300],
  'cc-caballos': [`${F}/stock-caballo.jpg`, 400, 300],
  'cc-tambores': [`${F}/stock-tambor.jpg`, 400, 300],
  'cc-meditacion': [`${F}/stock-vela.jpg`, 400, 300],
  'cc-temazcal': [`${F}/stock-temazcal.jpg`, 400, 300],
  'cc-constelaciones': [`${F}/stock-raices.jpg`, 400, 300],
};
for (const [name, [src, w, h]] of Object.entries(PHOTOS)) {
  const file = `public/email/${name}.jpg`;
  await sharp(src).rotate().resize(w, h ?? undefined, { fit: 'cover' }).jpeg({ quality: 74, mozjpeg: true }).toFile(file);
  const kb = statSync(file).size / 1024;
  console.log(file, Math.round(kb) + ' KB', kb > 200 ? 'TOO BIG' : '');
}
