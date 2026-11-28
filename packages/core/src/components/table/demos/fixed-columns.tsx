import { Table } from 'solid-craft';
import type { TableColumn } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

interface Row {
  id: string;
  name: string;
  department: string;
  years: number;
  note: string;
}

const columns: TableColumn<Row>[] = [
  { title: '工号', dataIndex: 'id', width: 100, fixed: 'left' },
  { title: '姓名', dataIndex: 'name', width: 100 },
  { title: '部门', dataIndex: 'department', align: 'center', width: 120 },
  { title: '年限', dataIndex: 'years', align: 'right', width: 90 },
  { title: '备注', dataIndex: 'note', width: 320 },
  { title: '状态', dataIndex: 'department', align: 'center', width: 100, fixed: 'right' },
];

const rows: Row[] = Array.from({ length: 12 }, (_, index) => ({
  id: `A${String(index + 1).padStart(2, '0')}`,
  name: ['张伟', '李娜', '王强', '赵敏'][index % 4] ?? '张伟',
  department: ['研发', '设计', '测试', '运维'][index % 4] ?? '研发',
  years: (index % 12) + 1,
  note: '横向滚动时首列与末列保持可见，中间列随滚动移动。',
}));

export const demo = {
  title: '固定列',
  description: '横向滚动时首列与末列保持可见，中间列随滚动移动。',
};

export default function FixedColumnsDemo() {
  return (
    <DemoSection title="固定列">
      <Table
        columns={columns}
        data={rows}
        rowKey="id"
        style="max-width:520px"
        aria-label="固定列"
      />
    </DemoSection>
  );
}
