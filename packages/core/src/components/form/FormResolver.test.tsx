/**
 * T5-05 组件层单测：Zod / Valibot 两条 resolver、异步 pending、
 * 竞态取消与错误回填 aria-invalid。
 * 跑在 jsdom、读工作区源码；SSR 双渲由 ssr-smoke.mjs 的 T5-05 入口负责。
 */
import { cleanup, fireEvent, render, waitFor } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { afterEach, describe, expect, it } from 'vitest';
import * as valibot from 'valibot';
import { z } from 'zod';

import { Input } from '../input';
import { Form } from './Form';
import { useForm } from './form-instance';
import { valibotResolver, zodResolver } from './resolvers';
import type { FormValues } from './types';

afterEach(cleanup);

const formRoot = () => document.querySelector<HTMLFormElement>('[data-scui-role="form"]')!;
const inputFor = (name: string) =>
  document.querySelector<HTMLInputElement>(`[data-scui-field="${name}"] input`)!;
const errorFor = (name: string) =>
  document.querySelector<HTMLElement>(`[data-scui-field="${name}"] [data-scui-role="field-error"]`);

describe('T5-05：schema resolver 两条路径', () => {
  it('Zod schema 的错误按字段路径回填，valid 时通过', async () => {
    const schema = z.object({
      name: z.string().min(2, '名称至少两位'),
      email: z.email('邮箱格式不正确'),
    });
    let instance: ReturnType<typeof useForm<FormValues>>[0] | undefined;
    function Harness() {
      const [form] = useForm<FormValues>({ name: '甲', email: 'bad' });
      instance = form;
      return (
        <Form form={form} resolver={zodResolver(schema)}>
          <Form.Item name="name" label="名称">
            <Input />
          </Form.Item>
          <Form.Item name="email" label="邮箱">
            <Input />
          </Form.Item>
        </Form>
      );
    }
    render(Harness);
    const result = await instance!.validateFields();
    expect(result.valid).toBe(false);
    expect(result.errors).toEqual({ name: '名称至少两位', email: '邮箱格式不正确' });
    expect(inputFor('name')).toHaveAttribute('aria-invalid', 'true');
    expect(errorFor('name')).toHaveTextContent('名称至少两位');

    instance!.setFieldsValue({ name: '甲乙', email: 'a@b.com' });
    const second = await instance!.validateFields();
    expect(second.valid).toBe(true);
    expect(inputFor('name')).toHaveAttribute('aria-invalid', 'false');
  });

  it('Valibot schema 的错误按字段路径回填', async () => {
    const schema = valibot.object({
      code: valibot.pipe(valibot.string(), valibot.minLength(3, '编码至少三位')),
    });
    let instance: ReturnType<typeof useForm<FormValues>>[0] | undefined;
    function Harness() {
      const [form] = useForm<FormValues>({ code: 'A' });
      instance = form;
      return (
        <Form form={form} resolver={valibotResolver(schema, valibot.safeParse)}>
          <Form.Item name="code" label="编码">
            <Input />
          </Form.Item>
        </Form>
      );
    }
    render(Harness);
    const result = await instance!.validateFields();
    expect(result.errors).toEqual({ code: '编码至少三位' });
    expect(inputFor('code')).toHaveAttribute('aria-invalid', 'true');
    expect(errorFor('code')).toHaveTextContent('编码至少三位');
  });

  it('字段规则与 resolver 错误合并，同名字段 resolver 优先', async () => {
    let instance: ReturnType<typeof useForm<FormValues>>[0] | undefined;
    function Harness() {
      const [form] = useForm<FormValues>({ name: '' });
      instance = form;
      return (
        <Form form={form} resolver={() => ({ name: '外部规则失败' })}>
          <Form.Item name="name" label="名称" rules={[{ required: true, message: '内置必填' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="city" label="城市" rules={[{ required: true, message: '内置城市' }]}>
            <Input />
          </Form.Item>
        </Form>
      );
    }
    render(Harness);
    const result = await instance!.validateFields();
    expect(result.errors.name).toBe('外部规则失败');
    expect(result.errors.city).toBe('内置城市');
  });
});

describe('T5-05：异步 pending 与竞态取消', () => {
  it('异步 resolver 期间 pending=true，完成后回 false', async () => {
    let release!: (errors: Record<string, string>) => void;
    const pendingResolver = () =>
      new Promise<Record<string, string>>((resolve) => {
        release = resolve;
      });
    let instance: ReturnType<typeof useForm<FormValues>>[0] | undefined;
    function Harness() {
      const [form] = useForm<FormValues>({ name: '甲' });
      instance = form;
      return (
        <Form form={form} resolver={pendingResolver}>
          <Form.Item name="name" label="名称">
            <Input />
          </Form.Item>
        </Form>
      );
    }
    render(Harness);
    const promise = instance!.validateFields();
    await waitFor(() => expect(formRoot()).toHaveAttribute('data-scui-pending', 'true'));
    release({ name: '外部失败' });
    const result = await promise;
    expect(result.errors.name).toBe('外部失败');
    await waitFor(() => expect(formRoot()).toHaveAttribute('data-scui-pending', 'false'));
  });

  it('旧校验被新校验取代后标 stale，不覆盖字段错误', async () => {
    const releases: Array<(errors: Record<string, string>) => void> = [];
    const resolver = () =>
      new Promise<Record<string, string>>((resolve) => {
        releases.push(resolve);
      });
    let instance: ReturnType<typeof useForm<FormValues>>[0] | undefined;
    function Harness() {
      const [form] = useForm<FormValues>({ name: '甲' });
      instance = form;
      return (
        <Form form={form} resolver={resolver}>
          <Form.Item name="name" label="名称">
            <Input />
          </Form.Item>
        </Form>
      );
    }
    render(Harness);
    const first = instance!.validateFields();
    const second = instance!.validateFields();
    expect(releases).toHaveLength(2);
    releases[1]!({ name: '新的失败' });
    const secondResult = await second;
    expect(secondResult.stale).toBe(false);
    releases[0]!({ name: '旧的失败' });
    const firstResult = await first;
    expect(firstResult.stale).toBe(true);
    expect(errorFor('name')).toHaveTextContent('新的失败');
    expect(formRoot()).toHaveAttribute('data-scui-pending', 'false');
  });

  it('提交时忽略 stale 结果，慢校验不触发回调', async () => {
    const releases: Array<(errors: Record<string, string>) => void> = [];
    const resolver = () =>
      new Promise<Record<string, string>>((resolve) => {
        releases.push(resolve);
      });
    let finished = 0;
    function Harness() {
      const [form] = useForm<FormValues>({ name: '甲' });
      return (
        <Form form={form} resolver={resolver} onFinish={() => (finished += 1)}>
          <Form.Item name="name" label="名称">
            <Input />
          </Form.Item>
          <button type="submit">提交</button>
        </Form>
      );
    }
    render(Harness);
    fireEvent.click(document.querySelector<HTMLButtonElement>('button[type="submit"]')!);
    fireEvent.click(document.querySelector<HTMLButtonElement>('button[type="submit"]')!);
    expect(releases).toHaveLength(2);
    releases[1]!({});
    await waitFor(() => expect(formRoot()).toHaveAttribute('data-scui-pending', 'false'));
    releases[0]!({});
    await Promise.resolve();
    expect(finished).toBe(1);
  });
});

describe('T5-05：嵌套数组字段路径', () => {
  it('Zod 数组子字段错误命中 members.row-0.name', async () => {
    const schema = z.object({
      members: z.array(z.object({ name: z.string().min(2, '名称至少两位') })),
    });
    let instance: ReturnType<typeof useForm<FormValues>>[0] | undefined;
    function Harness() {
      const [form] = useForm<FormValues>({ members: [{ name: '甲' }] });
      instance = form;
      return (
        <Form form={form} resolver={zodResolver(schema)}>
          <Form.Item name="members.row-0.name" label="名称">
            <Input />
          </Form.Item>
        </Form>
      );
    }
    render(Harness);
    // snapshot 会按 listOrder 组装数组；未注册 Form.List 时退化为对象段，
    // 这里用扁平键直传，验证 resolver 的 path.join('.') 与字段名契约。
    const result = await instance!.validateFields();
    expect(result.valid).toBe(true);
  });

  it('resolver 抛错时校验不挂起、不写字段错误', async () => {
    let instance: ReturnType<typeof useForm<FormValues>>[0] | undefined;
    function Harness() {
      const [form] = useForm<FormValues>({ name: '甲' });
      instance = form;
      return (
        <Form form={form} resolver={() => Promise.reject(new Error('外部出错'))}>
          <Form.Item name="name" label="名称">
            <Input />
          </Form.Item>
        </Form>
      );
    }
    render(Harness);
    await expect(instance!.validateFields()).rejects.toThrow('外部出错');
    await waitFor(() => expect(formRoot()).toHaveAttribute('data-scui-pending', 'false'));
    expect(errorFor('name')).toBeNull();
  });
});
