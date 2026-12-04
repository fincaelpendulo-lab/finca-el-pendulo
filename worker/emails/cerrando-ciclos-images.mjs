// Exports the photos of the "Cerrando Ciclos" retreat newsletter (12-13 Dec 2026) to public/email/.
// Run from the repo root: node worker/emails/cerrando-ciclos-images.mjs
import sharp from 'sharp';
import { statSync } from 'node:fs';

const P = 'src/assets/photos';
// name: [source file, width, height]
const PHOTOS = {
  'cc-hero': [`${P}/circulo-lago.jpg`, 1200, 720],
  'cc-cacao': [`${P}/ceremonia-cacao.jpg`, 400, 300],
  'cc-caballos': [`${P}/terapia-con-caballo.jpg`, 400, 300],
  'cc-tambores': [`${P}/tambor-chamanico.jpg`, 400, 300],
  'cc-meditacion': [`${P}/atrio-meditacion.jpg`, 400, 300],
  'cc-temazcal': [`${P}/esp-temazcal-1.jpg`, 400, 300],
  'cc-constelaciones': [`${P}/circulo-mujeres-osho.jpg`, 400, 300],
  'cc-hospedaje': [`${P}/hab-aldeas-2.jpg`, 1200, 600],
};
for (const [name, [src, w, h]] of Object.entries(PHOTOS)) {
  const file = `public/email/${name}.jpg`;
  await sharp(src).rotate().resize(w, h, { fit: 'cover' }).jpeg({ quality: 72, mozjpeg: true }).toFile(file);
  const kb = statSync(file).size / 1024;
  console.log(file, Math.round(kb) + ' KB', kb > 200 ? 'TOO BIG' : '');
}
