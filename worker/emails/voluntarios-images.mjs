// Exports the images of the volunteers newsletter (openings in January and February 2027) to public/email/.
// The hero is rendered with headless Chrome so the headline uses the brand fonts in every mail client.
// Small text in the hero is at least 40 px: phones show the 1200 px image at about a third of its size.
// Run from the repo root: node worker/emails/voluntarios-images.mjs
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, writeFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const P = resolve('src/assets/photos');
const NR = resolve('node_modules/@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2');
const TS = resolve('node_modules/@fontsource/tenor-sans/files/tenor-sans-latin-400-normal.woff2');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const TMP = mkdtempSync(join(tmpdir(), 'vo-'));

const save = async (input, name) => {
  const file = `public/email/${name}.jpg`;
  await sharp(input).jpeg({ quality: 74, mozjpeg: true }).toFile(file);
  const kb = statSync(file).size / 1024;
  console.log(file, Math.round(kb) + ' KB', kb > 260 ? 'TOO BIG' : '');
};

// Hero: terracotta block with the headline, the volunteers' group photo below.
const W = 1200, H = 1420, TOP = 530;
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:N;src:url(file://${NR})} @font-face{font-family:T;src:url(file://${TS})}
*{margin:0;box-sizing:border-box} body{width:${W}px;height:${H}px;overflow:hidden;background:#8b2d1e;color:#fff}
.t{height:${TOP}px;padding:84px 88px 0} .k{font:400 40px/1 T;letter-spacing:.2em;text-transform:uppercase;color:#f1d9b9;margin-bottom:44px}
h1{font:400 156px/.98 N;letter-spacing:-.02em} .f{height:${H - TOP}px;background:url(file://${P}/voluntariado-1.jpg) center 62%/cover}
</style><div class="t"><p class="k">Voluntariado</p><h1>Hay lugar para ti en la Finca</h1></div><div class="f"></div>`;
writeFileSync(join(TMP, 'h.html'), html);
// On a busy Mac Chrome writes the screenshot and then crashes while closing: only a missing file is an error.
try { execFileSync(CHROME, ['--headless=new', '--allow-file-access-from-files', '--hide-scrollbars', '--force-device-scale-factor=1',
  `--window-size=${W},${H}`, `--screenshot=${join(TMP, 'h.png')}`, '--virtual-time-budget=3000', `file://${join(TMP, 'h.html')}`], { stdio: 'ignore', timeout: 45000 }); }
catch (e) { if (!existsSync(join(TMP, 'h.png'))) throw e; }
await save(join(TMP, 'h.png'), 'vo-hero');

// Mosaic: life at the Finca.
const m = (src, w, h, position = 'centre') => sharp(`${P}/${src}.jpg`).rotate().resize(w, h, { fit: 'cover', position }).toBuffer();
await save(await sharp({ create: { width: 1200, height: 1212, channels: 3, background: '#ffffff' } }).composite([
  { input: await m('lavanda-invernadero', 1200, 600), left: 0, top: 0 },
  { input: await m('canto-ukulele', 594, 600), left: 0, top: 612 },
  { input: await m('vat-burro', 594, 600), left: 606, top: 612 },
]).png().toBuffer(), 'vo-mosaico');
