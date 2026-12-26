/* Builds the phone-browser version. Every path is made relative, so the folder runs from any address.
   node scripts/web.mjs <out folder> */
import {execFileSync} from 'node:child_process';
import {cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
const out = resolve(process.argv[2] || 'web-build'), tmp = mkdtempSync(join(tmpdir(), 'adamade-'));
execFileSync('npx', ['expo', 'export', '--platform', 'web', '--output-dir', tmp], {stdio: 'inherit', env: {...process.env, EXPO_NO_TELEMETRY: '1'}});
mkdirSync(join(out, 'fonts'), {recursive: true});
const js = join(tmp, '_expo/static/js/web'), name = readdirSync(js).find(f => f.endsWith('.js')), fonts = join(tmp, 'assets/assets/fonts');
let code = readFileSync(join(js, name), 'utf8');
for (const f of readdirSync(fonts)) { const short = f.replace(/\.[0-9a-f]{32}\./, '.'); cpSync(join(fonts, f), join(out, 'fonts', short)); code = code.replaceAll(`"/assets/assets/fonts/${f}"`, `"./fonts/${short}"`); }
if (/"\/assets\/assets\//.test(code)) throw new Error('an asset path was left absolute');
writeFileSync(join(out, 'app.js'), code);
for (const f of ['icon-180.png', 'icon-512.png', 'manifest.webmanifest', 'figures.webp']) cpSync(join(tmp, f), join(out, f));
let html = readFileSync(join(tmp, 'index.html'), 'utf8').replace(/<link rel="icon"[^>]*>/, '<link rel="icon" href="icon-180.png" type="image/png">').replace(/src="\/_expo[^"]+"/, 'src="app.js"').replace('href="/icon-180.png"', 'href="icon-180.png"').replace('href="/manifest.webmanifest"', 'href="manifest.webmanifest"');
if (/(src|href)="\//.test(html)) throw new Error('a page path was left absolute');
writeFileSync(join(out, 'index.html'), html);
rmSync(tmp, {recursive: true, force: true});
console.log('Built', out);
