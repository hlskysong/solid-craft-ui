/**
 * 选择器原语（T2-01）。
 *
 * R2 = A 的落点在这里：对外 `value` 是字符串，Kobalte「受控值必须是整个 option 对象」
 * 的约束被本文件双向映射吸收，上层组件与消费方都看不到 option 对象。
 *
 * 键盘 / typeahead / 焦点 / 选中链路全部交给原语，封装层**不接管**。
 * S-02 当初推断「jsdom 下原语不响应交互」，T2-01 实测证伪：ArrowDown 打开、
 * 选项 Enter 选中都能走通（记录见 `docs/08 §30.16`）。接管反而会与原语状态机
 * 双重 toggle —— 先被我们打开、随即被原语自己的 `toggle()` 关掉。
 *
 * 只保留两处适配：
 *  1. `optionTextValue`（Kobalte 0.13 没有 `optionLabel`，typeahead 用它）；
 *  2. `value` 的 string ↔ option 对象映射（R2 契约）。
 */
import { Select as KobalteSelect, useSelectContext } from '@kobalte/core/select';
import { createMemo, createSignal, onCleanup, onMount, Show, type JSX } from 'solid-js';

import { resolveValue } from '../utils/resolve-value';
import type { PrimitiveOption, PrimitiveSelectProps } from './types';
import { useClientReady } from './use-client-ready';

/** 按 label 做大小写不敏感的本地匹配；空关键词表示不过滤。 */
function matchesQuery(label: string, keyword: string): boolean {
  const needle = keyword.trim().toLocaleLowerCase();
  return needle === '' || label.toLocaleLowerCase().includes(needle);
}

/**
 * 弹层内容 + 搜索键盘桥。
 *
 * Kobalte 的 collection 恒定（换数组会重建状态并收起弹层），默认键盘导航会遍历
 * 被 `hidden` 收起的条目。这里在 Content 的捕获阶段接管 ArrowDown / ArrowUp /
 * Enter，只在当前 query 命中的可见项间移动焦点与选中，其余按键原样放行给
 * 搜索框和 DismissableLayer。焦点与选中仍走 Kobalte 的 selectionManager。
 */
function SelectContentBridge(props: {
  class?: string;
  options: readonly PrimitiveOption[];
  query?: string;
  hideOptions?: boolean;
  header?: JSX.Element;
  footer?: JSX.Element;
}): JSX.Element {
  const context = useSelectContext();
  const visibleKeys = createMemo(() => {
    if (props.hideOptions) return [];
    const keyword = props.query ?? '';
    return props.options
      .filter((item) => !item.disabled && matchesQuery(item.label, keyword))
      .map((item) => item.value);
  });

  const onKeyDownCapture = (event: KeyboardEvent) => {
    // 只接管搜索框内的按键；焦点在列表项上时交回 Kobalte 原生键盘链路。
    if (!(event.target instanceof HTMLInputElement)) return;
    const keys = visibleKeys();
    if (keys.length === 0) return;
    const manager = context.listState().selectionManager();
    const focused = manager.focusedKey();
    const index = focused == null ? -1 : keys.indexOf(String(focused));
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        event.stopPropagation();
        manager.setFocusedKey(keys[index < 0 ? 0 : Math.min(index + 1, keys.length - 1)]);
        break;
      case 'ArrowUp':
        event.preventDefault();
        event.stopPropagation();
        manager.setFocusedKey(keys[index < 0 ? keys.length - 1 : Math.max(index - 1, 0)]);
        break;
      case 'Enter': {
        event.preventDefault();
        event.stopPropagation();
        const key = keys[index >= 0 ? index : 0];
        if (key != null) manager.select(key);
        break;
      }
    }
  };

  let contentEl: HTMLDivElement | undefined;
  onMount(() => {
    contentEl?.addEventListener('keydown', onKeyDownCapture, true);
    onCleanup(() => contentEl?.removeEventListener('keydown', onKeyDownCapture, true));
  });

  return (
    <KobalteSelect.Content ref={contentEl} class={props.class} data-scui-primitive="select-content">
      {props.header}
      <KobalteSelect.Listbox />
      {props.footer}
    </KobalteSelect.Content>
  );
}

export function PrimitiveSelect(props: PrimitiveSelectProps): JSX.Element {
  const ready = useClientReady();
  const options = createMemo(() => resolveValue(props.options));
  const disabled = createMemo(() => resolveValue(props.disabled ?? false));
  const placeholder = createMemo(() => resolveValue(props.placeholder) ?? '请选择');
  const controlled = createMemo(() => resolveValue(props.value));
  const label = () => props['aria-label'] ?? placeholder();

  const [draft, setDraft] = createSignal('');
  const [open, setOpen] = createSignal(false);
  const current = createMemo(() => controlled() ?? draft());
  const selected = createMemo(() => options().find((item) => item.value === current()) ?? null);
  const chosenLabel = () => selected()?.label ?? placeholder();

  return (
    <KobalteSelect<PrimitiveOption>
      /* 契约挂在 Kobalte 的根 div 上：它若被无样式的中间层包住，上层
           `display: contents` 就隔了一层，触发器宽度会塌缩到内容宽、
           绝对定位的清除按钮则相对外层 root 漂到右侧。 */
      class={props.class}
      data-scui-primitive="select"
      data-scui-state={open() ? 'open' : 'closed'}
      data-scui-disabled={disabled() ? '' : undefined}
      options={[...options()]}
      value={selected()}
      /* T4-05：Kobalte 默认 placement='bottom' 居中，而浮层 CSS 有 min-inline-size:200px，
           触发器常窄于此（如 82px）——按 82px 锚点居中会让 200px 浮层左溢出约 59px，
           表现为「左侧留白多、不与 Select 左对齐」。改 bottom-start 让浮层左边缘对齐
           触发器左边缘（Ant Design 惯例），sameWidth 仍保证窄触发器也能点到整行。 */
      placement="bottom-start"
      open={open()}
      onOpenChange={(next) => {
        setOpen(next);
        props.onOpenChange?.(next);
      }}
      onChange={(option) => {
        const next = option?.value ?? '';
        // 受控模式只通知、不写内部状态；非受控才落 draft
        if (controlled() === undefined && next !== '') setDraft(next);
        props.onChange?.(next);
      }}
      disabled={disabled()}
      placeholder={placeholder()}
      optionValue="value"
      optionTextValue="label"
      optionDisabled="disabled"
      aria-label={label()}
      itemComponent={(itemProps) => {
        const option = itemProps.item.rawValue;
        // 过滤只作用于条目渲染，collection 恒定 —— 换 options 数组会让 Kobalte
        // 重建状态并主动收起弹层（T2-07 实测）。hidden 让条目 DOM 仍在，
        // 键盘导航不会因找不到节点而断；data-scui-option 只标可见项。
        const shown = () => !props.hideOptions && matchesQuery(option.label, props.query ?? '');
        return (
          <KobalteSelect.Item
            item={itemProps.item}
            class={props.optionClass}
            hidden={!shown()}
            data-scui-option={shown() ? option.value : undefined}
          >
            <KobalteSelect.ItemLabel>{option.label}</KobalteSelect.ItemLabel>
            <KobalteSelect.ItemIndicator aria-hidden="true">✓</KobalteSelect.ItemIndicator>
          </KobalteSelect.Item>
        );
      }}
    >
      <KobalteSelect.Trigger
        {...props.triggerAttributes}
        class={props.triggerClass}
        data-scui-primitive="select-trigger"
      >
        {/* 展示文案以封装层的 selected() 为唯一真源，不依赖原语内部泛型推断 */}
        <KobalteSelect.Value>{chosenLabel}</KobalteSelect.Value>
        <KobalteSelect.Icon aria-hidden="true">▾</KobalteSelect.Icon>
      </KobalteSelect.Trigger>
      {props.triggerSuffix}
      {/* 同 Dialog：服务端与客户端首帧都不挂弹层，onMount 后才装载 */}
      <Show when={ready()}>
        <KobalteSelect.Portal>
          <SelectContentBridge
            class={props.contentClass}
            options={options()}
            query={props.query}
            hideOptions={props.hideOptions}
            header={props.contentHeader}
            footer={props.contentFooter}
          />
        </KobalteSelect.Portal>
      </Show>
      {/* 不挂 KobalteSelect.HiddenSelect：0.13.14 会在 aria-hidden="true" 容器里
            渲染 tabindex=0 的 input（用于代理焦点），axe 判定 aria-hidden-focus(serious)。
            这里用无焦点的原生隐藏字段承担表单提交，读屏语义仍由 Trigger / Listbox 提供。 */}
      <input type="hidden" name={props.name} value={current()} />
    </KobalteSelect>
  );
}
