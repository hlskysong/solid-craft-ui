# List 列表 · 尺寸与边框（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/list/demos/bordered.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

尺寸走 data-scui-size 只改内距与字号；bordered 输出存在即真的 data-scui-bordered，切换前后尺寸不抖。

## 完整源码

```tsx
import { List } from 'solid-craft';

import { DemoSection, SIZES } from '../../demos/shared';

export const demo = {
  title: '尺寸与边框',
  description:
    '尺寸走 data-scui-size 只改内距与字号；bordered 输出存在即真的 data-scui-bordered，切换前后尺寸不抖。',
};

const DATA = ['资产编号 A-1024', '资产编号 A-1025', '资产编号 A-1026'];

export default function ListBorderedDemo() {
  return (
    <>
      {SIZES.map((size) => (
        <DemoSection title={`${size} + 边框`}>
          <List
            dataSource={DATA}
            size={size}
            bordered
            renderItem={(item) => <span>{item}</span>}
            data-testid={`list-size-${size}`}
          />
        </DemoSection>
      ))}
    </>
  );
}
```

## 相关页面

- [List 列表 API](../exports/list.md)
- [设计 Token](../design/tokens.md)
