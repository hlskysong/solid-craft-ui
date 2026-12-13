/**
 * 联想输入（T5-13）。
 *
 * 分层：键盘 / ARIA / 弹层定位全在 `src/primitives/combobox.tsx`（Kobalte Combobox）；
 * 本文件只负责三件事：值桥（文本 ↔ 表单）、防抖检索、状态属性与视觉类名。
 *
 * 值语义：`value` 是**文本**，不是选项值。选中一条建议时文本回填成该建议的
 * `label`（缺省 `value`），并额外发一条 `onSelect`。允许自由文本 —— 没选中任何
 * 建议也不清空（原语层靠 `noResetInputOnBlur` 兜住）。
 *
 * 防抖只作用于 `onSearch`：`onChange` 必须每次键入都立刻发，否则受控方的输入框
 * 会变成「打字有延迟」的卡顿体验。计时器在 `onCleanup` 清理，卸载后不再回调。
 */
import { createMemo, createSignal, type JSX, onCleanup, Show, splitProps } from 'solid-js';

import { toFieldText } from '../../form/field-value';
import { PrimitiveCombobox } from '../../primitives/combobox';
import type { PrimitiveComboboxInputAttributes, PrimitiveOption } from '../../primitives/types';
import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import { resolveValue } from '../../utils/resolve-value';
import { useSelectionValue } from '../selection/use-selection-value';
import type {
  AutoCompleteOption,
  AutoCompleteProps,
  AutoCompleteSize,
  AutoCompleteStatus,
} from './types';

const AUTO_COMPLETE_PROPS = [
  'options',
  'value',
  'defaultValue',
  'onChange',
  'onSelect',
  'onSearch',
  'debounce',
  'filter',
  'disabled',
  'loading',
  'size',
  'status',
  'allowClear',
  'emptyText',
  'loadingText',
  'clearLabel',
  'aria-label',
  'name',
  'class',
  'placeholder',
] as const;

/** 默认防抖窗口（毫秒）。 */
const DEBOUNCE_DEFAULT = 300;

/** 建议项的展示文案：`label` 优先，缺省用 `value`。 */
const labelOf = (option: AutoCompleteOption): string => option.label ?? option.value;

export function AutoComplete(props: AutoCompleteProps): JSX.Element {
  const [local, rest] = splitProps(props, AUTO_COMPLETE_PROPS);

  // 与其它控件同一套值优先级：字段上下文 > value > defaultValue / 内部信号。
  const bridge = useSelectionValue<string>({
    value: () => local.value,
    defaultValue: () => local.defaultValue,
    onChange: () => (local.onChange ? (next: string) => local.onChange?.(next) : undefined),
    fromField: (raw) => toFieldText(raw),
    fallback: () => '',
  });

  const [open, setOpen] = createSignal(false);

  const text = createMemo(() => bridge.value());
  const options = createMemo<readonly AutoCompleteOption[]>(() =>
    resolveValue(local.options ?? []),
  );
  const disabled = createMemo(() => local.disabled === true || (bridge.field?.disabled() ?? false));
  const loading = createMemo(() => local.loading === true);
  const size = (): AutoCompleteSize => local.size ?? 'medium';
  const status = (): AutoCompleteStatus => local.status ?? bridge.field?.status() ?? 'default';
  const invalid = (): boolean => status() === 'error';
  const filterLocally = (): boolean => local.filter !== false;

  const placeholderText = (): string => local.placeholder ?? '';
  const label = () =>
    local['aria-label'] ?? (placeholderText() === '' ? '联想输入' : placeholderText());

  // 传给原语的候选项：`label` 补全成定值，原语层不再判断 undefined。
  const source = createMemo<PrimitiveOption[]>(() =>
    options().map((item) => ({
      value: item.value,
      label: labelOf(item),
      disabled: item.disabled === true,
    })),
  );

  /**
   * 命中数只用于「要不要显示空态」；条目显隐由原语自己的过滤决定。
   * 远程模式（`filter={false}`）下候选项已由消费方筛过，直接取长度。
   */
  const matched = createMemo<number>(() => {
    if (!filterLocally()) return source().length;
    const keyword = text().trim().toLocaleLowerCase();
    if (keyword === '') return source().length;
    return source().filter((item) => item.label.toLocaleLowerCase().includes(keyword)).length;
  });

  const showStatus = (): boolean => loading() || matched() === 0;
  const hasText = (): boolean => text() !== '';

  let timer: ReturnType<typeof setTimeout> | undefined;

  const cancelSearch = (): void => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  };

  /** 防抖派发 `onSearch`；`debounce` 置 0 时同步直调。 */
  const scheduleSearch = (keyword: string): void => {
    const search = local.onSearch;
    if (search === undefined) return;
    cancelSearch();
    const delay = local.debounce ?? DEBOUNCE_DEFAULT;
    if (delay <= 0) {
      search(keyword);
      return;
    }
    timer = setTimeout(() => {
      timer = undefined;
      search(keyword);
    }, delay);
  };

  // 卸载后不再回调：计时器不清会在测试与路由切换里变成跨组件写值。
  onCleanup(cancelSearch);

  const handleTextChange = (next: string): void => {
    bridge.setValue(next);
    scheduleSearch(next);
  };

  const handleSelect = (option: PrimitiveOption): void => {
    const sourceOption = options().find((item) => item.value === option.value) ?? {
      value: option.value,
      label: option.label,
    };
    // 文本回填与「选中通知」是两件事：先落值（受控方可能回写），再通知业务。
    bridge.setValue(labelOf(sourceOption));
    local.onSelect?.(sourceOption);
  };

  const clear = (): void => {
    bridge.setValue('');
    scheduleSearch('');
  };

  const inputAttributes = (): PrimitiveComboboxInputAttributes => {
    const field = bridge.field?.aria();
    return {
      // 首帧文本随属性一起走：SSR 阶段 effect 不执行，只能靠属性把值写进框。
      value: text(),
      'aria-label': label(),
      ...(field?.id === undefined ? {} : { id: field.id }),
      ...(field?.['aria-labelledby'] === undefined
        ? {}
        : { 'aria-labelledby': field['aria-labelledby'] }),
      ...(field?.['aria-describedby'] === undefined
        ? {}
        : { 'aria-describedby': field['aria-describedby'] }),
      'aria-invalid': invalid() ? 'true' : 'false',
    };
  };

  return (
    <div
      {...rest}
      class={classNames(`${CSS_PREFIX}auto-complete`, local.class)}
      data-scui-role="auto-complete"
      data-scui-size={size()}
      data-scui-invalid={invalid() ? 'true' : 'false'}
      data-scui-disabled={disabled() ? '' : undefined}
      data-scui-loading={loading() ? '' : undefined}
      data-scui-open={open() ? '' : undefined}
      aria-busy={loading() ? 'true' : undefined}
    >
      <PrimitiveCombobox
        class={`${CSS_PREFIX}auto-complete__control-wrap`}
        controlClass={`${CSS_PREFIX}auto-complete__control`}
        inputClass={`${CSS_PREFIX}auto-complete__input`}
        triggerClass={`${CSS_PREFIX}auto-complete__trigger`}
        contentClass={`${CSS_PREFIX}auto-complete__content`}
        optionClass={`${CSS_PREFIX}auto-complete__option`}
        inputAttributes={inputAttributes()}
        options={source()}
        text={text()}
        placeholder={placeholderText()}
        disabled={disabled()}
        filter={filterLocally()}
        name={local.name}
        aria-label={label()}
        onTextChange={handleTextChange}
        onSelect={handleSelect}
        onOpenChange={setOpen}
        contentFooter={
          <Show when={showStatus()}>
            <div
              class={`${CSS_PREFIX}auto-complete__status`}
              data-scui-role={loading() ? 'auto-complete-loading' : 'auto-complete-empty'}
              role="status"
            >
              {loading() ? (local.loadingText ?? '搜索中') : (local.emptyText ?? '无匹配结果')}
            </div>
          </Show>
        }
      />
      <Show when={local.allowClear === true && !disabled() && hasText()}>
        <button
          type="button"
          class={`${CSS_PREFIX}auto-complete__clear`}
          data-scui-role="auto-complete-clear"
          aria-label={local.clearLabel ?? '清除'}
          onClick={clear}
        >
          <svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden="true">
            <path
              d="M4 4l8 8M12 4l-8 8"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
            />
          </svg>
        </button>
      </Show>
    </div>
  );
}
