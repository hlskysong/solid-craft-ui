/**
 * T5-04 组件层单测：Form.List 增删重排 / 快照组装、dependencies 联动、
 * shouldUpdate 条件渲染、preserve 语义与错误路径。
 * 跑在 jsdom、读工作区源码；SSR 双渲由 ssr-smoke.mjs 的 T5-04 入口负责。
 */
import { cleanup, fireEvent, render, waitFor } from '@solidjs/testing-library';
import { For, Show, createSignal } from 'solid-js';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Input } from '../input';
import { Form } from './Form';
import { useForm } from './form-instance';
import type { FormInstance, FormValues } from './types';

afterEach(cleanup);

function field(name: string): HTMLElement {
  const node = document.querySelector(`[data-scui-field="${name}"]`);
  if (!(node instanceof HTMLElement)) throw new Error(`未找到字段 ${name}`);
  return node;
}
const formRoot = () => document.querySelector<HTMLFormElement>('[data-scui-role="form"]')!;
const errorFor = (name: string) =>
  field(name).querySelector<HTMLElement>('[data-scui-role="field-error"]');
const inputFor = (name: string) => field(name).querySelector<HTMLInputElement>('input')!;

describe('T5-04：Form.List 数组字段', () => {
  it('增删与重排只改 key 顺序，字段值不串行，提交快照组装成数组', async () => {
    let instance: FormInstance | undefined;
    function Harness() {
      const [form] = useForm<FormValues>({ members: [{ name: '甲' }, { name: '乙' }] });
      instance = form;
      return (
        <Form form={form}>
          <Form.List name="members">
            {(fields, ops) => (
              <>
                <For each={fields()}>
                  {(item) => (
                    <div data-testid={`row-${item.index}`}>
                      <Form.Item name={`${item.name}.name`} label="姓名">
                        <Input />
                      </Form.Item>
                      <button
                        type="button"
                        data-testid={`move-${item.index}`}
                        onClick={() => ops.move(item.index, 0)}
                      >
                        上移
                      </button>
                      <button
                        type="button"
                        data-testid={`remove-${item.index}`}
                        onClick={() => ops.remove(item.index)}
                      >
                        删除
                      </button>
                    </div>
                  )}
                </For>
                <button type="button" data-testid="add" onClick={() => ops.add({ name: '丙' })}>
                  添加
                </button>
              </>
            )}
          </Form.List>
        </Form>
      );
    }
    render(Harness);
    expect(instance?.getFieldsValue()).toEqual({ members: [{ name: '甲' }, { name: '乙' }] });

    fireEvent.click(document.querySelector<HTMLButtonElement>('[data-testid="move-1"]')!);
    expect(instance?.getFieldsValue()).toEqual({ members: [{ name: '乙' }, { name: '甲' }] });
    const rows = document.querySelectorAll('[data-testid^="row-"]');
    expect(rows[0]?.querySelector('input')).toHaveValue('乙');

    fireEvent.click(document.querySelector<HTMLButtonElement>('[data-testid="add"]')!);
    expect(instance?.getFieldsValue()).toEqual({
      members: [{ name: '乙' }, { name: '甲' }, { name: '丙' }],
    });

    fireEvent.click(document.querySelector<HTMLButtonElement>('[data-testid="remove-0"]')!);
    await waitFor(() =>
      expect(instance?.getFieldsValue()).toEqual({ members: [{ name: '甲' }, { name: '丙' }] }),
    );
    expect(document.querySelectorAll('[data-scui-field="members.row-1.name"]')).toHaveLength(0);
  });

  it('Form.List 子字段规则按各自字段名报错，不串到其它行', async () => {
    let instance: FormInstance | undefined;
    function Harness() {
      const [form] = useForm<FormValues>({ members: [{ name: '' }, { name: '乙' }] });
      instance = form;
      return (
        <Form form={form}>
          <Form.List name="members">
            {(fields) => (
              <For each={fields()}>
                {(item) => (
                  <Form.Item
                    name={`${item.name}.name`}
                    label="姓名"
                    rules={[{ required: true, message: '请输入姓名' }]}
                  >
                    <Input />
                  </Form.Item>
                )}
              </For>
            )}
          </Form.List>
        </Form>
      );
    }
    render(Harness);
    const result = await instance?.validateFields();
    expect(result?.errors).toEqual({ 'members.row-0.name': '请输入姓名' });
    expect(errorFor('members.row-0.name')).toHaveTextContent('请输入姓名');
    expect(errorFor('members.row-1.name')).toBeNull();
  });
});

describe('T5-04：dependencies / shouldUpdate / preserve', () => {
  it('dependencies 在依赖字段写值时清空本字段错误', async () => {
    let instance: FormInstance | undefined;
    function Harness() {
      const [form] = useForm<FormValues>({ role: 'staff', code: '' });
      instance = form;
      return (
        <Form form={form}>
          <Form.Item name="role" label="角色">
            <Input />
          </Form.Item>
          <Form.Item
            name="code"
            label="编码"
            dependencies={['role']}
            rules={[{ required: true, message: '请输入编码' }]}
          >
            <Input />
          </Form.Item>
        </Form>
      );
    }
    render(Harness);

    expect((await instance?.validateFields())?.errors).toEqual({ code: '请输入编码' });
    expect(errorFor('code')).not.toBeNull();

    instance?.setFieldValue('role', 'admin');
    await waitFor(() => expect(errorFor('code')).toBeNull());
  });

  it('shouldUpdate 按前后快照决定是否渲染子树，并可拿到当前值', async () => {
    let instance: FormInstance | undefined;
    function Harness() {
      const [form] = useForm<FormValues>({ kind: 'a', extra: '' });
      instance = form;
      return (
        <Form form={form}>
          <Form.Item name="kind" label="类别">
            <Input />
          </Form.Item>
          <Form.Item shouldUpdate={(prev, cur) => prev.kind !== cur.kind} data-testid="watch-node">
            {(values) => (
              <Show when={values.kind === 'b'}>
                <span data-testid="extra-node">{String(values.extra)}</span>
              </Show>
            )}
          </Form.Item>
        </Form>
      );
    }
    render(Harness);
    expect(document.querySelector('[data-testid="extra-node"]')).toBeNull();

    instance?.setFieldValue('kind', 'b');
    await waitFor(() =>
      expect(
        document
          .querySelector('[data-scui-role="should-update"]')
          ?.getAttribute('data-scui-visible'),
      ).toBe('true'),
    );
    expect(document.querySelector('[data-testid="extra-node"]')).toBeInTheDocument();
  });

  it('preserve=false 卸载即清字段；preserve=true 保留值并可 reset', async () => {
    let instance: FormInstance | undefined;
    function Harness() {
      const [form] = useForm<FormValues>({ kept: '', dropped: '' });
      const [visible, setVisible] = createSignal(true);
      instance = form;
      return (
        <>
          <button type="button" data-testid="toggle" onClick={() => setVisible((v) => !v)}>
            切换
          </button>
          <Form form={form}>
            <Form.Item name="kept" label="保留">
              <Input />
            </Form.Item>
            <Show when={visible()}>
              <Form.Item name="dropped" label="不保留" preserve={false}>
                <Input />
              </Form.Item>
            </Show>
          </Form>
        </>
      );
    }
    render(Harness);
    instance?.setFieldsValue({ kept: '留', dropped: '走' });
    await waitFor(() => expect(inputFor('dropped')).toHaveValue('走'));

    fireEvent.click(document.querySelector<HTMLButtonElement>('[data-testid="toggle"]')!);
    await waitFor(() => expect(document.querySelector('[data-scui-field="dropped"]')).toBeNull());
    expect(instance?.getFieldValue('dropped')).toBeUndefined();
    expect(instance?.getFieldValue('kept')).toBe('留');

    instance?.resetFields();
    await waitFor(() => expect(instance?.getFieldValue('kept')).toBe(''));
  });

  it('错误路径：提交失败挂 role=alert 与 aria-invalid，补齐后清空', async () => {
    const onFinishFailed = vi.fn();
    const onFinish = vi.fn();
    function Harness() {
      const [form] = useForm<FormValues>({ name: '' });
      return (
        <Form form={form} onFinish={onFinish} onFinishFailed={onFinishFailed}>
          <Form.Item name="name" label="姓名" rules={[{ required: true, message: '请输入姓名' }]}>
            <Input />
          </Form.Item>
          <button type="submit">提交</button>
        </Form>
      );
    }
    render(Harness);
    fireEvent.submit(formRoot());
    await waitFor(() => expect(onFinishFailed).toHaveBeenCalled());
    expect(errorFor('name')).toHaveAttribute('role', 'alert');
    expect(inputFor('name')).toHaveAttribute('aria-invalid', 'true');
    expect(inputFor('name').getAttribute('aria-describedby')).toBe(errorFor('name')?.id);

    fireEvent.input(inputFor('name'), { target: { value: '张三' } });
    fireEvent.submit(formRoot());
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ name: '张三' }));
    expect(errorFor('name')).toBeNull();
  });
});
