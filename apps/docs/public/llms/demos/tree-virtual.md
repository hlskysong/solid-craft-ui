# Tree 树 · 虚拟滚动（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/tree/demos/virtual.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

复用 Table 的虚拟原语；服务端与首帧输出全量节点，挂载后只渲染可见区。

## 完整源码

```tsx
import { createMemo } from 'solid-js';
import { Tree } from 'solid-craft';
import type { TreeNode } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

const data: TreeNode[] = Array.from({ length: 400 }, (_, index) => ({
  key: `node-${index}`,
  title: `节点 ${index + 1}`,
}));

export const demo = {
  title: '虚拟滚动',
  description: '复用 Table 的虚拟原语；服务端与首帧输出全量节点，挂载后只渲染可见区。',
};

export default function VirtualDemo() {
  const virtual = createMemo(() => ({ rowHeight: 24, height: 240, overscan: 5 }));
  return (
    <DemoSection title="大量节点">
      <Tree data={data} virtual={virtual()} aria-label="虚拟滚动树" />
    </DemoSection>
  );
}
```

## 相关页面

- [Tree 树 API](../exports/tree.md)
- [设计 Token](../design/tokens.md)
