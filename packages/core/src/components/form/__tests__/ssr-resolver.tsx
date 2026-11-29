/**
 * T5-05 SSR 入口：schema resolver 的静态骨架。
 *
 * 服务端不执行校验（只在提交 / validateFields 时跑），因此首帧零错误节点、
 * data-scui-pending 恒 false；两条 resolver 只在客户端接线，SSR 只输出字段壳，
 * 避免 hydration 后多出/少掉节点。不进 dist / npm 包。
 */
import type { JSX } from 'solid-js';
import { renderToString } from 'solid-js/web';

import { Input } from '../../input';
import { Form } from '../Form';
import { useForm } from '../form-instance';
import type { FormValues } from '../types';

function ResolverForm(props: { label: string; name: string }): JSX.Element {
  const [form] = useForm<FormValues>({ [props.name]: '' });
  return (
    <Form form={form} aria-label={props.label}>
      <Form.Item name={props.name} label="名称">
        <Input />
      </Form.Item>
      <span data-scui-role="resolver-skeleton" data-scui-schema={props.label} />
    </Form>
  );
}

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN">
      <ResolverForm label="名称校验" name="name" />
      <ResolverForm label="编码校验" name="code" />
    </div>
  ));
}
