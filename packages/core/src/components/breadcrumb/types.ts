/**
 * `Breadcrumb` 的对外类型（T5-10，导航三件套之一）。
 *
 * 约束：
 * - **分隔符与下拉分离**：`separator` 是纯装饰（对读屏隐藏），下拉项是带 `menu` 的面包屑项；
 * - **下拉复用浮层原语**：组件层不写 Portal / 定位 / ESC / 焦点归还；
 * - **不依赖路由**：项只带 `label` 与可选 `href`，渲染成原生 `<a>` 或 `<span>`，组件不 import 路由库；
 * - **SSR-safe**：服务端输出完整层级骨架与触发器，浮层内容只在客户端 Portal 挂载。
 */
import type { JSX } from 'solid-js';

/** 下拉菜单中的一个可选项。 */
export interface BreadcrumbMenuItem {
  /** 唯一键，作为回调参数。 */
  key: string;
  /** 展示文案。 */
  label: string;
  /** 选中该项时回调。 @default undefined */
  onSelect?: (key: string) => void;
}

/** 一个面包屑项。 */
export interface BreadcrumbItem {
  /** 唯一键；缺省时按索引兜底，供定位与测试锚点使用。 @default undefined */
  key?: string;
  /** 展示文案，同时作为可访问名称。 */
  label: string;
  /** 原生链接地址；给了就渲染成 `<a>`，否则渲染成 `<span>`。 @default undefined */
  href?: string;
  /** 下拉菜单项；非空即该项显示为可展开的下拉触发器。 @default undefined */
  menu?: BreadcrumbMenuItem[];
}

export interface BreadcrumbProps {
  /** 面包屑项，按层级从左到右。 */
  items: BreadcrumbItem[];
  /** 分隔符文案；对读屏隐藏，纯装饰。 @default '/' */
  separator?: string;
  /** 分隔符浮层方向。 @default 'bottom-start' */
  placement?: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
  /** 是否渲染箭头。 @default false */
  arrow?: boolean;
  /** 可访问名称。 @default '面包屑' */
  'aria-label'?: string;
  /** 附加类名。 @default undefined */
  class?: string;
  /** 行内样式。 @default undefined */
  style?: string | JSX.CSSProperties;
  /** 透传到根节点的 data-* 属性。 */
  [key: `data-${string}`]: string | undefined;
}
