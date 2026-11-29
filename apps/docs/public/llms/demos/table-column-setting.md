# Table 表格 · 列设置（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/table/demos/column-setting.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

显隐与顺序由回调出参，调用方可保存并在下次挂载时回显。

## 完整源码

```tsx
import { createSignal } from 'solid-js';
import { Table } from 'solid-craft';
import type { TableColumn } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

interface Row {
  id: string;
  name: string;
  department: string;
  years: number;
}

const columns: TableColumn<Row>[] = [
  { title: '工号', dataIndex: 'id', width: 100 },
  { title: '姓名', dataIndex: 'name', width: 120 },
  { title: '部门', dataIndex: 'department', align: 'center', width: 120 },
  { title: '年限', dataIndex: 'years', align: 'right', width: 100 },
];

const rows: Row[] = [
  { id: 'A01', name: '张伟', department: '研发', years: 6 },
  { id: 'A02', name: '李娜', department: '设计', years: 4 },
  { id: 'A03', name: '王强', department: '测试', years: 3 },
];

export const demo = {
  title: '列设置',
  description: '显隐与顺序由回调出参，调用方可保存并在下次挂载时回显。',
};

export default function ColumnSettingDemo() {
  // 受控状态放在调用方：回调即保存点，这里用信号模拟，换成存储读写即可。
  const [visible, setVisible] = createSignal<readonly string[]>([
    'id',
    'name',
    'department',
    'years',
  ]);
  const [order, setOrder] = createSignal<readonly string[]>(['id', 'name', 'department', 'years']);

  return (
    <DemoSection title="列设置">
      <Table
        columns={columns}
        data={rows}
        rowKey="id"
        aria-label="列设置"
        columnSetting={{
          visibleColumnKeys: visible(),
          columnOrder: order(),
          onVisibleColumnKeysChange: setVisible,
          onColumnOrderChange: setOrder,
        }}
      />
      <span>
        可见列：<output>{visible().join(' / ')}</output>
      </span>
      <span>
        顺序：<output>{order().join(' / ')}</output>
      </span>
    </DemoSection>
  );
}
```

## 相关页面

- [Table 表格 API](../exports/table.md)
- [设计 Token](../design/tokens.md)
