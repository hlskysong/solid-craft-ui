/**
 * 穿梭框（T5-13）。
 *
 * 两个真源：`data`（全量）与 `value`（已选 key）。左栏 = 不在 `value` 里的项，
 * 右栏 = 在 `value` 里的项，都按 `data` 的顺序渲染 —— 所以「先勾哪项后勾哪项」
 * 不会改变结果顺序，`onChange` 的输出是确定的。
 *
 * 面板勾选是临时 UI 状态（不进 `value`）：勾选只是「要移动哪些」，按按钮才是
 * 一次值变更。移动后自动清掉已移动的勾选，避免下次误移。
 *
 * 根节点是 `<fieldset>`：左右两栏加中间的按钮属于同一个逻辑控件，fieldset 自带
 * group 语义（Biome 的 `useSemanticElements` 也只认它），`disabled` 还能让所有
 * 子控件（含穿梭按钮）一并原生失效，不必逐个写 `disabled`。
 *
 * 复选框复用 `Checkbox`，不自建第二套勾选控件；列表用 `Index` 渲染，条目节点
 * 不随每次勾选重建（§30.52 的教训）。
 */
import { createMemo, createSignal, Index, type JSX, Show, splitProps } from 'solid-js';

import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import { resolveValue } from '../../utils/resolve-value';
import { Checkbox } from '../checkbox';
import { useSelectionValue } from '../selection/use-selection-value';
import type { TransferDirection, TransferItem, TransferProps, TransferSize } from './types';

const TRANSFER_PROPS = [
  'data',
  'value',
  'defaultValue',
  'onChange',
  'titles',
  'searchable',
  'showSelectAll',
  'disabled',
  'size',
  'sourceEmptyText',
  'targetEmptyText',
  'searchPlaceholder',
  'searchLabel',
  'aria-label',
  'class',
] as const;

/** 按标题做大小写不敏感的本地匹配；空关键词不过滤。 */
function matches(item: TransferItem, keyword: string): boolean {
  const needle = keyword.trim().toLocaleLowerCase();
  return needle === '' || item.title.toLocaleLowerCase().includes(needle);
}

export function Transfer(props: TransferProps): JSX.Element {
  const [local, rest] = splitProps(props, TRANSFER_PROPS);

  const bridge = useSelectionValue<readonly string[]>({
    value: () => local.value,
    defaultValue: () => local.defaultValue,
    // 值桥的 onChange 是「(值, 原生事件)」两参，而本组件对外是「(值, moved, 方向)」
    // 三参、且方向与 moved 只有 `commit` 知道。这里刻意不接：值桥只负责写值，
    // 通知统一从 `commit` 单点发出，否则一次穿梭会派发两次 onChange。
    onChange: () => undefined,
    fromField: (raw) =>
      Array.isArray(raw) ? raw.filter((item): item is string => typeof item === 'string') : [],
    fallback: () => [],
  });

  const [leftChecked, setLeftChecked] = createSignal<readonly string[]>([]);
  const [rightChecked, setRightChecked] = createSignal<readonly string[]>([]);
  const [leftQuery, setLeftQuery] = createSignal('');
  const [rightQuery, setRightQuery] = createSignal('');

  const size = (): TransferSize => local.size ?? 'medium';
  const allData = createMemo<readonly TransferItem[]>(() => resolveValue(local.data ?? []));
  const titles = (): readonly [string, string] => local.titles ?? ['待选', '已选'];
  const disabled = (): boolean => local.disabled === true || (bridge.field?.disabled() ?? false);

  const chosen = createMemo<readonly string[]>(() => bridge.value());
  // 用 Set 做成员判定：面板项数上去之后 `includes` 是 O(n·m)。
  const chosenSet = createMemo(() => new Set(chosen()));

  const sourceItems = createMemo<readonly TransferItem[]>(() =>
    allData().filter((item) => !chosenSet().has(item.key)),
  );
  const targetItems = createMemo<readonly TransferItem[]>(() =>
    allData().filter((item) => chosenSet().has(item.key)),
  );

  const visibleSource = createMemo(() =>
    sourceItems().filter((item) => matches(item, leftQuery())),
  );
  const visibleTarget = createMemo(() =>
    targetItems().filter((item) => matches(item, rightQuery())),
  );

  /** 可勾选集合（排除禁用项）：全选与「有没有半选」都只看这一组。 */
  const selectableSource = createMemo(() =>
    visibleSource().filter((item) => item.disabled !== true),
  );
  const selectableTarget = createMemo(() =>
    visibleTarget().filter((item) => item.disabled !== true),
  );

  /** 勾选集合与当前可见项取交集：搜索把某项藏起来后，它的勾选不再参与本次移动。 */
  const sourceChecked = createMemo(() => {
    const keys = new Set(leftChecked());
    return selectableSource()
      .filter((item) => keys.has(item.key))
      .map((item) => item.key);
  });
  const targetChecked = createMemo(() => {
    const keys = new Set(rightChecked());
    return selectableTarget()
      .filter((item) => keys.has(item.key))
      .map((item) => item.key);
  });

  const allSourceChecked = (): boolean =>
    selectableSource().length > 0 && sourceChecked().length === selectableSource().length;
  const someSourceChecked = (): boolean =>
    sourceChecked().length > 0 && sourceChecked().length < selectableSource().length;
  const allTargetChecked = (): boolean =>
    selectableTarget().length > 0 && targetChecked().length === selectableTarget().length;
  const someTargetChecked = (): boolean =>
    targetChecked().length > 0 && targetChecked().length < selectableTarget().length;

  const canMove = (direction: TransferDirection): boolean =>
    !disabled() &&
    (direction === 'right' ? sourceChecked().length > 0 : targetChecked().length > 0);

  const toggleLeft = (key: string, next: boolean): void => {
    setLeftChecked((prev) =>
      next ? (prev.includes(key) ? prev : [...prev, key]) : prev.filter((item) => item !== key),
    );
  };
  const toggleRight = (key: string, next: boolean): void => {
    setRightChecked((prev) =>
      next ? (prev.includes(key) ? prev : [...prev, key]) : prev.filter((item) => item !== key),
    );
  };

  const toggleAllSource = (next: boolean): void => {
    setLeftChecked(next ? selectableSource().map((item) => item.key) : []);
  };
  const toggleAllTarget = (next: boolean): void => {
    setRightChecked(next ? selectableTarget().map((item) => item.key) : []);
  };

  /** 写值单点：所有穿梭都从这里出，方向与 moved 只在这一处补齐。 */
  const commit = (direction: TransferDirection, moved: readonly string[]): void => {
    if (moved.length === 0) return;
    const moving = new Set(moved);
    // 输出顺序跟随 `data`：值数组因此是确定的，不受勾选顺序影响。
    const next = allData()
      .map((item) => item.key)
      .filter((key) =>
        direction === 'right'
          ? chosenSet().has(key) || moving.has(key)
          : chosenSet().has(key) && !moving.has(key),
      );
    bridge.setValue(next);
    local.onChange?.(next, moved, direction);
    if (direction === 'right') setLeftChecked((prev) => prev.filter((key) => !moving.has(key)));
    else setRightChecked((prev) => prev.filter((key) => !moving.has(key)));
  };

  const moveRight = (): void => commit('right', sourceChecked());
  const moveLeft = (): void => commit('left', targetChecked());

  return (
    <fieldset
      {...rest}
      {...(bridge.field ? bridge.field.aria() : {})}
      class={classNames(`${CSS_PREFIX}transfer`, local.class)}
      data-scui-role="transfer"
      data-scui-size={size()}
      data-scui-disabled={disabled() ? '' : undefined}
      aria-label={local['aria-label'] ?? '穿梭框'}
      disabled={disabled() ? true : undefined}
    >
      <div class={`${CSS_PREFIX}transfer__panel`} data-scui-role="transfer-source">
        <div class={`${CSS_PREFIX}transfer__header`} data-scui-role="transfer-source-header">
          <Show when={local.showSelectAll !== false}>
            <Checkbox
              checked={allSourceChecked()}
              indeterminate={someSourceChecked()}
              disabled={selectableSource().length === 0}
              aria-label={`全选${titles()[0]}`}
              onChange={toggleAllSource}
            >
              {titles()[0]}
            </Checkbox>
          </Show>
          <Show when={local.showSelectAll === false}>
            <span class={`${CSS_PREFIX}transfer__title`}>{titles()[0]}</span>
          </Show>
          <span class={`${CSS_PREFIX}transfer__count`} data-scui-role="transfer-source-count">
            {sourceChecked().length}/{sourceItems().length}
          </span>
        </div>
        <Show when={local.searchable === true}>
          <input
            type="search"
            class={`${CSS_PREFIX}transfer__search`}
            data-scui-role="transfer-source-search"
            value={leftQuery()}
            placeholder={local.searchPlaceholder ?? '搜索'}
            aria-label={local.searchLabel ?? `搜索${titles()[0]}`}
            disabled={disabled()}
            onInput={(event) => setLeftQuery(event.currentTarget.value)}
          />
        </Show>
        <Show
          when={visibleSource().length > 0}
          fallback={
            <div class={`${CSS_PREFIX}transfer__empty`} data-scui-role="transfer-source-empty">
              {local.sourceEmptyText ?? '暂无待选数据'}
            </div>
          }
        >
          <ul class={`${CSS_PREFIX}transfer__list`} data-scui-role="transfer-source-list">
            <Index each={visibleSource()}>
              {(item) => (
                <li class={`${CSS_PREFIX}transfer__item`} data-scui-role="transfer-source-item">
                  <Checkbox
                    checked={leftChecked().includes(item().key)}
                    disabled={item().disabled === true}
                    onChange={(next) => toggleLeft(item().key, next)}
                  >
                    <span class={`${CSS_PREFIX}transfer__item-title`}>{item().title}</span>
                    <Show when={item().description !== undefined}>
                      <span class={`${CSS_PREFIX}transfer__item-description`}>
                        {item().description}
                      </span>
                    </Show>
                  </Checkbox>
                </li>
              )}
            </Index>
          </ul>
        </Show>
      </div>

      <div class={`${CSS_PREFIX}transfer__actions`} data-scui-role="transfer-actions">
        <button
          type="button"
          class={`${CSS_PREFIX}transfer__action`}
          data-scui-role="transfer-move-right"
          disabled={!canMove('right')}
          onClick={moveRight}
        >
          移到右侧
          <span aria-hidden="true">→</span>
        </button>
        <button
          type="button"
          class={`${CSS_PREFIX}transfer__action`}
          data-scui-role="transfer-move-left"
          disabled={!canMove('left')}
          onClick={moveLeft}
        >
          <span aria-hidden="true">←</span>
          移到左侧
        </button>
      </div>

      <div class={`${CSS_PREFIX}transfer__panel`} data-scui-role="transfer-target">
        <div class={`${CSS_PREFIX}transfer__header`} data-scui-role="transfer-target-header">
          <Show when={local.showSelectAll !== false}>
            <Checkbox
              checked={allTargetChecked()}
              indeterminate={someTargetChecked()}
              disabled={selectableTarget().length === 0}
              aria-label={`全选${titles()[1]}`}
              onChange={toggleAllTarget}
            >
              {titles()[1]}
            </Checkbox>
          </Show>
          <Show when={local.showSelectAll === false}>
            <span class={`${CSS_PREFIX}transfer__title`}>{titles()[1]}</span>
          </Show>
          <span class={`${CSS_PREFIX}transfer__count`} data-scui-role="transfer-target-count">
            {targetChecked().length}/{targetItems().length}
          </span>
        </div>
        <Show when={local.searchable === true}>
          <input
            type="search"
            class={`${CSS_PREFIX}transfer__search`}
            data-scui-role="transfer-target-search"
            value={rightQuery()}
            placeholder={local.searchPlaceholder ?? '搜索'}
            aria-label={local.searchLabel ?? `搜索${titles()[1]}`}
            disabled={disabled()}
            onInput={(event) => setRightQuery(event.currentTarget.value)}
          />
        </Show>
        <Show
          when={visibleTarget().length > 0}
          fallback={
            <div class={`${CSS_PREFIX}transfer__empty`} data-scui-role="transfer-target-empty">
              {local.targetEmptyText ?? '暂无已选数据'}
            </div>
          }
        >
          <ul class={`${CSS_PREFIX}transfer__list`} data-scui-role="transfer-target-list">
            <Index each={visibleTarget()}>
              {(item) => (
                <li class={`${CSS_PREFIX}transfer__item`} data-scui-role="transfer-target-item">
                  <Checkbox
                    checked={rightChecked().includes(item().key)}
                    disabled={item().disabled === true}
                    onChange={(next) => toggleRight(item().key, next)}
                  >
                    <span class={`${CSS_PREFIX}transfer__item-title`}>{item().title}</span>
                    <Show when={item().description !== undefined}>
                      <span class={`${CSS_PREFIX}transfer__item-description`}>
                        {item().description}
                      </span>
                    </Show>
                  </Checkbox>
                </li>
              )}
            </Index>
          </ul>
        </Show>
      </div>
    </fieldset>
  );
}
