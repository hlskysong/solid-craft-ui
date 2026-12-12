import { Dropdown } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '分割线与禁用项',
  description: '分割线按项声明，禁用项保留结构但不参与选中。',
};

const items = [
  { key: 'rename', label: '重命名' },
  { key: 'duplicate', label: '创建副本', divided: true },
  { key: 'archive', label: '归档', disabled: true },
];

export default function DividerDemo() {
  return (
    <DemoSection title="分组菜单">
      <Dropdown items={items} data-testid="dropdown-divider">
        更多
      </Dropdown>
    </DemoSection>
  );
}
