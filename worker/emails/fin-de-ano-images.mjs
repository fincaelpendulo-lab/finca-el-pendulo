// Exports the images of the "Hospédate de aquí a fin de año" newsletter (Dec 2026) to public/email/.
// Plain crops go through sharp; the ones with headlines set on the photo are rendered with headless Chrome
// (brand fonts from node_modules) so the text never breaks in dark mode or Outlook.
// Run from the repo root: node worker/emails/fin-de-ano-images.mjs
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const P = resolve('src/assets/photos');
const NR = resolve('node_modules/@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2');
const TS = resolve('node_modules/@fontsource/tenor-sans/files/tenor-sans-latin-400-normal.woff2');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const TMP = mkdtempSync(join(tmpdir(), 'fa-'));

const save = async (input, name) => {
  const file = `public/email/${name}.jpg`;
  await sharp(input).jpeg({ quality: 80, mozjpeg: true }).toFile(file);
  const kb = statSync(file).size / 1024;
  console.log(file, Math.round(kb) + ' KB', kb > 220 ? 'TOO BIG' : '');
};
const crop = async (src, name, w, h, pos = 'centre') =>
  save(await sharp(`${P}/${src}.jpg`).rotate().resize(w, h, { fit: 'cover', position: pos }).toBuffer(), name);

// Renders an HTML card (w x h) with the photo as background and returns a PNG buffer.
const card = (name, w, h, photo, inner, overlay) => {
  const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:N;src:url(file://${NR})} @font-face{font-family:T;src:url(file://${TS})}
*{margin:0;box-sizing:border-box} html,body{width:${w}px;height:${h}px;overflow:hidden}
.c{position:relative;width:${w}px;height:${h}px;background:url(file://${P}/${photo}.jpg) center/cover;font-family:T;color:#fff}
.o{position:absolute;inset:0;background:${overlay}} .i{position:absolute;inset:0;padding:84px 88px;display:flex;flex-direction:column}
.k{font-size:24px;letter-spacing:.32em;text-transform:uppercase} .t{font-family:N;font-weight:400;line-height:1.02;letter-spacing:-.01em}
.r{height:2px;width:72px;background:#fff;opacity:.8}
</style><div class="c"><div class="o"></div><div class="i">${inner}</div></div>`;
  const f = join(TMP, `${name}.html`), png = join(TMP, `${name}.png`);
  writeFileSync(f, html);
  execFileSync(CHROME, ['--headless=new', '--allow-file-access-from-files', '--hide-scrollbars', '--force-device-scale-factor=1',
    `--window-size=${w},${h}`, `--screenshot=${png}`, '--virtual-time-budget=3000', `file://${f}`], { stdio: 'ignore' });
  return png;
};

// Hero: horseback ride under the trees, headline on top.
await save(card('fa-hero', 1200, 1380, 'cabalgata', `
  <p class="k" style="margin-bottom:34px">Hasta el 31 de diciembre</p>
  <h1 class="t" style="font-size:118px;max-width:960px">Cierra el año en el campo</h1>
  <div style="flex:1"></div>
  <div class="r" style="margin-bottom:28px"></div>
  <p style="font-size:34px;line-height:1.35;max-width:820px">Desayuno y paseo a caballo incluidos en cada noche.</p>`,
  'linear-gradient(180deg,rgba(30,32,22,.62) 0%,rgba(30,32,22,.08) 36%,rgba(30,32,22,0) 58%,rgba(30,32,22,.66) 100%)'), 'fa-hero');

// New Year: bonfire under string lights.
await save(card('fa-anonuevo', 1200, 1000, 'vat-meditacion-fogata', `
  <p class="k" style="margin-bottom:30px;color:#f1d9b9">31 de diciembre · Año Nuevo</p>
  <h2 class="t" style="font-size:104px;max-width:900px">Recibe el 2027 junto al fuego</h2>
  <div style="flex:1"></div>
  <p style="font-size:30px;line-height:1.4;max-width:860px">Cena de año nuevo, fogata y el concierto “Mitos y mantras”, con hospedaje.</p>`,
  'linear-gradient(180deg,rgba(20,18,14,.78) 0%,rgba(20,18,14,.2) 45%,rgba(20,18,14,.25) 62%,rgba(20,18,14,.82) 100%)'), 'fa-anonuevo');

// Plain photos.
await crop('cocina-tortillas', 'fa-desayuno', 600, 600);
await crop('paseo-caballo', 'fa-caballo', 600, 600, 'right');
await crop('stock-ninos-pintura', 'fa-ninos', 600, 600);
await crop('vat-yoga-terraza', 'fa-yoga', 600, 720);
await crop('taller-ceramica', 'fa-taller', 600, 720);

// Room mosaic: penthouse jacuzzi large on the left, terrace and pool stacked on the right.
const m = async (src, w, h) => sharp(`${P}/${src}.jpg`).rotate().resize(w, h, { fit: 'cover' }).toBuffer();
await save(await sharp({ create: { width: 1200, height: 800, channels: 3, background: '#ffffff' } }).composite([
  { input: await m('hab-penthouse-3', 788, 800), left: 0, top: 0 },
  { input: await m('terraza-agaves', 400, 396), left: 800, top: 0 },
  { input: await m('alberca-01', 400, 396), left: 800, top: 404 },
]).png().toBuffer(), 'fa-mosaico');
