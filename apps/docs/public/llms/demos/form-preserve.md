# Form 表单 · 字段保留与错误路径（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/form/demos/preserve.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

preserve=false 的字段卸载即清值；错误经 aria-invalid 与 role=alert 可测。

## 完整源码

```tsx
import { createSignal, Show } from 'solid-js';
import { Button, Form, Input, useForm, type FormValues } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '字段保留与错误路径',
  description: 'preserve=false 的字段卸载即清值；错误经 aria-invalid 与 role=alert 可测。',
};

export default function PreserveDemo() {
  const [form] = useForm<FormValues>({ note: '', detail: '' });
  const [show, setShow] = createSignal(true);
  const [result, setResult] = createSignal('尚未提交');
  const [detail, setDetail] = createSignal('');

  return (
    <DemoSection title="条件字段与校验错误">
      <Form
        form={form}
        aria-label="保留语义"
        onFinish={(values) => setResult(`通过 ${JSON.stringify(values)}`)}
        onFinishFailed={(errors) => setResult(`失败 ${JSON.stringify(errors)}`)}
      >
        <Form.Item
          name="note"
          label="备注"
          rules={[{ required: true, message: '请输入备注' }]}
          data-testid="preserve-note-item"
        >
          <Input placeholder="备注" data-testid="preserve-note" />
        </Form.Item>
        <Show when={show()}>
          <Form.Item
            name="detail"
            label="补充"
            preserve={false}
            rules={[{ required: true, message: '请输入补充' }]}
            data-testid="preserve-detail-item"
          >
            <Input
              placeholder="补充"
              data-testid="preserve-detail"
              onInput={(e) => setDetail(e.currentTarget.value)}
            />
          </Form.Item>
        </Show>
        <div class="demo-row">
          <Button
            htmlType="button"
            variant="outline"
            color="neutral"
            data-testid="preserve-toggle"
            onClick={() => {
              setShow((value) => !value);
              setDetail('');
            }}
          >
            切换补充
          </Button>
          <Button
            htmlType="button"
            variant="outline"
            color="neutral"
            data-testid="preserve-reset"
            onClick={() => form.resetFields()}
          >
            重置
          </Button>
          <Button htmlType="submit" data-testid="preserve-submit">
            提交
          </Button>
        </div>
      </Form>
      <span>
        提交结果：<output data-testid="preserve-result">{result()}</output>
      </span>
      <span>
        补充字段：
        <output data-testid="preserve-value">{detail()}</output>
      </span>
    </DemoSection>
  );
}
```

## 相关页面

- [Form 表单 API](../exports/form.md)
- [设计 Token](../design/tokens.md)
