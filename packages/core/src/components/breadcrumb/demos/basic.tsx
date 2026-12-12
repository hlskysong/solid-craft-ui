import { Breadcrumb } from 'solid-craft';
import type { BreadcrumbItem } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '基础层级',
  description: '基础层级：链接项与末项按序排列，末项标记当前页，分隔符对读屏隐藏。',
};

const items: BreadcrumbItem[] = [
  { key: 'home', label: '首页', href: '/home' },
  { key: 'order', label: '订单', href: '/order' },
  { key: 'detail', label: '详情' },
];

export default function BasicDemo() {
  return (
    <DemoSection title="基础面包屑">
      <Breadcrumb items={items} />
    </DemoSection>
  );
}
