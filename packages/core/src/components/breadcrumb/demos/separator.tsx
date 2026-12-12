import { Breadcrumb } from 'solid-craft';
import type { BreadcrumbItem } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '自定义分隔符',
  description: '自定义分隔符：分隔符只做装饰，可换成箭头或斜线，不影响层级语义。',
};

const items: BreadcrumbItem[] = [
  { key: 'home', label: '首页' },
  { key: 'report', label: '报表' },
  { key: 'detail', label: '详情' },
];

export default function SeparatorDemo() {
  return (
    <DemoSection title="自定义分隔符">
      <Breadcrumb items={items} separator=">" />
    </DemoSection>
  );
}
