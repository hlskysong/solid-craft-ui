/**
 * T5-04 SSR 入口：Form.List / dependencies / shouldUpdate 的静态骨架。
 *
 * 首帧由 useForm 初值渲染两行数组字段；shouldUpdate 条件不满足时不输出子树
 * （counts 锁 0），避免 hydration 后多出/少掉节点。dependencies 只在客户端
 * 字段写值时生效，服务端不输出错误节点。不进 dist / npm 包。
 */
import { For, Show, type JSX } from 'solid-js';
import { renderToString } from 'solid-js/web';

import { Input } from '../../input';
import { Form } from '../Form';
import { useForm } from '../form-instance';

function AdvancedForm(props: { kind: string }): JSX.Element {
  const [form] = useForm({
    members: [{ title: '甲' }, { title: '乙' }],
    role: 'staff',
    kind: props.kind,
  });
  return (
    <Form form={form} aria-label="动态表单">
      <Form.List name="members">
        {(fields) => (
          <For each={fields()}>
            {(field) => (
              <Form.Item name={`${field.name}.title`} label="名称">
                <Input />
              </Form.Item>
            )}
          </For>
        )}
      </Form.List>
      <Form.Item name="role" label="角色" dependencies={['kind']}>
        <Input />
      </Form.Item>
      <Form.Item shouldUpdate={(prev, cur) => prev.kind !== cur.kind}>
        {(values) => (
          <Show when={values.kind === 'b'}>
            <span data-testid="advanced-extra">附加</span>
          </Show>
        )}
      </Form.Item>
    </Form>
  );
}

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN">
      <AdvancedForm kind="a" />
      <AdvancedForm kind="b" />
    </div>
  ));
}
