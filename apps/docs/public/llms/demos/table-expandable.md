# Table 表格 · 展开行（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/table/demos/expandable.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

点展开按钮显示附加内容，受控与非受控两种模式。

## 完整源码

```tsx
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

const expandable = {
  defaultExpandedRowKeys: ['A01'],
  expandedRowRender: (row: Row) => (
    <span>
      {row.name} · 附加内容：入职 {row.years} 年
    </span>
  ),
};

export const demo = {
  title: '展开行',
  description: '点展开按钮显示附加内容，受控与非受控两种模式。',
};

export default function ExpandableDemo() {
  return (
    <DemoSection title="展开行">
      <Table
        columns={columns}
        data={rows}
        rowKey="id"
        expandable={expandable}
        aria-label="展开行"
      />
    </DemoSection>
  );
}
```

## 相关页面

- [Table 表格 API](../exports/table.md)
- [设计 Token](../design/tokens.md)
