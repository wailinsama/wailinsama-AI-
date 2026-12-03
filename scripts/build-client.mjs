import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const pkg = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'));

// DSH 的客户端模块表要求浏览器侧是单文件 CJS，并自行注册到 __ModuleLoader__
const wrapperStart = `window.__ModuleLoader__.load({
  id: ${JSON.stringify(pkg.name)},
  factory(require) {
    const module = { exports: {} };
    (function (module, exports, require) {`;
const wrapperEnd = `    })(module, module.exports, require);
    const plugin = module.exports;
    return { inject: plugin.inject, apply: (ctx) => plugin.apply(ctx, require) };
  },
});`;

await build({
  entryPoints: [resolve(root, 'lib/plugin/client.js')],
  bundle: true,
  format: 'cjs',
  platform: 'browser',
  target: ['es2020'],
  external: ['react'],
  outfile: resolve(root, 'lib/plugin/client.bundle.js'),
  banner: { js: wrapperStart },
  footer: { js: wrapperEnd },
  legalComments: 'none',
  logLevel: 'info',
});
