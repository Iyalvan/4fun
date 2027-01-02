// Run from any directory after editing the website, then commit sw.js with the edits.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));

const files = ['index.html', 'manifest.webmanifest'];
for (const folder of ['activities','arcade','assets','discover','memory','play','playroom']) {
  for (const path of readdirSync(folder,{recursive:true})) {
    if (/\.(js|css|svg|ttf|png)$/.test(path)) files.push(folder + '/' + path.replaceAll('\\','/'));
  }
}
const worker = readFileSync('sw.js','utf8');
const source = worker.slice(worker.indexOf('// Worker implementation'));
const hash = createHash('sha256').update(source);
for (const file of files.sort()) hash.update(file).update(readFileSync(file));
const id = hash.digest('hex').slice(0,16);
const header = '// Generated list. Run node tools/release.mjs after editing.\n' +
  "const BUILD = '" + id + "';\nconst FILES = " + JSON.stringify(files,null,2) + ';\n\n';
writeFileSync('sw.js', header + source);
console.log(files.length + ' local files in ' + id);
