import { readdir, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stripTypeScriptTypes } from 'node:module';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const srcRoot = join(root, 'src');
const outRoot = join(root, 'lib');

async function collect(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await collect(full)));
    else if (entry.name.endsWith('.ts')) files.push(full);
  }
  return files;
}

for (const file of await collect(srcRoot)) {
  let code = await readFile(file, 'utf8');
  code = stripTypeScriptTypes(code, { mode: 'strip' });
  code = code.replace(/(from\s+['"])(\.[^'"]+)\.ts(['"])/g, '$1$2.js$3');
  const output = join(outRoot, relative(srcRoot, file)).replace(/\.ts$/, '.js');
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, code);
}

const css = await readFile(join(srcRoot, 'ui/styles.css'), 'utf8');
await mkdir(join(outRoot, 'ui'), { recursive: true });
await writeFile(join(outRoot, 'ui/styles.js'), `export const STYLES = String.raw\`${css}\`;\n`);

console.log('built lib/');
