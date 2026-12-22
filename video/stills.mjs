// Review stills for the director: one frame per beat (or the frames you pass), tiled into labeled contact sheets.
// Bundles once and reuses one browser, so 30 stills take ~1-2 min instead of 30 separate CLI runs.
// Usage (from render/video):  node stills.mjs <props.json> <outDir> [frame,frame,...] [--comp=Scene3D] [--scale=0.4]
import path from 'node:path';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition, openBrowser } from '@remotion/renderer';

const [propsPath, outDir, framesArg] = process.argv.slice(2);
const opt = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || `=${d}`).split('=')[1];
const gl = opt('gl', process.platform === 'win32' ? 'angle' : 'swangle'); // owner's PC: use the GPU
const comp = opt('comp', 'Scene3D'), scale = Number(opt('scale', '0.4'));
const props = JSON.parse(fs.readFileSync(propsPath, 'utf8'));
fs.mkdirSync(outDir, { recursive: true });

// default: middle of every spoken beat (say segments), so every shot of the story gets looked at
let frames = framesArg && !framesArg.startsWith('--') ? framesArg.split(',').map(Number) : null;
let labels = [];
let every = Number(opt('every', '0')); // --every=1: one still per second of the whole video
if (!frames && !every && !(props.timings?.segments || []).some((s) => s.kind === 'say')) every = 1; // wordless Short: one still per second
if (!frames && every) frames = Array.from({ length: Math.floor((props.timings.duration || 1) / every) }, (_, i) => Math.round((i + 0.5) * every * 30));
if (!frames) {
  const segs = props.timings?.segments || [];
  const beats = []; for (const s of segs) if (s.kind === 'say') beats.push([s.t0, s.t1]); else if (beats.length) beats[beats.length - 1][1] = s.t1;
  // long wordless moments hold several shots: one still every ~2.5 s
  const picks = beats.flatMap(([a, b], i) => { const n = Math.max(1, Math.round((b - a) / 2.5)); return Array.from({ length: n }, (_, k) => [a + ((k + 0.5) / n) * (b - a), `beat ${i}${n > 1 ? ' ' + (k + 1) : ''}`]); });
  frames = picks.map(([t]) => Math.round(t * 30));
  labels = picks.map(([, l]) => l);
}
labels = frames.map((f, i) => `${labels[i] || 'f' + f} @${(f / 30).toFixed(1)}s`);

const needRender = !(process.argv.includes('--reuse') && frames.every((_, i) => fs.existsSync(path.join(outDir, `s${String(i).padStart(3, '0')}.png`))));
const serveUrl = needRender ? await bundle({ entryPoint: path.resolve('src/index.ts'), webpackOverride: (c) => c }) : null;
const browser = needRender ? await openBrowser('chrome', { chromiumOptions: { gl } }) : null;
const composition = needRender ? await selectComposition({ serveUrl, id: comp, inputProps: props, puppeteerInstance: browser, chromiumOptions: { gl } }) : { durationInFrames: 1e9 };
const jpg = process.argv.includes('--jpg'), ext = jpg ? 'jpg' : 'png'; // --jpg: every still has the same pixel format
const done = new Array(frames.length).fill(null);
let next = 0;
const worker = async () => {
  for (let i = next++; i < frames.length; i = next++) {
    const f = Math.min(frames[i], composition.durationInFrames - 1);
    const out = path.join(outDir, `s${String(i).padStart(3, '0')}.${ext}`);
    if (process.argv.includes('--reuse') && fs.existsSync(out)) { done[i] = [out, labels[i]]; continue; }
    try {
      await renderStill({ composition, serveUrl, output: out, frame: f, inputProps: props, scale, imageFormat: jpg ? 'jpeg' : 'png', puppeteerInstance: browser, chromiumOptions: { gl }, timeoutInMilliseconds: 420000, logLevel: 'error' });
      done[i] = [out, labels[i]];
    } catch (e) { console.error(`still ${labels[i]} failed: ${String(e.message || e).split('\n')[0]}`); }
  }
};
// --also=Comp,props.json,out.jpg : one extra still (thumbnail) from the same bundle
const also = opt('also', '');
const extra = async () => {
  if (!also) return;
  const [id, p, output] = also.split(','), inputProps = JSON.parse(fs.readFileSync(p, 'utf8'));
  const c = await selectComposition({ serveUrl, id, inputProps, puppeteerInstance: browser, chromiumOptions: { gl } });
  await renderStill({ composition: c, serveUrl, output, inputProps, scale: 0.5, imageFormat: 'jpeg', puppeteerInstance: browser, chromiumOptions: { gl }, logLevel: 'error' });
};
await Promise.all([...Array.from({ length: Number(opt('jobs', '1')) }, worker), extra()]);
const files = done.filter(Boolean);
if (browser) await browser.close({ silent: true });

// contact sheets: 4 per row, 8 per sheet, beat label burned in (ffmpeg drawtext)
if (process.argv.includes('--nosheet')) { console.log(`${files.length}/${frames.length} stills ok`); process.exit(files.length === frames.length ? 0 : 1); }
const per = 8;
const font = process.platform === 'win32' ? ":fontfile='C\\:/Windows/Fonts/arialbd.ttf'" : '';
for (let s = 0; s * per < files.length; s++) {
  const chunk = files.slice(s * per, s * per + per);
  const inputs = chunk.flatMap(([f]) => ['-i', f]);
  const lab = chunk.map(([, l], i) => `[${i}]scale=320:-2,drawtext=text='${l.replace(/[:']/g, ' ')}'${font}:x=8:y=8:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6[v${i}]`).join(';');
  const pad = chunk.length;
  const xs = Array.from({ length: pad }, (_, i) => `${(i % 4) * 320}_${Math.floor(i / 4) === 0 ? 0 : 'h0'}`);
  const stack = chunk.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=${pad}:layout=${xs.join('|')}:fill=black`;
  const sheet = path.join(outDir, `sheet_${s + 1}.jpg`);
  if (pad === 1) fs.copyFileSync(chunk[0][0], sheet);
  else execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', `${lab};${stack}`, '-frames:v', '1', sheet]);
  console.log(sheet);
}
console.log(`${files.length}/${frames.length} stills ok`);
