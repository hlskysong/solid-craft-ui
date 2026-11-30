# Tree 树 · 原生拖拽（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/tree/demos/draggable.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

HTML5 拖起节点、悬停三等分落点；组件只回调落点，数据重排交给调用方。

## 完整源码

```tsx
import { createSignal } from 'solid-js';
import { Tree } from 'solid-craft';
import type { TreeNode, TreeDropInfo } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

const data: TreeNode[] = [
  {
    key: 'a',
    title: '目录一',
    children: [
      { key: 'a-1', title: '条目一' },
      { key: 'a-2', title: '条目二' },
    ],
  },
  {
    key: 'b',
    title: '目录二',
    children: [{ key: 'b-1', title: '条目三' }],
  },
];

export const demo = {
  title: '原生拖拽',
  description: 'HTML5 拖起节点、悬停三等分落点；组件只回调落点，数据重排交给调用方。',
};

export default function DraggableDemo() {
  const [last, setLast] = createSignal('尚未拖拽');
  const onDrop = (info: TreeDropInfo): void => {
    setLast(`${info.dragKey} → ${info.dropKey}（${info.position}）`);
  };
  return (
    <DemoSection title="可拖拽树">
      <Tree
        data={data}
        draggable
        defaultExpandedKeys={['a', 'b']}
        onDrop={onDrop}
        aria-label="可拖拽树"
      />
      <output data-testid="tree-drop-result">{last()}</output>
    </DemoSection>
  );
}
```

## 相关页面

- [Tree 树 API](../exports/tree.md)
- [设计 Token](../design/tokens.md)
