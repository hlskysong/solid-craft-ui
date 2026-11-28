# Table 表格 · 树形数据（源码）

> 由 `pnpm generate:llms` 生成，请勿手工编辑。真源：`packages/core/src/components/table/demos/tree.tsx`（与文档站渲染 / 展示 / 截图基线同源）；改源后需重新生成，否则 `pnpm check:llms` 失败。

## 说明

子行按层级缩进，展开按钮可达。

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
  children?: Row[];
}

const columns: TableColumn<Row>[] = [
  { title: '工号', dataIndex: 'id', width: 100 },
  { title: '姓名', dataIndex: 'name', width: 140 },
  { title: '部门', dataIndex: 'department', align: 'center', width: 120 },
  { title: '年限', dataIndex: 'years', align: 'right', width: 100 },
];

const rows: Row[] = [
  {
    id: 'B01',
    name: '总部',
    department: '研发',
    years: 8,
    children: [
      {
        id: 'B02',
        name: '分部',
        department: '测试',
        years: 3,
        children: [{ id: 'B03', name: '一组', department: '测试', years: 2 }],
      },
      { id: 'B04', name: '二组', department: '设计', years: 4 },
    ],
  },
];

const expandable = { defaultExpandedRowKeys: ['B01', 'B02'] };

export const demo = {
  title: '树形数据',
  description: '子行按层级缩进，展开按钮可达。',
};

export default function TreeDemo() {
  return (
    <DemoSection title="树形数据">
      <Table
        columns={columns}
        data={rows}
        rowKey="id"
        expandable={expandable}
        aria-label="树形数据"
      />
    </DemoSection>
  );
}
```

## 相关页面

- [Table 表格 API](../exports/table.md)
- [设计 Token](../design/tokens.md)
