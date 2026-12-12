import { Breadcrumb } from 'solid-craft';
import type { BreadcrumbItem } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '下拉切换',
  description: '下拉切换：中间项点击展开同级选项，选中后回写文案与当前层级。',
};

export default function DropdownDemo() {
  const [level, setLevel] = createSignal('列表');
  const items: () => BreadcrumbItem[] = () => [
    { key: 'home', label: '首页' },
    {
      key: 'order',
      label: level(),
      menu: [
        { key: 'list', label: '列表', onSelect: () => setLevel('列表') },
        { key: 'detail', label: '详情', onSelect: () => setLevel('详情') },
      ],
    },
    { key: 'current', label: '当前页' },
  ];
  return (
    <DemoSection title="带下拉的面包屑">
      <Breadcrumb items={items()} />
    </DemoSection>
  );
}
