# Table 表格 · 虚拟滚动与选择（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/table/demos/virtual-selection.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

滚动后选中状态仍跟随数据行。

## 完整源码

```tsx
import { Table } from 'solid-craft';
import type { TableColumn, VirtualScrollConfig } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

interface Row {
  id: string;
  name: string;
  years: number;
}

const columns: TableColumn<Row>[] = [
  { title: '工号', dataIndex: 'id', width: 110 },
  { title: '姓名', dataIndex: 'name', width: 120 },
  { title: '年限', dataIndex: 'years', align: 'right', width: 100 },
];

const rows: Row[] = Array.from({ length: 5000 }, (_, index) => ({
  id: `B${String(index + 1).padStart(4, '0')}`,
  name: ['张伟', '李娜', '王强', '赵敏'][index % 4] ?? '张伟',
  years: (index % 12) + 1,
}));

const virtual: VirtualScrollConfig = { rowHeight: 40, height: 280 };

export const demo = {
  title: '虚拟滚动与选择',
  description: '滚动后选中状态仍跟随数据行。',
};

export default function VirtualSelectionDemo() {
  return (
    <DemoSection title="虚拟滚动与选择">
      <Table
        columns={columns}
        data={rows}
        rowKey="id"
        virtual={virtual}
        rowSelection={{ defaultSelectedRowKeys: ['B0001', 'B0003'] }}
        aria-label="虚拟滚动选择表格"
      />
    </DemoSection>
  );
}
```

## 相关页面

- [Table 表格 API](../exports/table.md)
- [设计 Token](../design/tokens.md)
