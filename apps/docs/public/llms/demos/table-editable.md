# Table 表格 · 可编辑单元格（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/table/demos/editable.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

点击编辑触发受控链路，保存前走 Form 校验，取消保留原值。

## 完整源码

```tsx
import { createSignal } from 'solid-js';
import { Form, Input, Table, useForm } from 'solid-craft';
import type { TableCellAddress, TableCellSave, TableColumn } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

interface Row {
  id: string;
  name: string;
  department: string;
  years: number;
}

const initialRows: Row[] = [
  { id: 'A01', name: '张伟', department: '研发', years: 6 },
  { id: 'A02', name: '李娜', department: '设计', years: 4 },
  { id: 'A03', name: '王强', department: '测试', years: 3 },
];

const columns: TableColumn<Row>[] = [
  { title: '工号', dataIndex: 'id', width: 100 },
  { title: '姓名', dataIndex: 'name', width: 140, editable: true },
  { title: '部门', dataIndex: 'department', align: 'center', width: 120 },
  { title: '年限', dataIndex: 'years', align: 'right', width: 100 },
];

export const demo = {
  title: '可编辑单元格',
  description: '点击编辑触发受控链路，保存前走 Form 校验，取消保留原值。',
};

export default function EditableDemo() {
  const [rows, setRows] = createSignal<Row[]>(initialRows);
  const [message, setMessage] = createSignal('');
  const [editing, setEditing] = createSignal<TableCellAddress | undefined>();
  const [form] = useForm({ value: '' });

  // 进入编辑时把单元格原值同步进 Form 字段（Form.Item 内的控件只读字段值），
  // 退出时清空；受控 editingCell 让整条链路的开关放在调用方手里。
  const handleEditingChange = (cell: TableCellAddress | undefined) => {
    setEditing(cell);
    if (cell === undefined) return;
    const row = rows().find((item) => item.id === cell.rowKey);
    const initial = row?.[cell.columnKey as keyof Row];
    form.setFieldsValue({
      value: typeof initial === 'string' || typeof initial === 'number' ? String(initial) : '',
    });
    setMessage('');
  };

  // 保存出口：先用 Form 校验草稿值，通过才回写 data；校验失败则不回写（编辑态保持）。
  const handleSave = async (change: TableCellSave<Row>) => {
    const result = await form.validateFields(['value']);
    if (!result.valid) {
      setMessage('校验未通过');
      return false;
    }
    const draft = form.getFieldValue('value');
    const next = typeof draft === 'string' || typeof draft === 'number' ? String(draft) : '';
    setRows((current) =>
      current.map((row) => (row.id === change.rowKey ? { ...row, [change.columnKey]: next } : row)),
    );
    setMessage('已保存');
  };

  return (
    <DemoSection title="可编辑单元格">
      <Table
        columns={columns}
        data={rows()}
        rowKey="id"
        aria-label="可编辑单元格"
        editable={{
          editingCell: editing(),
          onEditingCellChange: handleEditingChange,
          renderEdit: (context) => (
            <Form form={form} layout="inline">
              <Form.Item
                name="value"
                label={context.column.title}
                rules={[{ required: true, message: '请输入内容' }]}
              >
                <Input onChange={(value) => context.setValue(value)} />
              </Form.Item>
            </Form>
          ),
          onSave: handleSave,
          onCancel: () => setMessage('已取消'),
        }}
      />
      <span>
        结果：<output>{message()}</output>
      </span>
    </DemoSection>
  );
}
```

## 相关页面

- [Table 表格 API](../exports/table.md)
- [设计 Token](../design/tokens.md)
