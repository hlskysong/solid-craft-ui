/**
 * 固定行高虚拟滚动原语（T5-01）。
 *
 * 基于 `@tanstack/solid-virtual` 3.13.x，但把「何时接管渲染」收在本模块：
 * 服务端与客户端首帧 `ready()` 均为 `false`（消费方渲染全量行），只有 `onMount`
 * 之后才切换为可见窗口 —— 这样 SSR 输出完整语义表格、hydration 无属性差，
 * 同时窗口化 / DOM 测量全部留在 client-only 侧（AGENTS.md §7）。
 *
 * 模块顶层零 `window` / `document` 访问；`createVirtualizer` 的
 * `getScrollElement` 在服务端返回 `null`，虚拟器不会注册任何观察器。
 */
import { createSignal, onMount } from 'solid-js';
import { createVirtualizer } from '@tanstack/solid-virtual';

import type { VirtualRowItem, VirtualRows } from './types';

export interface CreateVirtualRowsOptions {
  /** 数据源行数（响应式为佳）。 */
  count(): number;
  /** 固定行高（px）。 */
  rowHeight(): number;
  /** 视口外预渲染行数。 */
  overscan?(): number;
  /** 滚动容器；服务端或未挂载时返回 `null`。 */
  getScrollElement(): HTMLElement | null;
}

/**
 * 创建虚拟行视图。调用方无条件调用本函数（不要在分支里跳过 hooks）。
 */
export function createVirtualRows(options: CreateVirtualRowsOptions): VirtualRows {
  const [ready, setReady] = createSignal(false);

  const virtualizer = createVirtualizer<HTMLElement, HTMLTableRowElement>({
    // 用 getter 而不是函数值：solid-virtual 内部靠 createComputed 重读 options，
    // 直接传 `() => ...` 会让 count / overscan 变成「函数类型」并丢失响应式。
    get count() {
      return options.count();
    },
    getScrollElement: () => options.getScrollElement() ?? null,
    estimateSize: () => Math.max(1, options.rowHeight()),
    get overscan() {
      return options.overscan?.() ?? 5;
    },
  });

  onMount(() => setReady(true));

  const visible = () => (ready() ? virtualizer.getVirtualItems() : []);

  const items = (): readonly VirtualRowItem[] =>
    visible().map((item) => ({ index: item.index, start: item.start }));

  const paddingTop = (): number => visible()[0]?.start ?? 0;

  const paddingBottom = (): number => {
    const total = virtualizer.getTotalSize();
    const last = visible().at(-1);
    return last === undefined ? total : Math.max(0, total - (last.start + last.size));
  };

  return {
    ready,
    items,
    paddingTop,
    paddingBottom,
    totalSize: () => virtualizer.getTotalSize(),
  };
}

export type { VirtualRowItem, VirtualRows, VirtualScrollConfig } from './types';
