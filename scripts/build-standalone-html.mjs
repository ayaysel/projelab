import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

function optimizeImageToBase64(absPath) {
  try {
    // Compress embedded copy strictly for fast GitHub Pages single-file loading without touching originals
    const buf = execFileSync('convert', [absPath, '-resize', '960x960>', '-strip', '-quality', '76', 'jpg:-']);
    return `data:image/jpeg;base64,${buf.toString('base64')}`;
  } catch {
    const b64 = fs.readFileSync(absPath).toString('base64');
    return `data:image/jpeg;base64,${b64}`;
  }
}

async function buildStandaloneHtml() {
  const distAssetsDir = path.join(rootDir, 'dist', 'assets');
  if (!fs.existsSync(distAssetsDir)) {
    throw new Error('dist/assets bulunamadı. Önce npm run build çalıştırın.');
  }

  const cssFile = fs.readdirSync(distAssetsDir).find((f) => f.endsWith('.css'));
  if (!cssFile) {
    throw new Error('Derlenmiş CSS dosyası bulunamadı.');
  }
  const cssContent = fs.readFileSync(path.join(distAssetsDir, cssFile), 'utf8');

  const result = await esbuild.build({
    entryPoints: [path.join(rootDir, 'src', 'main.tsx')],
    bundle: true,
    minify: true,
    write: false,
    format: 'iife',
    platform: 'browser',
    target: ['es2020'],
    jsx: 'automatic',
    define: {
      'process.env.NODE_ENV': '"production"',
      'import.meta.env.DEV': 'false',
      'import.meta.env.PROD': 'true',
      'import.meta.env.MODE': '"production"',
      'import.meta.env.VITE_STATIC_MODE': '"true"',
    },
    plugins: [
      {
        name: 'ignore-css-imports',
        setup(build) {
          build.onLoad({ filter: /\.css$/ }, () => ({ contents: '', loader: 'js' }));
        },
      },
    ],
  });

  let jsBundle = result.outputFiles[0].text;

  const imagesDir = path.join(rootDir, 'src', 'assets', 'images');
  if (fs.existsSync(imagesDir)) {
    for (const file of fs.readdirSync(imagesDir)) {
      if (!/\.(jpg|jpeg|png|webp)$/i.test(file)) continue;
      const absPath = path.join(imagesDir, file);
      const dataUri = optimizeImageToBase64(absPath);
      jsBundle = jsBundle.split(`./src/assets/images/${file}`).join(dataUri);
      jsBundle = jsBundle.split(`/src/assets/images/${file}`).join(dataUri);
    }
  }

  const safeJs = jsBundle.replace(/<\/script/gi, '<\\/script');
  const safeCss = cssContent.replace(/<\/style/gi, '<\\/style');

  const html = `<!doctype html>
<html lang="tr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>ProjeLab – Fikirden Geleceğe</title>
    <meta name="description" content="7–19 yaş öğrenciler ve öğretmenler için TÜBİTAK 2204-A/B, TEKNOFEST, Erasmus+ KA122/KA210 ve eTwinning proje geliştirme ekosistemi." />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=JetBrains+Mono:wght@400;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet" />
    <style>${safeCss}</style>
  </head>
  <body>
    <div id="root"></div>
    <script>window.__PROJELAB_STANDALONE__ = true; window.process = window.process || { env: { NODE_ENV: 'production' } }; window.global = window.global || window;</script>
    <script>${safeJs}</script>
  </body>
</html>
`;

  const outDir = path.join(rootDir, 'exports');
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, 'projelab-standalone.html');
  fs.writeFileSync(outFile, html, 'utf8');

  const docsDir = path.join(rootDir, 'docs');
  fs.mkdirSync(docsDir, { recursive: true });
  fs.writeFileSync(path.join(docsDir, 'index.html'), html, 'utf8');
  fs.writeFileSync(path.join(docsDir, '404.html'), html, 'utf8');
  fs.writeFileSync(path.join(docsDir, '.nojekyll'), '', 'utf8');

  console.log(`GitHub Pages standalone index.html built: ${outFile} & docs/index.html (${(Buffer.byteLength(html, 'utf8') / 1024 / 1024).toFixed(2)} MB)`);
}

buildStandaloneHtml().catch((err) => {
  console.error(err);
  process.exit(1);
});
