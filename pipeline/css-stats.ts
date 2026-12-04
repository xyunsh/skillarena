/**
 * Writes `css` (custom CSS size, rules, classes, single-use classes) into each run's meta.json, from its index.html.
 * Covers output/ and every output-ext/ set. Free and local; safe to rerun (only changes meta.json when the numbers do).
 * Usage: npm run css-stats [-- --skill a,b]
 */
import fs from 'node:fs';
import path from 'node:path';
import { cssStats, extSets, listRunDirs, readMeta, writeMeta } from './lib.ts';

const i = process.argv.indexOf('--skill');
const skills = i > -1 ? process.argv[i + 1].split(',') : undefined;
let changed = 0, total = 0;
for (const ext of [undefined, ...extSets()]) {
  for (const r of listRunDirs({ skills, ext })) {
    const meta = readMeta(r.dir);
    const f = path.join(r.dir, 'index.html');
    if (!meta || meta.status !== 'ok' || !fs.existsSync(f)) continue;
    total++;
    const css = cssStats(fs.readFileSync(f, 'utf8'));
    if (JSON.stringify(meta.css) === JSON.stringify(css)) continue;
    writeMeta(r.dir, { ...meta, css });
    changed++;
  }
}
console.log(`css-stats: ${total} page(s), ${changed} meta.json updated`);
