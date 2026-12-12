/**
 * Breadcrumb 单测（T5-10）：层级 / 分隔符 / 链接 / 末项当前态 / 下拉回写。
 */
import { cleanup, render } from '@solidjs/testing-library';
import { afterEach, describe, expect, it } from 'vitest';

import { Breadcrumb } from './Breadcrumb';
import type { BreadcrumbItem } from './types';

afterEach(cleanup);

const items: BreadcrumbItem[] = [
  { key: 'home', label: '首页', href: '/home' },
  { key: 'order', label: '订单', href: '/order' },
  { key: 'detail', label: '详情' },
];

describe('Breadcrumb T5-10', () => {
  it('层级骨架：nav + ol + 项，分隔符对读屏隐藏', () => {
    render(() => <Breadcrumb items={items} />);
    expect(document.querySelector('[data-scui-role="breadcrumb"]')?.tagName).toBe('NAV');
    expect(document.querySelectorAll('[data-scui-role="breadcrumb-item"]')).toHaveLength(3);
    const separators = document.querySelectorAll('[data-scui-role="breadcrumb-separator"]');
    expect(separators).toHaveLength(2);
    for (const sep of separators) expect(sep).toHaveAttribute('aria-hidden', 'true');
  });

  it('自定义分隔符', () => {
    render(() => <Breadcrumb items={items} separator="›" />);
    expect(document.querySelector('[data-scui-role="breadcrumb-separator"]')).toHaveTextContent(
      '›',
    );
  });

  it('链接与非链接末项', () => {
    render(() => <Breadcrumb items={items} />);
    expect(document.querySelectorAll('[data-scui-role="breadcrumb-link"]')).toHaveLength(2);
    expect(document.querySelector('[data-scui-role="breadcrumb-link"]')).toHaveAttribute(
      'href',
      '/home',
    );
    expect(document.querySelector('[data-scui-role="breadcrumb-text"]')).toHaveTextContent('详情');
  });

  it('末项带 aria-current=page', () => {
    render(() => <Breadcrumb items={items} />);
    const last = document.querySelectorAll('[data-scui-role="breadcrumb-item"]')[2];
    expect(last).toHaveAttribute('aria-current', 'page');
  });

  it('下拉：带 menu 的项渲染浮层触发器，首帧不挂浮层内容', () => {
    const withMenu: BreadcrumbItem[] = [
      {
        key: 'home',
        label: '首页',
        menu: [
          { key: 'a', label: '概览' },
          { key: 'b', label: '配置' },
        ],
      },
      { key: 'detail', label: '详情' },
    ];
    render(() => <Breadcrumb items={withMenu} />);
    const trigger = document.querySelector('[data-scui-role="breadcrumb-dropdown-trigger"]');
    expect(trigger).toBeTruthy();
    // 浮层经 Portal 在客户端 ready 后挂载；jsdom 首帧无浮层内容（与 SSR 同口径）。
    expect(document.querySelectorAll('[data-scui-role="breadcrumb-menu-item"]')).toHaveLength(0);
  });
});
