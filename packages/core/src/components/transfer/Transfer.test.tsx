/**
 * `Transfer` 组件层单测（T5-13）。
 *
 * 三组契约：
 * 1. 派生 —— 左栏 = `data` 里不在 `value` 的项、右栏 = 在 `value` 里的项，都按
 *    `data` 顺序，所以 `onChange` 的输出顺序确定；
 * 2. 勾选是临时状态 —— 勾选不进值，按按钮才写值，写完后被移动的勾选清掉；
 * 3. 禁用 —— 禁用项勾不上、进不了全选、也移不动；整组 `disabled` 连按钮一起失效。
 */
import { cleanup, fireEvent, render, waitFor } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Transfer } from './Transfer';
import type { TransferItem } from './types';

afterEach(cleanup);

const DATA: TransferItem[] = [
  { key: 'sjz', title: '石家庄' },
  { key: 'hd', title: '邯郸' },
  { key: 'ts', title: '唐山', disabled: true },
  { key: 'bd', title: '保定' },
];

function element<T extends HTMLElement = HTMLElement>(selector: string): T {
  const node = document.querySelector(selector);
  if (!(node instanceof HTMLElement)) throw new Error(`未找到元素 ${selector}`);
  return node as T;
}

const root = (): HTMLFieldSetElement => element<HTMLFieldSetElement>('[data-scui-role="transfer"]');
const sourceItems = (): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>('[data-scui-role="transfer-source-item"]'),
];
const targetItems = (): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>('[data-scui-role="transfer-target-item"]'),
];
const sourceChecks = (): HTMLInputElement[] => [
  ...document.querySelectorAll<HTMLInputElement>(
    '[data-scui-role="transfer-source-item"] input[type="checkbox"]',
  ),
];
const targetChecks = (): HTMLInputElement[] => [
  ...document.querySelectorAll<HTMLInputElement>(
    '[data-scui-role="transfer-target-item"] input[type="checkbox"]',
  ),
];
const moveRight = (): HTMLButtonElement =>
  element<HTMLButtonElement>('[data-scui-role="transfer-move-right"]');
const moveLeft = (): HTMLButtonElement =>
  element<HTMLButtonElement>('[data-scui-role="transfer-move-left"]');
const selectAllSource = (): HTMLInputElement =>
  element<HTMLInputElement>('[data-scui-role="transfer-source-header"] input[type="checkbox"]');

const titlesOf = (nodes: HTMLElement[]): string[] =>
  nodes.map((node) => node.textContent?.replace(/\s+/g, '') ?? '');

describe('Transfer：派生与结构', () => {
  it('左栏是未选项、右栏是已选项，两栏都按 data 顺序', () => {
    render(() => <Transfer data={DATA} defaultValue={['bd', 'hd']} aria-label="城市穿梭" />);
    // 左栏按 data 顺序剩下 石家庄 与禁用项 唐山；右栏按 data 顺序是 邯郸 → 保定，
    // 而不是按 defaultValue 的传入顺序（bd 在前）
    expect(titlesOf(sourceItems())).toEqual(['石家庄', '唐山']);
    expect(titlesOf(targetItems())).toEqual(['邯郸', '保定']);
    expect(root().tagName).toBe('FIELDSET');
    expect(root()).toHaveAttribute('aria-label', '城市穿梭');
    expect(root()).toHaveAttribute('data-scui-size', 'medium');
  });

  it('值为空时右栏给空态，且不渲染列表', () => {
    render(() => <Transfer data={DATA} />);
    expect(targetItems()).toHaveLength(0);
    expect(document.querySelector('[data-scui-role="transfer-target-empty"]')).toHaveTextContent(
      '暂无已选数据',
    );
  });

  it('data 为空时两栏都给空态', () => {
    render(() => <Transfer data={[]} />);
    expect(document.querySelector('[data-scui-role="transfer-source-empty"]')).not.toBeNull();
    expect(document.querySelector('[data-scui-role="transfer-target-empty"]')).not.toBeNull();
  });
});

describe('Transfer：穿梭', () => {
  it('勾选后按钮才可用；移动后 onChange 三参齐全且输出按 data 排序', () => {
    const onChange = vi.fn();
    render(() => <Transfer data={DATA} onChange={onChange} />);

    expect(moveRight()).toBeDisabled();
    fireEvent.click(sourceChecks()[1]!); // 邯郸
    fireEvent.click(sourceChecks()[0]!); // 石家庄
    expect(moveRight()).not.toBeDisabled();

    fireEvent.click(moveRight());

    expect(onChange).toHaveBeenCalledTimes(1);
    const [next, moved, direction] = onChange.mock.calls[0]!;
    expect(next).toEqual(['sjz', 'hd']);
    expect(moved).toEqual(['sjz', 'hd']);
    expect(direction).toBe('right');
    expect(titlesOf(targetItems())).toEqual(['石家庄', '邯郸']);
    // 移动后勾选清空，按钮回到禁用
    expect(moveRight()).toBeDisabled();
  });

  it('反向穿梭把已选项移回左栏', () => {
    const onChange = vi.fn();
    render(() => <Transfer data={DATA} defaultValue={['sjz']} onChange={onChange} />);
    expect(moveLeft()).toBeDisabled();

    fireEvent.click(targetChecks()[0]!);
    fireEvent.click(moveLeft());

    expect(onChange.mock.calls[0]?.[0]).toEqual([]);
    expect(onChange.mock.calls[0]?.[2]).toBe('left');
    expect(titlesOf(sourceItems())).toEqual(['石家庄', '邯郸', '唐山', '保定']);
  });

  it('受控 value 由父级决定：不回写就不动', () => {
    const [value] = createSignal<readonly string[]>([]);
    render(() => <Transfer data={DATA} value={value()} />);
    fireEvent.click(sourceChecks()[0]!);
    fireEvent.click(moveRight());
    // 父级没回写，右栏仍为空
    expect(titlesOf(targetItems())).toEqual([]);
    expect(titlesOf(sourceItems())).toEqual(['石家庄', '邯郸', '唐山', '保定']);
  });

  it('受控值回写后立即反映到两栏', async () => {
    const [value, setValue] = createSignal<readonly string[]>([]);
    render(() => <Transfer data={DATA} value={value()} onChange={(next) => setValue(next)} />);
    fireEvent.click(sourceChecks()[0]!);
    fireEvent.click(moveRight());
    await waitFor(() => expect(titlesOf(targetItems())).toEqual(['石家庄']));
    expect(titlesOf(sourceItems())).toEqual(['邯郸', '唐山', '保定']);
  });
});

describe('Transfer：禁用项', () => {
  it('禁用项复选框是原生 disabled，且不进全选', () => {
    render(() => <Transfer data={DATA} />);
    const tsh = sourceChecks()[2];
    expect(tsh).toBeDisabled();

    fireEvent.click(selectAllSource());
    expect(sourceChecks()[0]).toBeChecked();
    expect(sourceChecks()[1]).toBeChecked();
    expect(tsh).not.toBeChecked();
    // 第 4 项（保定）也属于可选项，一并被选中
    expect(sourceChecks()[3]).toBeChecked();
    // 3 项可选全选 → 全选复选框自身选中
    expect(selectAllSource()).toBeChecked();
  });

  it('部分勾选时全选复选框是半选态', () => {
    render(() => <Transfer data={DATA} />);
    fireEvent.click(sourceChecks()[0]!);
    expect(selectAllSource()).toHaveAttribute('aria-checked', 'mixed');
    expect(
      document.querySelector(
        '[data-scui-role="transfer-source-header"] [data-scui-role="checkbox"]',
      ),
    ).toHaveAttribute('data-scui-checked', 'mixed');
  });

  it('整组 disabled 让 fieldset 原生失效，穿梭按钮不可点', () => {
    render(() => <Transfer data={DATA} disabled defaultValue={['hd']} />);
    expect(root()).toHaveAttribute('data-scui-disabled', '');
    expect(root()).toBeDisabled();
    expect(moveLeft()).toBeDisabled();
    expect(sourceChecks()[0]).toBeDisabled();
  });
});

describe('Transfer：搜索', () => {
  it('搜索词只过滤可见项，且被藏起来的勾选不参与本次移动', () => {
    const onChange = vi.fn();
    render(() => <Transfer data={DATA} searchable onChange={onChange} />);

    fireEvent.click(sourceChecks()[0]!); // 先勾石家庄
    const search = element<HTMLInputElement>('[data-scui-role="transfer-source-search"]');
    search.value = '邯';
    fireEvent.input(search);

    expect(titlesOf(sourceItems())).toEqual(['邯郸']);
    // 石家庄被过滤走后勾选不再计入 → 按钮回到禁用
    expect(moveRight()).toBeDisabled();

    fireEvent.click(sourceChecks()[0]!); // 勾邯郸
    fireEvent.click(moveRight());
    expect(onChange.mock.calls[0]?.[1]).toEqual(['hd']);
    expect(onChange.mock.calls[0]?.[0]).toEqual(['hd']);
  });

  it('搜索无结果时给空态而不是空列表', () => {
    render(() => <Transfer data={DATA} searchable />);
    const search = element<HTMLInputElement>('[data-scui-role="transfer-source-search"]');
    search.value = '南京';
    fireEvent.input(search);
    expect(sourceItems()).toHaveLength(0);
    expect(document.querySelector('[data-scui-role="transfer-source-empty"]')).not.toBeNull();
  });

  it('showSelectAll=false 时头部只有标题与计数', () => {
    render(() => <Transfer data={DATA} showSelectAll={false} />);
    expect(
      document.querySelector('[data-scui-role="transfer-source-header"] input[type="checkbox"]'),
    ).toBeNull();
    expect(document.querySelector('[data-scui-role="transfer-source-count"]')).toHaveTextContent(
      '0/4',
    );
  });
});
