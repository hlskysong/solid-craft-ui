/**
 * 级联选择（T5-07）：逐列下钻、路径回显、搜索与异步加载。
 *
 * 分层：浮层（Portal / 定位 / ESC / 关闭后焦点归还）由 `PrimitivePopover`
 * 承担；展开 / 异步由 `createTreeEngine` 承担；本文件只有路径回显、列视图、
 * 键盘代理与 `data-scui-*` 契约，不写第二套浮层或树状态。
 *
 * SSR：Portal 只在 `useClientReady()` 后装载，服务端与首帧只输出触发器骨架；
 * 选中态与禁用态两态恒输出，避免 hydration 首帧不一致。
 */
import { createMemo, createSignal, For, Show, splitProps, type JSX } from 'solid-js';

import { PrimitivePopover } from '../../primitives';
import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import { resolveValue } from '../../utils/resolve-value';
import { useSelectionValue } from '../selection/use-selection-value';
import { createCascaderEngine } from './cascader-engine';
import type { CascaderProps, CascaderValue } from './types';

const CASCADER_PROPS = [
  'options',
  'value',
  'defaultValue',
  'onChange',
  'placeholder',
  'size',
  'status',
  'disabled',
  'searchable',
  'clearable',
  'loadData',
  'onLoad',
  'searchPlaceholder',
  'emptyText',
  'loadingText',
  'clearLabel',
  'separator',
  'aria-label',
  'name',
  'class',
] as const;

/** 字段值 unknown → 路径数组；字符串按分隔符拆，兼容简单字段存储。 */
function toPath(raw: unknown, separator: string): CascaderValue {
  if (Array.isArray(raw)) return raw.map((item) => String(item));
  if (typeof raw === 'string' && raw !== '') return raw.split(separator).map((item) => item.trim());
  return [];
}

export function Cascader(props: CascaderProps): JSX.Element {
  const [local, rest] = splitProps(props, CASCADER_PROPS);
  const bridge = useSelectionValue<CascaderValue>({
    value: () => local.value,
    defaultValue: () => local.defaultValue,
    onChange: () => (next) => local.onChange?.(next, next.length === 0 ? [] : engine.lastNodes()),
    fromField: (raw) => toPath(raw, local.separator ?? ' / '),
    fallback: () => [],
  });

  const engine = createCascaderEngine(() => props);
  const [open, setOpen] = createSignal(false);

  const current = createMemo(() => bridge.value());
  const disabled = createMemo(
    () => Boolean(resolveValue(local.disabled ?? false)) || (bridge.field?.disabled() ?? false),
  );
  const status = () => local.status ?? bridge.field?.status() ?? 'default';
  const invalid = () => status() === 'error';
  const label = () => local['aria-label'] ?? local.placeholder ?? '请选择';
  const separator = () => local.separator ?? ' / ';

  /** 回显：从各列里按路径 key 取标题，拼成分隔符串。 */
  const display = createMemo(() => {
    const keys = current();
    if (keys.length === 0) return local.placeholder ?? '请选择';
    const columns = engine.columns();
    const titles: string[] = [];
    keys.forEach((key, index) => {
      const node = columns[index]?.find((item) => item.key === key);
      if (node) titles.push(node.title);
    });
    return titles.length > 0 ? titles.join(separator()) : (local.placeholder ?? '请选择');
  });

  const clear = (): void => {
    bridge.setValue([]);
    engine.setQuery('');
  };

  const submit = (value: CascaderValue): void => {
    bridge.setValue(value);
    setOpen(false);
    engine.setQuery('');
  };

  const handleKeydown = (event: KeyboardEvent): void => {
    const actions: Record<string, () => void> = {
      ArrowDown: () => engine.move('down'),
      ArrowUp: () => engine.move('up'),
      ArrowLeft: () => engine.move('left'),
      ArrowRight: () => engine.move('right'),
    };
    const action = actions[event.key];
    if (action) {
      event.preventDefault();
      action();
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const key = engine.focused();
      if (key !== undefined) {
        const value = engine.activate(key);
        if (value) submit(value);
      }
    }
  };

  const activeKey = (key: string): boolean => engine.path().includes(key);

  return (
    <div
      {...rest}
      class={classNames(`${CSS_PREFIX}cascader`, local.class)}
      data-scui-role="cascader"
      data-scui-size={local.size ?? 'medium'}
      data-scui-invalid={invalid() ? 'true' : 'false'}
      data-scui-disabled={disabled() ? '' : undefined}
      data-scui-open={open() ? '' : undefined}
      data-scui-value={current().length > 0 ? current().join(separator()) : undefined}
    >
      <PrimitivePopover
        open={open()}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) engine.setQuery('');
        }}
        placement="bottom-start"
        gutter={4}
        arrow={false}
        disabled={disabled()}
        title={label()}
        trigger={
          <span class={`${CSS_PREFIX}cascader__value`} data-scui-role="cascader-value">
            {display()}
          </span>
        }
        triggerAttributes={{
          ...bridge.field?.aria(),
          class: `${CSS_PREFIX}cascader__trigger`,
          'data-scui-role': 'cascader-trigger',
          'data-scui-invalid': invalid() ? 'true' : undefined,
          'aria-invalid': invalid() ? 'true' : 'false',
        }}
        contentAttributes={{
          class: `${CSS_PREFIX}cascader__content`,
          'data-scui-role': 'cascader-content',
          'data-scui-loading': engine.loadingKeys().length > 0 ? '' : undefined,
        }}
        titleAttributes={{ class: `${CSS_PREFIX}cascader__title` }}
      >
        {/* biome-ignore lint/a11y/noStaticElementInteractions: 键盘由 panel 代理整列方向键与搜索框回车，事件源为内部 option 冒泡，panel 自身不可聚焦 */}
        <div class={`${CSS_PREFIX}cascader__panel`} onKeyDown={handleKeydown}>
          <Show when={local.searchable}>
            <input
              class={`${CSS_PREFIX}cascader__search`}
              data-scui-role="cascader-search"
              type="search"
              value={engine.query()}
              placeholder={local.searchPlaceholder ?? '搜索'}
              aria-label={local.searchPlaceholder ?? '搜索'}
              onInput={(event) => engine.setQuery(event.currentTarget.value)}
              onKeyDown={(event) => event.stopPropagation()}
            />
          </Show>
          <Show when={engine.query().trim() !== ''}>
            <div class={`${CSS_PREFIX}cascader__hits`} role="listbox" aria-label={label()}>
              <For
                each={engine.hits()}
                fallback={
                  <div
                    class={`${CSS_PREFIX}cascader__status`}
                    data-scui-role="cascader-empty"
                    role="status"
                  >
                    {local.emptyText ?? '无匹配结果'}
                  </div>
                }
              >
                {(hit) => (
                  <div
                    class={`${CSS_PREFIX}cascader__hit`}
                    role="option"
                    aria-selected={false}
                    data-scui-role="cascader-hit"
                    tabIndex={0}
                    onClick={() => submit(engine.pick(hit))}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        submit(engine.pick(hit));
                      }
                    }}
                  >
                    {hit.label}
                  </div>
                )}
              </For>
            </div>
          </Show>
          <Show when={engine.query().trim() === ''}>
            <div class={`${CSS_PREFIX}cascader__columns`} data-scui-role="cascader-columns">
              <For each={engine.columns()}>
                {(column, columnIndex) => (
                  <div
                    class={`${CSS_PREFIX}cascader__column`}
                    data-scui-role="cascader-column"
                    role="tree"
                    aria-label={`第 ${columnIndex() + 1} 级`}
                  >
                    <For each={column}>
                      {(node) => (
                        // biome-ignore lint/a11y/useFocusableInteractive: roving tabindex 在下方的 tabindex 表达式上动态给 0/-1，静态检查不认
                        // biome-ignore lint/a11y/useKeyWithClickEvents: 键盘由外层 panel 代理（方向键 / Enter）
                        <div
                          class={`${CSS_PREFIX}cascader__option`}
                          data-scui-role="cascader-option"
                          data-scui-key={node.key}
                          data-scui-active={activeKey(node.key) ? '' : undefined}
                          data-scui-focused={engine.focused() === node.key ? '' : undefined}
                          data-scui-loading={
                            engine.loadingKeys().includes(node.key) ? '' : undefined
                          }
                          data-scui-disabled={node.disabled ? '' : undefined}
                          role="treeitem"
                          aria-selected={activeKey(node.key)}
                          aria-disabled={node.disabled ? 'true' : undefined}
                          aria-busy={engine.loadingKeys().includes(node.key) ? 'true' : undefined}
                          tabindex={engine.focused() === node.key ? 0 : -1}
                          onFocus={() => engine.focus(node.key)}
                          onClick={() => {
                            if (node.disabled) return;
                            const value = engine.activate(node.key);
                            if (value) submit(value);
                          }}
                        >
                          <span>{node.title}</span>
                          <Show when={engine.loadingKeys().includes(node.key)}>
                            <span class={`${CSS_PREFIX}cascader__loading`} aria-hidden="true">
                              …
                            </span>
                          </Show>
                          <Show
                            when={!node.isLeaf && engine.columns()[columnIndex() + 1] !== undefined}
                          >
                            <span class={`${CSS_PREFIX}cascader__next`} aria-hidden="true">
                              ›
                            </span>
                          </Show>
                        </div>
                      )}
                    </For>
                  </div>
                )}
              </For>
            </div>
          </Show>
        </div>
      </PrimitivePopover>
      <Show when={local.clearable && !disabled() && current().length > 0}>
        <button
          type="button"
          class={`${CSS_PREFIX}cascader__clear`}
          data-scui-role="cascader-clear"
          aria-label={local.clearLabel ?? '清除'}
          onClick={(event) => {
            event.stopPropagation();
            clear();
          }}
        >
          ×
        </button>
      </Show>
      <input type="hidden" name={local.name} value={current().join(',')} />
    </div>
  );
}
