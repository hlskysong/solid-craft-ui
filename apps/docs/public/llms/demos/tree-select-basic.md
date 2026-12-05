# TreeSelect 树选择 · 基础用法（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/tree-select/demos/basic.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

单选树形回显；树的展开、键盘导航与 ARIA 语义直接复用 Tree 组件。

## 完整源码

```tsx
import { TreeSelect } from 'solid-craft';
import type { TreeSelectNode, TreeSelectValue } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

const data: TreeSelectNode[] = [
  {
    key: 'rd',
    title: '研发',
    children: [
      { key: 'fe', title: '前端' },
      { key: 'be', title: '后端' },
    ],
  },
  {
    key: 'sj',
    title: '设计',
    children: [
      { key: 'vi', title: '视觉' },
      { key: 'ue', title: '交互' },
    ],
  },
];

export const demo = {
  title: '基础用法',
  description: '单选树形回显；树的展开、键盘导航与 ARIA 语义直接复用 Tree 组件。',
};

export default function BasicDemo() {
  const [value, setValue] = createSignal<TreeSelectValue>([]);
  return (
    <DemoSection title="树选择">
      <TreeSelect
        data={data}
        value={value()}
        onChange={setValue}
        defaultExpandedKeys={['rd']}
        clearable
        placeholder="请选择部门"
        aria-label="部门树选择"
      />
      <p data-testid="treeselect-value">选中：{value().join('、') || '空'}</p>
    </DemoSection>
  );
}
```

## 相关页面

- [TreeSelect 树选择 API](../exports/tree-select.md)
- [设计 Token](../design/tokens.md)
