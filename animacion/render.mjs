// node render.mjs props.json salida.mp4 carpetaPublic [fotograma,fotograma...]
// TRAMO=a-b en el entorno: solo esos fotogramas. props.escala = 2 → 2160x3840
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const [props, salida, publico, fotos] = process.argv.slice(2);
const aqui = path.dirname(fileURLToPath(import.meta.url));
const inputProps = JSON.parse(fs.readFileSync(props, 'utf8'));
const serveUrl = await bundle({entryPoint: path.join(aqui, 'src/index.jsx'), publicDir: path.resolve(publico)});
const exe = ['/opt/pw-browsers/chromium_headless_shell', '/opt/pw-browsers/headless_shell'].find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
const comun = {serveUrl, inputProps, browserExecutable: process.env.NAVEGADOR || exe || null, chromeMode: process.env.NAVEGADOR ? 'chrome-for-testing' : 'headless-shell', timeoutInMilliseconds: 120000,
  offthreadVideoCacheSizeInBytes: Number(process.env.CACHE_MB || (inputProps.escala > 1 ? 700 : 2000)) * 1024 * 1024};
const composition = await selectComposition({...comun, id: inputProps.composicion || 'Reel'});
if (fotos) {
  for (const f of fotos.split(',')) {
    await renderStill({...comun, composition, frame: Number(f), output: `${salida}_${f.padStart(4, '0')}.jpeg`, imageFormat: 'jpeg', scale: Number(process.env.ESCALA_FOTO || 0.5)});
  }
} else {
  let ult = -1;
  await renderMedia({...comun, composition, codec: 'h264', scale: Number(process.env.ESCALA || inputProps.escala || 1), frameRange: process.env.TRAMO ? process.env.TRAMO.split('-').map(Number) : null, colorSpace: 'bt709', crf: inputProps.escala > 1 ? (inputProps.duracion > 60 ? 18 : 15) : 17, muted: true, outputLocation: salida, concurrency: Number(process.env.HILOS || 4), imageFormat: 'jpeg', jpegQuality: inputProps.escala > 1 ? 98 : 92,
    onProgress: ({progress}) => { const p = Math.floor(progress * 10); if (p > ult) { ult = p; console.log(`${p * 10}%`); } }});
}
console.log('OK');
