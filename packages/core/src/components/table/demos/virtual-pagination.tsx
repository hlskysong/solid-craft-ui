import { Table } from 'solid-craft';
import type { TableColumn, VirtualScrollConfig } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

interface Row {
  id: string;
  name: string;
  department: string;
}

const columns: TableColumn<Row>[] = [
  { title: '工号', dataIndex: 'id', width: 110 },
  { title: '姓名', dataIndex: 'name', width: 120 },
  { title: '部门', dataIndex: 'department', align: 'center' },
];

const rows: Row[] = Array.from({ length: 10000 }, (_, index) => ({
  id: `C${String(index + 1).padStart(4, '0')}`,
  name: ['张伟', '李娜', '王强', '赵敏'][index % 4] ?? '张伟',
  department: ['研发', '设计', '测试', '运维'][index % 4] ?? '研发',
}));

const virtual: VirtualScrollConfig = { rowHeight: 36, height: 260 };

export const demo = {
  title: '虚拟滚动与分页',
  description: '每页数据单独计算可见区，页码切换回到首行。',
};

export default function VirtualPaginationDemo() {
  return (
    <DemoSection title="虚拟滚动与分页">
      <Table
        columns={columns}
        data={rows}
        rowKey="id"
        virtual={virtual}
        pagination={{ defaultPageSize: 100, showSizeChanger: false }}
        aria-label="虚拟滚动分页表格"
      />
    </DemoSection>
  );
}
