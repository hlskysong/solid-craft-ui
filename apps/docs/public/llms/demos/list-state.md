# List 列表 · 空态与加载态（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/list/demos/state.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

空态复用 Empty、加载态复用 Spin，两者互斥：加载中不显示空态，空列表不显示转圈。

## 完整源码

```tsx
import { List } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '空态与加载态',
  description: '空态复用 Empty、加载态复用 Spin，两者互斥：加载中不显示空态，空列表不显示转圈。',
};

export default function ListStateDemo() {
  return (
    <>
      <DemoSection title="空列表">
        <List dataSource={[]} header="审批记录" emptyText="还没有审批记录" />
      </DemoSection>
      <DemoSection title="加载中">
        <List dataSource={[]} header="审批记录" loading />
      </DemoSection>
    </>
  );
}
```

## 相关页面

- [List 列表 API](../exports/list.md)
- [设计 Token](../design/tokens.md)
