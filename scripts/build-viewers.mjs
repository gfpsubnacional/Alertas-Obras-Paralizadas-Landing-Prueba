import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';

// Commit these static entry pages: GitHub Pages needs no build step or runtime router.
const root = fileURLToPath(new URL('../', import.meta.url));
const template = readFileSync(join(root, 'aplicativo.html'), 'utf8');
for (const [viewer, title] of [
  ['alertas', 'Alertas Tempranas de Obras Públicas Paralizadas en el Perú'],
  ['paralizadas', 'Obras Públicas Paralizadas en el Perú']
]) {
  const page = template
    .replace('<html lang="es">', `<html lang="es" data-viewer="${viewer}">`)
    .replace('<head>', '<head>\n  <base href="../">')
    .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
    .replace(/<h1 class="gfp-header-title">.*?<\/h1>/, `<h1 class="gfp-header-title">${title}</h1>`);
  mkdirSync(join(root, viewer), {recursive: true});
  writeFileSync(join(root, viewer, 'index.html'), page);
}
console.log('Generated independent /alertas/ and /paralizadas/ viewers.');
