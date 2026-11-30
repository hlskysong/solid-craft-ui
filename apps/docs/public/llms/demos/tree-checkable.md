# Tree 树 · 勾选与选中（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/tree/demos/checkable.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

勾选按关联规则连带后代、子项齐全再补父级；半选态用 aria-checked mixed 表达。

## 完整源码

```tsx
import { createSignal, For } from 'solid-js';
import { Tree } from 'solid-craft';
import type { TreeNode } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

const data: TreeNode[] = [
  {
    key: 'g1',
    title: '设备',
    children: [
      { key: 'g1-1', title: '设备一' },
      { key: 'g1-2', title: '设备二' },
      { key: 'g1-3', title: '设备三' },
    ],
  },
  {
    key: 'g2',
    title: '工具',
    children: [
      { key: 'g2-1', title: '量具' },
      { key: 'g2-2', title: '夹具' },
    ],
  },
];

export const demo = {
  title: '勾选与选中',
  description: '勾选按关联规则连带后代、子项齐全再补父级；半选态用 aria-checked mixed 表达。',
};

export default function CheckableDemo() {
  const [checked, setChecked] = createSignal<readonly string[]>(['g1-1']);
  return (
    <DemoSection title="可勾选树">
      <Tree
        data={data}
        checkable
        multiple
        defaultExpandedKeys={['g1', 'g2']}
        checkedKeys={checked()}
        onCheck={(keys) => setChecked(keys)}
        aria-label="设备勾选树"
      />
      <output data-testid="tree-checked">
        已勾选：<For each={checked()}>{(key) => `${key} `}</For>
      </output>
    </DemoSection>
  );
}
```

## 相关页面

- [Tree 树 API](../exports/tree.md)
- [设计 Token](../design/tokens.md)
