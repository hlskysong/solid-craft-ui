import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import solid from 'vite-plugin-solid';
import { collectSources } from '../../scripts/collect-sources.mjs';
import { PACKAGE_NAMES } from '../../scripts/scope.mjs';

const srcDir = resolve(import.meta.dirname, 'src');
const entries = collectSources(srcDir).map((rel) => resolve(srcDir, rel));

/**
 * 方案 A 扁平无 scope 后，兄弟包叫 solid-craft-icons / solid-craft-tokens，
 * 不再共享 `solid-craft/` 目录前缀；用单点定义的包名精确匹配（含子路径），
 * 否则兄弟包会被误打进本包 bundle，破坏 workspace 包边界。
 */
const workspacePackageRe = new RegExp(`^(?:${Object.values(PACKAGE_NAMES).join('|')})(?:/|$)`);

export default defineConfig({
  plugins: [solid()],
  build: {
    minify: false,
    sourcemap: true,
    outDir: 'dist/esm',
    emptyOutDir: true,
    lib: {
      entry: entries,
      formats: ['es'],
    },
    rollupOptions: {
      external: (id) =>
        /^solid-js(\/|$)/.test(id) ||
        workspacePackageRe.test(id) ||
        // big.js 只在 Statistic 的十进制格式化里用到（T5-12）。它是运行时依赖、
        // 不是需要打进本包的内部实现：保持 external 才能让消费方按自己的依赖树
        // 解析，避免同一份 big.js 在产物里复制一份（也会带出 CJS 互操作 helper）。
        id === 'big.js' ||
        id.startsWith('@kobalte/') ||
        id.startsWith('@tanstack/') ||
        id.startsWith('@internationalized/') ||
        id.startsWith('@floating-ui/'),
      output: {
        preserveModules: true,
        preserveModulesRoot: srcDir,
        entryFileNames: '[name].js',
        chunkFileNames: '[name].js',
      },
    },
  },
});
