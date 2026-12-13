/**
 * 联想输入原语（T5-13）。
 *
 * 与 `PrimitiveSelect` 的区别只有一句话：**输入框里的文本本身就是值**。
 * 所以这里的受控入口是 `text`（字符串）而不是选项值，`onSelect` 只是一条
 * 「用户点/选中了某条建议」的通知，回填什么文本由上层决定。
 *
 * 键盘与 ARIA 全交给 Kobalte（`role="combobox"` / `aria-autocomplete="list"` /
 * `aria-activedescendant` / ↑↓ Enter Esc Home End），原语层不接管 —— 接管会与
 * 原语自己的状态机双重 toggle（§30.16 的教训）。
 *
 * 三处必要接缝：
 *  1. `noResetInputOnBlur`：失焦时**不**把输入框回滚成选中项文案。没有这一条，
 *     用户打了「杭州」但没选中任何建议，一失焦文字就被清空 —— 自由文本等于失效。
 *  2. `allowsEmptyCollection`：候选项被筛空时原语默认会直接收起弹层，空态与
 *     加载提示就没有容器可挂。
 *  3. 文本同步桥 `TextSync`：Kobalte 0.13 的 `inputValue` 是**非受控**信号
 *     （`createControllableSignal` 没接受控入口），受控 `text` 只在首帧之后
 *     靠这里写回。它必须挂在 `<Combobox>` 内部才拿得到 context。
 *
 * 另有两处「服务端可见性」的处理，原因相同：`createEffect` 在 SSR 不执行。
 *  - 首帧文本走 `inputAttributes.value` 落成 DOM 属性，否则服务端输出空框、
 *    客户端挂载后才补，中间闪一次空白；
 *  - 可访问名称同时给根（Kobalte 把它挂在 `role="group"` 的控制区上，listbox
 *    取它当名字）与输入框（`role="combobox"` 自己必须有名字，否则 axe 判
 *    `aria-input-field-name`）。两处同名是**有意冗余**：group 与 combobox 是
 *    两个可访问对象，各自都需要名字。
 */
import { Combobox as KobalteCombobox, useComboboxContext } from '@kobalte/core/combobox';
import { createEffect, createMemo, createSignal, type JSX, Show } from 'solid-js';

import { resolveValue } from '../utils/resolve-value';
import type { PrimitiveComboboxProps, PrimitiveOption } from './types';
import { useClientReady } from './use-client-ready';

/** 远程模式下禁用本地过滤：原语只负责渲染，过滤由消费方完成。 */
const keepAll = (): boolean => true;

/**
 * 文本同步桥：受控 `text` → 原语内部 `inputValue`。
 *
 * 只在「两者不同」时写，因此不会与用户键入互相打架（键入时 inputValue 已经是
 * 新值；此时若上层回写同一串，桥判定相同后直接跳过）。
 */
function TextSync(props: { text: () => string }): null {
  const context = useComboboxContext();
  createEffect(() => {
    const next = props.text();
    if (next !== (context.inputValue() ?? '')) context.setInputValue(next);
  });
  return null;
}

export function PrimitiveCombobox(props: PrimitiveComboboxProps): JSX.Element {
  const ready = useClientReady();
  const options = createMemo(() => resolveValue(props.options));
  const disabled = createMemo(() => resolveValue(props.disabled ?? false));
  const placeholder = createMemo(() => resolveValue(props.placeholder) ?? '');
  const inputText = createMemo(() => resolveValue(props.text) ?? '');
  const localFilter = createMemo(() => resolveValue(props.filter ?? true));
  const label = () => props['aria-label'] ?? (placeholder() === '' ? '联想输入' : placeholder());

  const [open, setOpen] = createSignal(false);

  // 文本与选项双向对齐的唯一判定：先按 label 找、再按 value 找。
  // 找不到就是自由文本 —— 这正是联想输入允许的状态，不回退、不纠正。
  const selected = createMemo<PrimitiveOption | null>(() => {
    const current = inputText();
    if (current === '') return null;
    return options().find((item) => item.label === current || item.value === current) ?? null;
  });

  return (
    <KobalteCombobox<PrimitiveOption>
      class={props.class}
      options={[...options()]}
      value={selected()}
      open={open()}
      onOpenChange={(next) => {
        setOpen(next);
        props.onOpenChange?.(next);
      }}
      onChange={(option) => {
        // 清空选择（option 为 null）不通知上层：自由文本被删空不是「选中了某项」。
        if (option !== null) props.onSelect?.(option);
      }}
      disabled={disabled()}
      placeholder={placeholder()}
      /* 只在键入时自动展开；点箭头走 Trigger 自己的 toggle。 */
      triggerMode="input"
      allowsEmptyCollection
      noResetInputOnBlur
      allowDuplicateSelectionEvents
      defaultFilter={localFilter() ? 'contains' : keepAll}
      optionValue="value"
      optionTextValue="label"
      optionLabel="label"
      optionDisabled="disabled"
      aria-label={label()}
      itemComponent={(itemProps) => {
        const option = itemProps.item.rawValue;
        return (
          <KobalteCombobox.Item
            item={itemProps.item}
            class={props.optionClass}
            data-scui-option={option.value}
          >
            <KobalteCombobox.ItemLabel>{option.label}</KobalteCombobox.ItemLabel>
          </KobalteCombobox.Item>
        );
      }}
    >
      <TextSync text={inputText} />
      <KobalteCombobox.Control class={props.controlClass} data-scui-primitive="combobox-control">
        <KobalteCombobox.Input
          {...props.inputAttributes}
          {...(props.name === undefined ? {} : { name: props.name })}
          class={props.inputClass}
          data-scui-primitive="combobox-input"
          /* 键入信号取原生 onInput 而不是 onInputChange：后者连程序化回填也会触发，
             会把「选中项回填」误当成一次用户搜索，远程模式下多发一次请求。 */
          onInput={(event) => props.onTextChange?.(event.currentTarget.value)}
        />
        <KobalteCombobox.Trigger
          class={props.triggerClass}
          data-scui-primitive="combobox-trigger"
          aria-label="展开建议"
        >
          <KobalteCombobox.Icon aria-hidden="true">▾</KobalteCombobox.Icon>
        </KobalteCombobox.Trigger>
      </KobalteCombobox.Control>
      {/* 与 Select / Dialog 同口径：服务端与客户端首帧都不挂弹层，onMount 后才装载 */}
      <Show when={ready()}>
        <KobalteCombobox.Portal>
          <KobalteCombobox.Content
            class={props.contentClass}
            data-scui-primitive="combobox-content"
          >
            <KobalteCombobox.Listbox />
            {props.contentFooter}
          </KobalteCombobox.Content>
        </KobalteCombobox.Portal>
      </Show>
    </KobalteCombobox>
  );
}
