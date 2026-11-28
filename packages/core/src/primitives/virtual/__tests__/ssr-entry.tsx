/**
 * T5-01 SSR 入口：验「虚拟滚动配置下服务端仍输出全量静态行」。
 *
 * R4 合规口径（§30.13）要求虚拟滚动是 client-only 增强层：服务端与客户端
 * 首帧都必须渲染完整表格，`onMount` 之后才切成可见窗口。这里用一张开启
 * `virtual` 的表与一张普通表并列，钉住首帧行数与属性集一致，且服务端不输出
 * 窗口化的占位行 / aria-rowcount。
 *
 * 不进 `dist`、不进 npm 包：`collect-sources` 与 `tsconfig.build.json` 排除 `__tests__`。
 */
import { renderToString } from 'solid-js/web';

import { Table } from '../../../components/table/Table';
import type { TableColumn } from '../../../components/table/types';

interface Row {
  id: string;
  name: string;
}

const columns: TableColumn<Row>[] = [
  { title: '工号', dataIndex: 'id' },
  { title: '姓名', dataIndex: 'name' },
];

const rows: Row[] = [
  { id: 'A01', name: '张伟' },
  { id: 'A02', name: '李娜' },
  { id: 'A03', name: '王强' },
  { id: 'A04', name: '赵敏' },
];

export async function render(): Promise<string> {
  return renderToString(() => (
    <div lang="zh-CN">
      <Table
        columns={columns}
        data={rows}
        rowKey="id"
        virtual={{ rowHeight: 40, height: 160 }}
        aria-label="虚拟滚动表格"
      />
      <Table columns={columns} data={rows} rowKey="id" aria-label="普通表格" />
    </div>
  ));
}
