/**
 * T5-03 SSR 入口：可编辑单元格与列设置的首帧契约。
 *
 * 服务端输出完整的 colgroup / thead / tbody 与编辑触发器；草稿输入框、列设置
 * 浮层都不在首帧输出（编辑与面板初态关闭），保证 hydration 两态属性一致。
 * 不进 dist / npm 包（collect-sources 排除 __tests__）。
 */
import { renderToString } from 'solid-js/web';

import { Table } from '../Table';
import type { TableColumn } from '../types';

interface Row {
  id: string;
  name: string;
  department: string;
}

const columns: TableColumn<Row>[] = [
  { title: '工号', dataIndex: 'id', width: 100 },
  { title: '姓名', dataIndex: 'name', width: 120, editable: true },
  { title: '部门', dataIndex: 'department', width: 120 },
];

const rows: Row[] = [
  { id: 'A01', name: '张伟', department: '研发' },
  { id: 'A02', name: '李娜', department: '设计' },
];

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN">
      <Table
        columns={columns}
        data={rows}
        rowKey="id"
        aria-label="可编辑单元格"
        editable={{
          onSave: () => undefined,
        }}
      />
      <Table
        columns={columns}
        data={rows}
        rowKey="id"
        aria-label="列设置"
        columnSetting={{
          visibleColumnKeys: ['id', 'name'],
          columnOrder: ['name', 'id', 'department'],
        }}
      />
    </div>
  ));
}
