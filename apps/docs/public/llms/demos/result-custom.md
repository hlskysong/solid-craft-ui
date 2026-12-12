# Result 结果 · 自定义内容与操作（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/result/demos/custom.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

图文与底部操作区都由插槽提供，预设文案可被覆盖。

## 完整源码

```tsx
import { Result } from 'solid-craft';
import { Button } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '自定义内容与操作',
  description: '图文与底部操作区都由插槽提供，预设文案可被覆盖。',
};

export default function CustomDemo() {
  return (
    <DemoSection title="带操作的结果">
      <Result status="success" title="提交完成" subtitle="单号已生成">
        更多说明放在这里
        <div class="scui-result__extra">
          <Button>返回列表</Button>
          <Button variant="outline">查看详情</Button>
        </div>
      </Result>
    </DemoSection>
  );
}
```

## 相关页面

- [Result 结果 API](../exports/result.md)
- [设计 Token](../design/tokens.md)
