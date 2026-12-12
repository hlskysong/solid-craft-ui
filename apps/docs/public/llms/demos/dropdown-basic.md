# Dropdown 下拉菜单 · 基础菜单（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/dropdown/demos/basic.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

点击触发器展开菜单，选中回写当前项并关闭浮层。

## 完整源码

```tsx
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
```

## 相关页面

- [Dropdown 下拉菜单 API](../exports/dropdown.md)
- [设计 Token](../design/tokens.md)
