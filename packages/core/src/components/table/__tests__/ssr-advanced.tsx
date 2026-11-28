/**
 * T5-02 SSR 入口：固定列 / 展开行 / 树形数据三项高级能力的首帧契约。
 *
 * 服务端输出完整的 colgroup / thead / tbody 与全部 data-scui-* 锚点；
 * 展开面板与横向滚动态都不在首帧输出（client-only 增强），保证 hydration
 * 两态属性一致。不进 dist / npm 包（collect-sources 排除 __tests__）。
 */
import { renderToString } from 'solid-js/web';

import { Table } from '../Table';
import type { TableColumn } from '../types';

interface Row {
  id: string;
  name: string;
  department: string;
  years: number;
}

interface TreeRow extends Row {
  children?: TreeRow[];
}

const columns: TableColumn<Row>[] = [
  { title: '工号', dataIndex: 'id', width: 96, fixed: 'left' },
  { title: '姓名', dataIndex: 'name', width: 120 },
  { title: '部门', dataIndex: 'department', align: 'center', width: 120 },
  { title: '年限', dataIndex: 'years', align: 'right', width: 96, fixed: 'right' },
];

const rows: Row[] = [
  { id: 'A01', name: '张伟', department: '研发', years: 6 },
  { id: 'A02', name: '李娜', department: '设计', years: 4 },
];

const treeRows: TreeRow[] = [
  {
    id: 'B01',
    name: '总部',
    department: '研发',
    years: 8,
    children: [{ id: 'B02', name: '分部', department: '测试', years: 3 }],
  },
];

const expandable = {
  defaultExpandedRowKeys: ['A01'],
  expandedRowRender: (row: Row) => <span>{row.name}</span>,
};

const treeExpandable = { defaultExpandedRowKeys: ['B01'] };

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN">
      <Table
        columns={columns}
        data={rows}
        rowKey="id"
        aria-label="固定列表格"
        expandable={expandable}
      />
      <Table
        columns={columns}
        data={treeRows}
        rowKey="id"
        aria-label="树形表格"
        expandable={treeExpandable}
      />
    </div>
  ));
}
