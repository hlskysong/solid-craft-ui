# Form 表单 · 动态数组字段（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/form/demos/list.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

Form.List 用稳定 key 管理行，增删与重排不串行；提交快照自动组装成数组。

## 完整源码

```tsx
import { createSignal, For } from 'solid-js';
import { Button, Form, Input, useForm, type FormValues } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '动态数组字段',
  description: 'Form.List 用稳定 key 管理行，增删与重排不串行；提交快照自动组装成数组。',
};

interface Member {
  name: string;
  city: string;
}

const INITIAL_ROWS: Member[] = [
  { name: '张三', city: '石家庄' },
  { name: '李四', city: '邯郸' },
];
const INITIAL: FormValues = { members: INITIAL_ROWS };

export default function ListDemo() {
  const [form] = useForm<FormValues>(INITIAL);
  const [result, setResult] = createSignal('尚未提交');
  const [count, setCount] = createSignal(INITIAL_ROWS.length);

  return (
    <DemoSection title="成员录入：增删与重排">
      <Form
        form={form}
        aria-label="成员录入"
        onFinish={(values) => setResult(`通过 ${JSON.stringify(values)}`)}
        onFinishFailed={(errors) => setResult(`失败 ${JSON.stringify(errors)}`)}
      >
        <Form.List name="members">
          {(fields, ops) => (
            <>
              <For each={fields()}>
                {(field) => (
                  <div class="demo-row" data-testid={`list-row-${field.index}`}>
                    <span>{field.index + 1}</span>
                    <Form.Item
                      name={`${field.name}.name`}
                      label="姓名"
                      rules={[{ required: true, message: '请输入姓名' }]}
                    >
                      <Input placeholder="姓名" data-testid={`list-name-${field.index}`} />
                    </Form.Item>
                    <Form.Item name={`${field.name}.city`} label="城市">
                      <Input placeholder="城市" data-testid={`list-city-${field.index}`} />
                    </Form.Item>
                    <Button
                      htmlType="button"
                      variant="outline"
                      color="neutral"
                      aria-label={`上移第 ${field.index + 1} 行`}
                      data-testid={`list-up-${field.index}`}
                      onClick={() => ops.move(field.index, Math.max(0, field.index - 1))}
                    >
                      上移
                    </Button>
                    <Button
                      htmlType="button"
                      variant="outline"
                      color="neutral"
                      aria-label={`删除第 ${field.index + 1} 行`}
                      data-testid={`list-remove-${field.index}`}
                      onClick={() => {
                        ops.remove(field.index);
                        setCount((n: number) => n - 1);
                      }}
                    >
                      删除
                    </Button>
                  </div>
                )}
              </For>
              <div class="demo-row">
                <Button
                  htmlType="button"
                  variant="outline"
                  color="neutral"
                  data-testid="list-add"
                  onClick={() => {
                    ops.add({ name: '', city: '' });
                    setCount((n: number) => n + 1);
                  }}
                >
                  添加行
                </Button>
              </div>
            </>
          )}
        </Form.List>
        <div class="demo-row">
          <Button htmlType="submit" data-testid="list-submit">
            提交
          </Button>
        </div>
      </Form>
      <span>
        当前行数：<output data-testid="list-count">{count()}</output>
      </span>
      <span>
        提交结果：<output data-testid="list-result">{result()}</output>
      </span>
    </DemoSection>
  );
}
```

## 相关页面

- [Form 表单 API](../exports/form.md)
- [设计 Token](../design/tokens.md)
