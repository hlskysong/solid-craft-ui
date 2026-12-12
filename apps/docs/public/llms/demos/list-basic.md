# List 列表 · 数据驱动的基础列表（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/list/demos/basic.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

给定 dataSource 与 renderItem 即可；头部与尾部按内容缺席，条目渲染走 Index，数据换引用不会重建整行节点。

## 完整源码

```tsx
import { List } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '数据驱动的基础列表',
  description:
    '给定 dataSource 与 renderItem 即可；头部与尾部按内容缺席，条目渲染走 Index，数据换引用不会重建整行节点。',
};

const DATA = [
  { id: 'a', name: '维简设备采购计划', owner: '宋桂明', status: '评审中' },
  { id: 'b', name: '年度检修计划', owner: '李凯', status: '已通过' },
  { id: 'c', name: '安全费提取台账', owner: '王芳', status: '草稿' },
];

export default function ListBasicDemo() {
  return (
    <DemoSection title="带头部与尾部">
      <List
        dataSource={DATA}
        header="最近更新的计划"
        footer="共 3 条"
        renderItem={(item) => (
          <>
            <span>{item.name}</span>
            <span>{item.owner}</span>
            <span>{item.status}</span>
          </>
        )}
      />
    </DemoSection>
  );
}
```

## 相关页面

- [List 列表 API](../exports/list.md)
- [设计 Token](../design/tokens.md)
