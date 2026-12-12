/**
 * `Statistic` 单测（T5-12）。
 *
 * 格式化是本组件唯一的真逻辑，因此同时覆盖纯函数 `formatStatisticValue` 与组件渲染：
 * 半进位（0.145 → 0.15）、千分位、负数、分隔符替换、空值占位、超大数不用科学计数法。
 */
import { cleanup, render } from '@solidjs/testing-library';
import { afterEach, describe, expect, it } from 'vitest';
import { formatStatisticValue, STATISTIC_EMPTY } from './format';
import { Statistic } from './Statistic';

afterEach(cleanup);

describe('formatStatisticValue：十进制精度', () => {
  it('0.145 保留两位是 0.15（不是浮点的 0.14）', () => {
    expect(formatStatisticValue(0.145, { precision: 2 })).toBe('0.15');
  });

  it('1.005 保留两位是 1.01（浮点会给出 1.00）', () => {
    expect(formatStatisticValue('1.005', { precision: 2 })).toBe('1.01');
  });

  it('2.675 保留两位是 2.68', () => {
    expect(formatStatisticValue('2.675', { precision: 2 })).toBe('2.68');
  });

  it('0.1 + 0.2 这类值由调用方以数字串传入时保持精确', () => {
    expect(formatStatisticValue('0.3', { precision: 2 })).toBe('0.30');
  });

  it('precision=0 去掉小数部分', () => {
    expect(formatStatisticValue(2.6, { precision: 0 })).toBe('3');
  });
});

describe('formatStatisticValue：分隔符与边界', () => {
  it('默认千分位与小数为 , 和 .', () => {
    expect(formatStatisticValue(1234567.891, { precision: 2 })).toBe('1,234,567.89');
  });

  it('可以换成分隔符组合', () => {
    expect(
      formatStatisticValue(1234567.891, {
        precision: 2,
        groupSeparator: ' ',
        decimalSeparator: ',',
      }),
    ).toBe('1 234 567,89');
  });

  it('空分隔符表示不分组', () => {
    expect(formatStatisticValue(1234567, { groupSeparator: '' })).toBe('1234567');
  });

  it('负数保留符号且不影响分组', () => {
    expect(formatStatisticValue(-1234567.5, { precision: 1 })).toBe('-1,234,567.5');
  });

  it('三位以内不分组', () => {
    expect(formatStatisticValue(999)).toBe('999');
  });

  it('大数不用科学计数法', () => {
    expect(formatStatisticValue('1e21')).toBe('1,000,000,000,000,000,000,000');
  });

  it('空值显示占位符', () => {
    expect(formatStatisticValue(undefined)).toBe(STATISTIC_EMPTY);
    expect(formatStatisticValue('')).toBe(STATISTIC_EMPTY);
    expect(formatStatisticValue('   ')).toBe(STATISTIC_EMPTY);
  });

  it('非数字串原样返回，不吞内容', () => {
    expect(formatStatisticValue('暂无数据')).toBe('暂无数据');
  });

  it('缺省 precision 时保留原始小数位', () => {
    expect(formatStatisticValue('12.340')).toBe('12.34');
  });
});

describe('Statistic：渲染', () => {
  const number = (): HTMLElement | null =>
    document.querySelector<HTMLElement>('[data-scui-role="statistic-number"]');

  it('四块按内容缺席', () => {
    render(() => <Statistic value={1} />);
    expect(document.querySelector('[data-scui-role="statistic-title"]')).toBeNull();
    expect(document.querySelector('[data-scui-role="statistic-prefix"]')).toBeNull();
    expect(document.querySelector('[data-scui-role="statistic-suffix"]')).toBeNull();
    expect(number()?.textContent).toBe('1');
  });

  it('标题 / 前缀 / 后缀都渲染', () => {
    render(() => (
      <Statistic title="合同金额" value="1234567.891" precision={2} prefix="¥" suffix="万元" />
    ));
    expect(document.querySelector('[data-scui-role="statistic-title"]')?.textContent).toBe(
      '合同金额',
    );
    expect(document.querySelector('[data-scui-role="statistic-prefix"]')?.textContent).toBe('¥');
    expect(document.querySelector('[data-scui-role="statistic-suffix"]')?.textContent).toBe('万元');
    expect(number()?.textContent).toBe('1,234,567.89');
  });

  it('precision 生效', () => {
    render(() => <Statistic value={0.145} precision={2} />);
    expect(number()?.textContent).toBe('0.15');
  });

  it('formatter 接管数字文本', () => {
    render(() => <Statistic value={36} formatter={(value) => `${value} 小时`} />);
    expect(number()?.textContent).toBe('36 小时');
  });

  it('没有值时显示占位符', () => {
    render(() => <Statistic title="未填报" />);
    expect(number()?.textContent).toBe(STATISTIC_EMPTY);
  });

  it('class 与原生属性透传', () => {
    render(() => <Statistic value={1} class="my-stat" data-testid="stat-root" />);
    const root = document.querySelector<HTMLElement>('[data-scui-role="statistic"]');
    expect(root?.classList.contains('scui-statistic')).toBe(true);
    expect(root?.classList.contains('my-stat')).toBe(true);
    expect(root?.getAttribute('data-testid')).toBe('stat-root');
  });
});
