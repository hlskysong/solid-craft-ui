/**
 * `AutoComplete` 组件层单测（T5-13）。
 *
 * 键盘与 ARIA 由 Kobalte Combobox 输出，这里不重复验原语；组件层自己负责的是：
 * 1. 值语义 —— 输入框文本就是值，允许自由文本（失焦不清空）；
 * 2. 防抖 —— `onSearch` 在窗口内只发一次，`onChange` 每次键入都发；
 * 3. 选中建议 —— 回填 label 并额外发 `onSelect`；
 * 4. 状态契约 —— `data-scui-*` 与空态 / 加载提示。
 */
import { cleanup, fireEvent, render, screen, waitFor } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AutoComplete } from './AutoComplete';
import type { AutoCompleteOption } from './types';

afterEach(cleanup);

const OPTIONS: AutoCompleteOption[] = [
  { value: 'sjz', label: '石家庄' },
  { value: 'hd', label: '邯郸' },
  { value: 'ts', label: '唐山', disabled: true },
];

function element<T extends HTMLElement = HTMLElement>(selector: string): T {
  const node = document.querySelector(selector);
  if (!(node instanceof HTMLElement)) throw new Error(`未找到元素 ${selector}`);
  return node as T;
}

const root = (): HTMLElement => element('[data-scui-role="auto-complete"]');
const input = (): HTMLInputElement =>
  element<HTMLInputElement>('[data-scui-primitive="combobox-input"]');

/** 键入即触发原生 input 事件；Kobalte 靠它更新 inputValue 并打开弹层。 */
function type(value: string): void {
  const node = input();
  node.value = value;
  fireEvent.input(node);
}

const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

describe('AutoComplete：状态契约', () => {
  it('默认输出 medium / invalid=false，展开前没有 open 与 loading', () => {
    render(() => <AutoComplete options={OPTIONS} placeholder="搜索城市" />);
    expect(root()).toHaveAttribute('data-scui-role', 'auto-complete');
    expect(root()).toHaveAttribute('data-scui-size', 'medium');
    expect(root()).toHaveAttribute('data-scui-invalid', 'false');
    expect(root()).not.toHaveAttribute('data-scui-open');
    expect(root()).not.toHaveAttribute('data-scui-loading');
    expect(input()).toHaveAttribute('role', 'combobox');
    expect(input()).toHaveAttribute('aria-autocomplete', 'list');
    expect(input()).toHaveAttribute('aria-expanded', 'false');
  });

  it('尺寸 / error / disabled / loading 各自落到 data-* 与 aria 上', () => {
    const { unmount } = render(() => (
      <AutoComplete options={OPTIONS} size="large" status="error" aria-label="城市" />
    ));
    expect(root()).toHaveAttribute('data-scui-size', 'large');
    expect(root()).toHaveAttribute('data-scui-invalid', 'true');
    expect(input()).toHaveAttribute('aria-invalid', 'true');
    unmount();

    render(() => <AutoComplete options={OPTIONS} disabled loading aria-label="城市" />);
    expect(root()).toHaveAttribute('data-scui-disabled', '');
    expect(root()).toHaveAttribute('data-scui-loading', '');
    expect(root()).toHaveAttribute('aria-busy', 'true');
    expect(input()).toBeDisabled();
  });

  it('受控 value 写进输入框；外部改值同步回显', () => {
    const [value, setValue] = createSignal('石家庄');
    render(() => <AutoComplete options={OPTIONS} value={value()} aria-label="城市" />);
    expect(input().value).toBe('石家庄');
    setValue('邯郸');
    // setInputValue 走 Solid 响应式，不经过 DOM 事件，故下一微任务即生效。
    return Promise.resolve().then(() => expect(input().value).toBe('邯郸'));
  });
});

describe('AutoComplete：本地检索与防抖', () => {
  it('键入后展开弹层并只渲染匹配项', async () => {
    render(() => <AutoComplete options={OPTIONS} aria-label="城市" />);
    type('石');
    await waitFor(() => expect(screen.getByRole('listbox')).toBeInTheDocument());
    await waitFor(() => {
      expect(document.querySelectorAll('[data-scui-option]')).toHaveLength(1);
      expect(document.querySelector('[data-scui-option]')).toHaveTextContent('石家庄');
    });
    expect(root()).toHaveAttribute('data-scui-open');
  });

  it('onSearch 在防抖窗口内只发一次，onChange 每次键入都发', async () => {
    const onSearch = vi.fn();
    const onChange = vi.fn();
    render(() => (
      <AutoComplete
        options={OPTIONS}
        debounce={20}
        onSearch={onSearch}
        onChange={onChange}
        aria-label="城市"
      />
    ));

    type('石');
    type('石家');
    type('石家庄');
    expect(onChange).toHaveBeenCalledTimes(3);
    // 键入阶段一次都不该派发：三次键入落在同一个 20ms 窗口里。
    expect(onSearch).not.toHaveBeenCalled();

    await wait(60);
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('石家庄');
  });

  it('debounce=0 时同步直发，不再排队', () => {
    const onSearch = vi.fn();
    render(() => (
      <AutoComplete options={OPTIONS} debounce={0} onSearch={onSearch} aria-label="城市" />
    ));
    type('邯');
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('邯');
  });

  it('无匹配时给出空态提示，且 loading 时换成加载文案', async () => {
    const { unmount } = render(() => <AutoComplete options={OPTIONS} aria-label="城市" />);
    type('南京');
    await waitFor(() =>
      expect(document.querySelector('[data-scui-role="auto-complete-empty"]')).toHaveTextContent(
        '无匹配结果',
      ),
    );
    unmount();

    // 提示挂在弹层里，弹层未展开时不在 DOM —— 先键入一层把它打开。
    render(() => <AutoComplete options={OPTIONS} loading loadingText="检索中" aria-label="城市" />);
    type('石');
    await waitFor(() =>
      expect(document.querySelector('[data-scui-role="auto-complete-loading"]')).toHaveTextContent(
        '检索中',
      ),
    );
    expect(document.querySelector('[data-scui-role="auto-complete-empty"]')).toBeNull();
  });
});

describe('AutoComplete：键盘与选中', () => {
  it('↓ 高亮首项后 Enter 选中：回填 label 并派发 onSelect', async () => {
    const onSelect = vi.fn();
    const onChange = vi.fn();
    render(() => (
      <AutoComplete options={OPTIONS} onSelect={onSelect} onChange={onChange} aria-label="城市" />
    ));

    type('河');
    await waitFor(() => expect(screen.getByRole('listbox')).toBeInTheDocument());
    // 「河」不匹配任何项，换个能匹配的关键词再走键盘。
    type('邯');
    await waitFor(() => expect(document.querySelectorAll('[data-scui-option]').length).toBe(1));

    fireEvent.keyDown(input(), { key: 'ArrowDown' });
    fireEvent.keyDown(input(), { key: 'Enter' });

    await waitFor(() => expect(onSelect).toHaveBeenCalledTimes(1));
    // 原样回传消费方给的对象：不给 `disabled` 补默认值，也不重造副本。
    expect(onSelect.mock.calls[0]?.[0]).toEqual({ value: 'hd', label: '邯郸' });
    expect(input().value).toBe('邯郸');
  });

  it('Esc 收起弹层但保留已键入的自由文本', async () => {
    render(() => <AutoComplete options={OPTIONS} aria-label="城市" />);
    type('石家');
    await waitFor(() => expect(root()).toHaveAttribute('data-scui-open'));

    fireEvent.keyDown(input(), { key: 'Escape' });
    await waitFor(() => expect(root()).not.toHaveAttribute('data-scui-open'));
    expect(input().value).toBe('石家');
  });

  it('自由文本失焦后不被清空（noResetInputOnBlur）', async () => {
    render(() => <AutoComplete options={OPTIONS} aria-label="城市" />);
    type('不确定的城市');
    fireEvent.blur(input());
    expect(input().value).toBe('不确定的城市');
  });

  it('禁用项不可被键盘选中', async () => {
    const onSelect = vi.fn();
    render(() => <AutoComplete options={OPTIONS} onSelect={onSelect} aria-label="城市" />);
    type('唐');
    await waitFor(() => expect(document.querySelectorAll('[data-scui-option]').length).toBe(1));

    fireEvent.keyDown(input(), { key: 'ArrowDown' });
    fireEvent.keyDown(input(), { key: 'Enter' });
    expect(onSelect).not.toHaveBeenCalled();
  });
});

describe('AutoComplete：清除', () => {
  it('有文本才出现清除按钮，点击后清空文本并重发一次检索', async () => {
    const onSearch = vi.fn();
    render(() => (
      <AutoComplete
        options={OPTIONS}
        allowClear
        debounce={20}
        onSearch={onSearch}
        aria-label="城市"
      />
    ));
    expect(document.querySelector('[data-scui-role="auto-complete-clear"]')).toBeNull();

    type('石家庄');
    await waitFor(() =>
      expect(document.querySelector('[data-scui-role="auto-complete-clear"]')).not.toBeNull(),
    );

    fireEvent.click(element('[data-scui-role="auto-complete-clear"]'));
    expect(input().value).toBe('');
    await wait(60);
    expect(onSearch).toHaveBeenLastCalledWith('');
  });
});
