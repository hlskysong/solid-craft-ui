# Tree 树 · 异步加载（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/tree/demos/async.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

末端节点展开时调用 loadData；进行中输出 aria-busy，结果按序回填，后发不覆盖先发。

## 完整源码

```tsx
import { createSignal, For } from 'solid-js';
import { Tree } from 'solid-craft';
import type { TreeNode } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

const data: TreeNode[] = [
  { key: 'root-a', title: '分类目录（点箭头加载）' },
  { key: 'root-b', title: '静态节点' },
];

const childrenByKey: Record<string, TreeNode[]> = {
  'root-a': [
    { key: 'root-a-1', title: '第一项' },
    { key: 'root-a-2', title: '第二项' },
  ],
};

export const demo = {
  title: '异步加载',
  description: '末端节点展开时调用 loadData；进行中输出 aria-busy，结果按序回填，后发不覆盖先发。',
};

export default function AsyncDemo() {
  const [log, setLog] = createSignal<string[]>([]);
  return (
    <DemoSection title="异步树">
      <Tree
        data={data}
        loadData={async (node) => {
          setLog((items) => [...items, node.key]);
          await new Promise((resolve) => setTimeout(resolve, 60));
          return childrenByKey[node.key] ?? [];
        }}
        onLoad={(node) => setLog((items) => [...items, `loaded:${node.key}`])}
        aria-label="异步树"
      />
      <output data-testid="tree-async-log">
        <For each={log()}>{(entry) => `${entry} `}</For>
      </output>
    </DemoSection>
  );
}
```

## 相关页面

- [Tree 树 API](../exports/tree.md)
- [设计 Token](../design/tokens.md)
