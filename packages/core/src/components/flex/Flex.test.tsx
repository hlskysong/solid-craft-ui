import { cleanup, render, screen } from '@solidjs/testing-library';
import { afterEach, describe, expect, it } from 'vitest';
import { Flex } from './Flex';

afterEach(cleanup);

const rootOf = (text: string) => {
  const node = screen.getByText(text).parentElement;
  expect(node).not.toBeNull();
  return node as HTMLElement;
};

describe('Flex', () => {
  it('默认输出排列 / 分布 / 对齐 / 间距四态，且不写行内属性', () => {
    render(() => (
      <Flex>
        <span>默认甲</span>
        <span>默认乙</span>
      </Flex>
    ));

    const root = rootOf('默认甲');
    expect(root).toHaveAttribute('data-scui-orientation', 'horizontal');
    expect(root).toHaveAttribute('data-scui-justify', 'start');
    expect(root).toHaveAttribute('data-scui-align', 'stretch');
    expect(root).toHaveAttribute('data-scui-size', 'medium');
    expect(root).not.toHaveAttribute('data-scui-wrap');
    expect(root).not.toHaveAttribute('data-scui-inline');
  });

  it('direction 用 orientation 表达，不占用书写方向属性', () => {
    render(() => (
      <Flex direction="vertical">
        <span>纵甲</span>
      </Flex>
    ));

    const root = rootOf('纵甲');
    expect(root).toHaveAttribute('data-scui-orientation', 'vertical');
    expect(root).not.toHaveAttribute('data-scui-direction');
  });

  it('justify 五档全部落到 data-scui-justify', () => {
    const values = ['start', 'center', 'end', 'between', 'around'] as const;
    render(() => (
      <>
        {values.map((value) => (
          <Flex justify={value}>
            <span>{`分布-${value}`}</span>
          </Flex>
        ))}
      </>
    ));

    for (const value of values) {
      expect(rootOf(`分布-${value}`)).toHaveAttribute('data-scui-justify', value);
    }
  });

  it('align 五档全部落到 data-scui-align', () => {
    const values = ['stretch', 'start', 'center', 'end', 'baseline'] as const;
    render(() => (
      <>
        {values.map((value) => (
          <Flex align={value}>
            <span>{`对齐-${value}`}</span>
          </Flex>
        ))}
      </>
    ));

    for (const value of values) {
      expect(rootOf(`对齐-${value}`)).toHaveAttribute('data-scui-align', value);
    }
  });

  it('wrap 与 inline 是「存在即真」的属性，关闭时节点上不出现', () => {
    render(() => (
      <>
        <Flex wrap inline>
          <span>开启</span>
        </Flex>
        <Flex wrap={false} inline={false}>
          <span>关闭</span>
        </Flex>
      </>
    ));

    const on = rootOf('开启');
    expect(on).toHaveAttribute('data-scui-wrap', 'true');
    expect(on).toHaveAttribute('data-scui-inline', '');
    const off = rootOf('关闭');
    expect(off).not.toHaveAttribute('data-scui-wrap');
    expect(off).not.toHaveAttribute('data-scui-inline');
  });

  it('gap 三档复用 data-scui-size，不与 Space 的口径分叉', () => {
    render(() => (
      <>
        <Flex gap="small">
          <span>窄</span>
        </Flex>
        <Flex gap="large">
          <span>宽</span>
        </Flex>
      </>
    ));

    expect(rootOf('窄')).toHaveAttribute('data-scui-size', 'small');
    expect(rootOf('宽')).toHaveAttribute('data-scui-size', 'large');
  });

  it('保留自定义类名与全部子项顺序', () => {
    render(() => (
      <Flex class="host-class">
        <span>甲</span>
        <span>乙</span>
        <span>丙</span>
      </Flex>
    ));

    const root = rootOf('甲');
    expect(root.classList.contains('scui-flex')).toBe(true);
    expect(root.classList.contains('host-class')).toBe(true);
    expect([...root.children].map((node) => node.textContent)).toEqual(['甲', '乙', '丙']);
  });

  it('空子项仍输出完整容器状态，便于 SSR 与占位一致', () => {
    render(() => <Flex justify="center" />);

    const root = document.querySelector('.scui-flex');
    expect(root).not.toBeNull();
    expect(root).toHaveAttribute('data-scui-justify', 'center');
    expect(root?.children).toHaveLength(0);
  });
});
