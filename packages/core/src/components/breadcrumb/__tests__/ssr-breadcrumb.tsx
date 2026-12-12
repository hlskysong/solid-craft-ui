/**
 * T5-10 SSR 入口：Breadcrumb 静态骨架。
 *
 * 服务端输出完整层级骨架与下拉触发器；浮层内容经 Portal 只在客户端挂载，
 * counts 锁 0（breadcrumb-dropdown / breadcrumb-menu 首帧零输出）。
 */
import { renderToString } from 'solid-js/web';

import { Breadcrumb } from '../Breadcrumb';
import type { BreadcrumbItem } from '../types';

const items: BreadcrumbItem[] = [
  { key: 'home', label: '首页', href: '/home' },
  { key: 'system', label: '系统', menu: [{ key: 'users', label: '用户' }] },
  { key: 'detail', label: '详情' },
];

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN" data-testid="breadcrumb-ssr-page">
      <Breadcrumb items={items} data-testid="breadcrumb-ssr-main" />
      <Breadcrumb items={items} separator="›" data-testid="breadcrumb-ssr-custom" />
    </div>
  ));
}
