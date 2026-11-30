# Tree 树 · 基础用法（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/tree/demos/basic.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

展开、选中与键盘导航；方向键移动焦点，回车切换展开，根节点带 aria 树语义。

## 完整源码

```tsx
import { Tree } from 'solid-craft';
import type { TreeNode } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

const data: TreeNode[] = [
  {
    key: 'dept-1',
    title: '研发',
    children: [
      { key: 'dept-1-1', title: '前端' },
      { key: 'dept-1-2', title: '后端' },
      { key: 'dept-1-3', title: '测试' },
    ],
  },
  {
    key: 'dept-2',
    title: '设计',
    children: [
      { key: 'dept-2-1', title: '视觉' },
      { key: 'dept-2-2', title: '交互' },
    ],
  },
  { key: 'dept-3', title: '运维' },
];

export const demo = {
  title: '基础用法',
  description: '展开、选中与键盘导航；方向键移动焦点，回车切换展开，根节点带 aria 树语义。',
};

export default function BasicDemo() {
  return (
    <DemoSection title="基础树">
      <Tree data={data} defaultExpandedKeys={['dept-1']} aria-label="部门基础树" />
    </DemoSection>
  );
}
```

## 相关页面

- [Tree 树 API](../exports/tree.md)
- [设计 Token](../design/tokens.md)
