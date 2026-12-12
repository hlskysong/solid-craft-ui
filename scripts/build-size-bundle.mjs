/**
 * 为「Core 全量」体积预算生成业务侧真实消费口径的产物。
 *
 * 旧口径是 224 个 dist 文件各自 gzip 后求和：无打包、无摇树、无跨文件字典复用，
 * 每个文件都重复支付 gzip 头与字典，系统性高估约 55 KB。业务侧实际是整包
 * bundle + minify + tree-shaking 后一次压缩，因此改为同构口径：
 *
 *   - 入口：dist/esm/index.js 的具名导出全集（最坏情况：消费者用到全部组件）
 *   - external: solid-js（业务侧已装 peer，不重复计入组件库体积）
 *   - minify + treeShaking，esm 输出，交给 @size-limit/file 做 gzip
 *
 * 配套 .size-limit.json 的 Core 全量条目指向本产物 + 全量 CSS 表。
 */
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outfile = resolve(repoRoot, 'packages/core/dist/.size/full.js');

mkdirSync(dirname(outfile), { recursive: true });

await esbuild.build({
  stdin: {
    contents: "export * from './packages/core/dist/esm/index.js';",
    resolveDir: repoRoot,
    loader: 'js',
    sourcefile: 'scui-full.js',
  },
  bundle: true,
  minify: true,
  treeShaking: true,
  format: 'esm',
  target: 'es2020',
  external: ['solid-js', 'solid-js/*'],
  outfile,
  logLevel: 'info',
});
