// Render several 2D thumbnails with one bundle:  node thumbs.mjs <out dir> <props.json> [props.json ...]
import path from 'node:path'; import fs from 'node:fs';
import { bundle } from '@remotion/bundler'; import { renderStill, selectComposition, openBrowser } from '@remotion/renderer';
const [out, ...files] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), webpackOverride: (c) => c }), browser = await openBrowser('chrome');
for (const f of files) { const inputProps = JSON.parse(fs.readFileSync(f, 'utf8')); const composition = await selectComposition({ serveUrl, id: 'ToonThumb', inputProps, puppeteerInstance: browser });
  await renderStill({ composition, serveUrl, output: path.join(out, path.basename(f, '.json') + '.jpg'), inputProps, imageFormat: 'jpeg', scale: 0.5, puppeteerInstance: browser }); }
await browser.close({ silent: true }); process.exit(0);
