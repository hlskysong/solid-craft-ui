/**
 * 列表（T5-12）。
 *
 * 结构固定五段：`header` → 条目区 → `footer`，条目区在「有数据 / 空 / 加载中」
 * 之间三选一，互斥不叠加（与 Table 的空态与加载态同一条规则）。
 *
 * 条目渲染走 `Index` 而不是 `For`：`For` 按引用 diff，数据源每 tick 产新对象时
 * 整行 `<li>` 会被重建（T5-11 的 Upload 取消用例就栽在这上面，§30.52）。
 * `Index` 把「行节点」和「行数据」拆开，内容变了只改文本节点。
 *
 * 空态 / 加载态直接复用 `Empty` / `Spin`，不新造骨架、不新造 `data-*`。
 */
import { Index, type JSX, Show, splitProps } from 'solid-js';

import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import { Empty } from '../empty';
import { Spin } from '../spin';
import type { ListProps, ListSize } from './types';

const LIST_PROPS = [
  'dataSource',
  'renderItem',
  'header',
  'footer',
  'loading',
  'bordered',
  'size',
  'emptyText',
  'empty',
  'class',
] as const;

export function List<T = unknown>(props: ListProps<T>): JSX.Element {
  const [local, rest] = splitProps(props, LIST_PROPS);

  const items = (): readonly T[] => local.dataSource ?? [];
  const size = (): ListSize => local.size ?? 'medium';
  const loading = (): boolean => local.loading === true;
  const isEmpty = (): boolean => !loading() && items().length === 0;

  return (
    <div
      {...rest}
      class={classNames(`${CSS_PREFIX}list`, local.class)}
      data-scui-role="list"
      data-scui-size={size()}
      data-scui-bordered={local.bordered === true ? '' : undefined}
      data-scui-loading={loading() ? '' : undefined}
    >
      <Show when={local.header !== undefined}>
        <div class={`${CSS_PREFIX}list__header`} data-scui-role="list-header">
          {local.header}
        </div>
      </Show>

      <Show when={!loading()} fallback={<Spin class={`${CSS_PREFIX}list__spin`} />}>
        <Show
          when={!isEmpty()}
          fallback={
            <div class={`${CSS_PREFIX}list__empty`} data-scui-role="list-empty">
              {local.empty ?? <Empty description={local.emptyText} />}
            </div>
          }
        >
          <ul class={`${CSS_PREFIX}list__items`} data-scui-role="list-items">
            <Index each={items()}>
              {(item, index) => (
                <li class={`${CSS_PREFIX}list__item`} data-scui-role="list-item">
                  {local.renderItem?.(item(), index)}
                </li>
              )}
            </Index>
          </ul>
        </Show>
      </Show>

      <Show when={local.footer !== undefined}>
        <div class={`${CSS_PREFIX}list__footer`} data-scui-role="list-footer">
          {local.footer}
        </div>
      </Show>
    </div>
  );
}
