// Packs the game into one HTML file that opens with a double click: dist/counterpunch.html
import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const read = (path, encoding = 'utf8') => readFile(new URL(`../${path}`, import.meta.url), encoding);
const inline = (code) => code.replaceAll('</script', '<\\/script');

const { outputFiles } = await build({
  entryPoints: ['src/main.js'], bundle: true, format: 'esm', target: 'es2022', charset: 'utf8', write: false,
});
const locales = Object.fromEntries(await Promise.all(
  ['en', 'pt-BR', 'es'].map(async (code) => [code, JSON.parse(await read(`src/locales/${code}.json`))]),
));

let css = await read('src/styles.css');
for (const [, file] of css.matchAll(/url\((fonts\/[\w-]+\.woff2)\)/g)) {
  css = css.replace(file, `data:font/woff2;base64,${await read(`src/${file}`, 'base64')}`);
}
const icon = `data:image/svg+xml;base64,${await read('src/favicon.svg', 'base64')}`;

const html = (await read('index.html'))
  .replace('src/favicon.svg', () => icon)
  .replace('<link rel="stylesheet" href="src/styles.css">', () => `<style>\n${css}</style>`)
  .replace('<script type="module" src="src/main.js"></script>', () =>
    `<script>globalThis.COUNTERPUNCH_LOCALES = ${inline(JSON.stringify(locales))};</script>\n<script type="module">\n${inline(outputFiles[0].text)}</script>`);

await mkdir(new URL('../dist/', import.meta.url), { recursive: true });
await writeFile(new URL('../dist/counterpunch.html', import.meta.url), html);
console.log(`dist/counterpunch.html (${Math.round(html.length / 1024)} KB)`);
