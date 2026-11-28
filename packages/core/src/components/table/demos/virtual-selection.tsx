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
