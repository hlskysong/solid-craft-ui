import { Dropdown } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '基础菜单',
  description: '点击触发器展开菜单，选中回写当前项并关闭浮层。',
};

const items = [
  { key: 'edit', label: '编辑' },
  { key: 'copy', label: '复制' },
  { key: 'share', label: '转发' },
];

export default function BasicDemo() {
  const [picked, setPicked] = createSignal('');
  return (
    <DemoSection title="下拉菜单">
      <Dropdown items={items} onSelect={setPicked} data-testid="dropdown-basic">
        操作
      </Dropdown>
      <p data-testid="dropdown-picked">当前项：{picked()}</p>
    </DemoSection>
  );
}
