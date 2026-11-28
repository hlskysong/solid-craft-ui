# Table 表格 · 虚拟滚动（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/table/demos/virtual.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

固定行高一万行，挂载后只渲染可见行。

## 完整源码

```tsx
import { Table } from 'solid-craft';
import type { TableColumn, VirtualScrollConfig } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

interface Row {
  id: string;
  name: string;
  department: string;
  years: number;
}

const names = ['张伟', '李娜', '王强', '赵敏'];
const departments = ['研发', '设计', '测试', '运维'];

const columns: TableColumn<Row>[] = [
  { title: '工号', dataIndex: 'id', width: 110 },
  { title: '姓名', dataIndex: 'name', width: 100 },
  { title: '部门', dataIndex: 'department', align: 'center', width: 100 },
  { title: '年限', dataIndex: 'years', align: 'right', width: 90 },
];

const rows: Row[] = Array.from({ length: 10000 }, (_, index) => ({
  id: `A${String(index + 1).padStart(4, '0')}`,
  name: names[index % names.length] ?? '张伟',
  department: departments[index % departments.length] ?? '研发',
  years: (index % 12) + 1,
}));

const virtual: VirtualScrollConfig = { rowHeight: 40, height: 320 };

export const demo = {
  title: '虚拟滚动',
  description: '固定行高一万行，挂载后只渲染可见行。',
};

export default function VirtualDemo() {
  return (
    <DemoSection title="虚拟滚动">
      <Table
        columns={columns}
        data={rows}
        rowKey="id"
        virtual={virtual}
        aria-label="虚拟滚动表格"
      />
    </DemoSection>
  );
}
```

## 相关页面

- [Table 表格 API](../exports/table.md)
- [设计 Token](../design/tokens.md)
