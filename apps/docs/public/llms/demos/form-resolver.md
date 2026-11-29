# Form 表单 · schema 校验（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/form/demos/resolver.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

Zod 与 Valibot 两条适配走可选依赖；异步校验期间表单标记挂起，后发结果覆盖先发。

## 完整源码

```tsx
import { createSignal } from 'solid-js';
import { Button, Form, Input, valibotResolver, zodResolver } from 'solid-craft';
import * as valibot from 'valibot';
import { z } from 'zod';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: 'schema 校验',
  description: 'Zod 与 Valibot 两条适配走可选依赖；异步校验期间表单标记挂起，后发结果覆盖先发。',
};

const zodSchema = z.object({
  name: z.string().min(2, '名称至少两位'),
  email: z.email('邮箱格式不正确'),
});

const valibotSchema = valibot.object({
  code: valibot.pipe(valibot.string(), valibot.minLength(3, '编码至少三位')),
});

export default function ResolverDemo() {
  const [result, setResult] = createSignal('尚未校验');

  return (
    <DemoSection title="两条适配">
      <Form
        initialValues={{ name: '', email: '' }}
        resolver={zodResolver(zodSchema)}
        aria-label="名称校验"
        onFinish={(values) => setResult(`通过 ${JSON.stringify(values)}`)}
        onFinishFailed={(errors) => setResult(`失败 ${JSON.stringify(errors)}`)}
      >
        <Form.Item name="name" label="名称">
          <Input placeholder="至少两位" data-testid="resolver-zod-name" />
        </Form.Item>
        <Form.Item name="email" label="邮箱">
          <Input placeholder="填写邮箱" data-testid="resolver-zod-email" />
        </Form.Item>
        <Button htmlType="submit" data-testid="resolver-zod-submit">
          校验并提交
        </Button>
      </Form>
      <Form
        initialValues={{ code: '' }}
        resolver={valibotResolver(valibotSchema, valibot.safeParse)}
        onFinish={(values) => setResult(`通过 ${JSON.stringify(values)}`)}
        onFinishFailed={(errors) => setResult(`失败 ${JSON.stringify(errors)}`)}
        aria-label="编码校验"
      >
        <Form.Item name="code" label="编码">
          <Input placeholder="至少三位" data-testid="resolver-valibot-code" />
        </Form.Item>
        <Button htmlType="submit" data-testid="resolver-valibot-submit">
          校验并提交
        </Button>
      </Form>
      <span>
        校验结果：<output data-testid="resolver-result">{result()}</output>
      </span>
    </DemoSection>
  );
}
```

## 相关页面

- [Form 表单 API](../exports/form.md)
- [设计 Token](../design/tokens.md)
