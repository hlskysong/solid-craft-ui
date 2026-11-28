/**
 * T5-01：1 万行虚拟滚动帧率实测（机器背书）。
 *
 * 只用仓库自带的 docs Demo 与 bundled chromium：启动 4173 → 打开
 * /components/table/virtual?standalone=1 → 在真实浏览器里逐帧改 scrollTop，
 * 采集 requestAnimationFrame 的帧间隔，输出可复验的 JSON 证据到
 * tests/e2e/results/virtual-fps.json。
 *
 * 判据：平均帧率 ≥ 60fps 且 p95 帧时长 ≤ 20ms（允许一帧调度抖动，但
 * 不允许窗口化渲染把整段滚动拖到 30fps）。脚本退出码即门禁结果。
 */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { chromium } from '@playwright/test';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const baseUrl = 'http://127.0.0.1:4173';
const resultPath = join(repoRoot, 'tests', 'e2e', 'results', 'virtual-fps.json');

async function waitForServer(timeoutMs = 120_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(baseUrl);
      if (response.ok) return;
    } catch {
      // server 尚未就绪
    }
    await new Promise((done) => setTimeout(done, 300));
  }
  throw new Error(`docs dev server 未在 ${timeoutMs} ms 内就绪（${baseUrl}）`);
}

// detached：把 dev server 放进独立进程组。vite 退出时会向进程组广播 SIGTERM，
// 同组会让测量脚本自己也收到信号（退出码 143），即使证据已经写完。
const server = spawn('pnpm', ['--filter', 'solid-craft-ui-docs', 'dev'], {
  cwd: repoRoot,
  stdio: ['ignore', 'pipe', 'pipe'],
  detached: true,
});
let browser;

try {
  await waitForServer();

  browser = await chromium.launch({ channel: 'chromium', headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto(`${baseUrl}/components/table/virtual?standalone=1`, { waitUntil: 'networkidle' });
  await page.locator('[data-scui-virtual]').waitFor({ state: 'visible' });
  // 等 onMount 的窗口化接管完成：占位行出现即说明已切到可见窗口。
  await page.locator('[data-scui-role="virtual-spacer"]').first().waitFor({ state: 'attached' });

  const measured = await page.evaluate(async () => {
    const scroller = document.querySelector('[data-scui-virtual]');
    if (!(scroller instanceof HTMLElement)) throw new Error('未找到虚拟滚动容器');
    const rowCount = Number(scroller.getAttribute('data-scui-row-count') ?? '0');
    const rowHeight = 40;
    const deltas = [];
    let last = performance.now();
    const steps = 180;
    for (let index = 0; index < steps; index += 1) {
      await new Promise((done) => requestAnimationFrame(done));
      const now = performance.now();
      if (index > 0) deltas.push(now - last);
      last = now;
      scroller.scrollTop = (index / steps) * rowCount * rowHeight;
    }
    const sorted = [...deltas].toSorted((left, right) => left - right);
    const mean = deltas.reduce((sum, delta) => sum + delta, 0) / deltas.length;
    const p95 = sorted[Math.floor(sorted.length * 0.95)] ?? mean;
    return {
      rows: rowCount,
      frames: deltas.length,
      avgFrameMs: Number(mean.toFixed(3)),
      avgFps: Number((1000 / mean).toFixed(2)),
      p95FrameMs: Number(p95.toFixed(3)),
      maxFrameMs: Number((sorted.at(-1) ?? mean).toFixed(3)),
      visibleRows: document.querySelectorAll('[data-scui-virtual-index]').length,
      sparse: document.querySelectorAll('[data-scui-role="virtual-spacer"]').length,
      ariaRowCount:
        document.querySelector('table[aria-rowcount]')?.getAttribute('aria-rowcount') ?? null,
    };
  });

  const passed = measured.avgFps >= 60 && measured.p95FrameMs <= 20 && measured.rows === 10000;
  const evidence = {
    task: 'T5-01',
    scenario: '/components/table/virtual?standalone=1',
    browser: 'bundled chromium (headless, channel=chromium)',
    measuredAt: new Date().toISOString(),
    passed,
    ...measured,
  };
  mkdirSync(dirname(resultPath), { recursive: true });
  writeFileSync(resultPath, `${JSON.stringify(evidence, null, 2)}\n`, 'utf8');

  console.log(
    `[virtual-fps] ${measured.rows} 行 / ${measured.frames} 帧 · 平均 ${measured.avgFps} fps · p95 ${measured.p95FrameMs} ms · 可见行 ${measured.visibleRows} · 占位行 ${measured.sparse} · ${passed ? 'PASS' : 'FAIL'}`,
  );
  console.log(`[virtual-fps] 证据：${resultPath}`);
  if (!passed) process.exitCode = 1;
} finally {
  await browser?.close();
  if (server.pid !== undefined) {
    try {
      process.kill(-server.pid, 'SIGTERM');
    } catch {
      // server 已退出
    }
  }
}
