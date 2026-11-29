# Form 表单 · 字段联动与条件渲染（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/form/demos/dependencies.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

dependencies 在依赖写值时清空错误；shouldUpdate 按前后快照决定是否渲染子树。

## 完整源码

```tsx
import { createSignal, Show } from 'solid-js';
import { Button, Form, Input, Select, useForm, type FormValues } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '字段联动与条件渲染',
  description: 'dependencies 在依赖写值时清空错误；shouldUpdate 按前后快照决定是否渲染子树。',
};

const ROLE_OPTIONS = [
  { value: 'staff', label: '普通成员' },
  { value: 'admin', label: '管理员' },
];

export default function DependenciesDemo() {
  const [form] = useForm<FormValues>({ role: 'staff', code: '', reason: '', extra: '' });
  const [result, setResult] = createSignal('尚未提交');

  return (
    <DemoSection title="角色与附加信息联动">
      <Form
        form={form}
        aria-label="角色联动"
        onFinish={(values) => setResult(`通过 ${JSON.stringify(values)}`)}
        onFinishFailed={(errors) => setResult(`失败 ${JSON.stringify(errors)}`)}
      >
        <Form.Item name="role" label="角色">
          <Select options={ROLE_OPTIONS} data-testid="dep-role" />
        </Form.Item>
        <Form.Item
          name="code"
          label="编码"
          dependencies={['role']}
          rules={[
            { required: true, message: '请输入编码' },
            {
              validator: (value, values) =>
                values.role === 'admin' && (typeof value === 'string' ? value.length : 0) < 4
                  ? '管理员编码至少四位'
                  : undefined,
            },
          ]}
        >
          <Input placeholder="编码" data-testid="dep-code" />
        </Form.Item>
        <Form.Item
          shouldUpdate={(prev, cur) => prev.role !== cur.role}
          data-testid="dep-should-update"
        >
          {(values) => (
            <Show when={values.role === 'admin'}>
              <Form.Item name="reason" label="说明">
                <Input placeholder="管理员需填写说明" data-testid="dep-reason" />
              </Form.Item>
            </Show>
          )}
        </Form.Item>
        <Form.Item
          shouldUpdate={(prev, cur) => prev.code !== cur.code}
          data-testid="dep-code-watch"
        >
          {(values) => (
            <span>
              编码长度：
              <output data-testid="dep-code-length">
                {typeof values.code === 'string' ? values.code.length : 0}
              </output>
            </span>
          )}
        </Form.Item>
        <Button htmlType="submit" data-testid="dep-submit">
          提交
        </Button>
      </Form>
      <span>
        提交结果：<output data-testid="dep-result">{result()}</output>
      </span>
    </DemoSection>
  );
}
```

## 相关页面

- [Form 表单 API](../exports/form.md)
- [设计 Token](../design/tokens.md)
