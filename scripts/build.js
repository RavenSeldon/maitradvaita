import { mkdir, cp, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { loadData } from '../src/core/load.js';
import { readManifest } from '../src/core/manifests.js';
import { loadI18n } from '../src/core/i18n-load.js';
import { writeStaticReadingArchive } from './static-reading.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = join(root, 'dist');
await mkdir(out, { recursive: true });
for (const file of ['index.html', 'src/app', 'src/core', 'public', 'docs', 'src/data', 'manifests', 'xi']) {
  await cp(join(root, file), join(out, file), { recursive: true });
}
const data = { ...loadData(), chambers: readManifest('chambers').chambers, music: readManifest('music'), i18n: loadI18n() };
await writeFile(join(out, 'data.json'), JSON.stringify(data));
const readingPages = await writeStaticReadingArchive(out,data);
console.log(`Built ${readingPages} accessible, no-JavaScript reading pages in dist/reading/.`);
console.log('Built the palace in dist/ · static, self-contained, no external runtime services.');
