import { Transfer } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '禁用项与整组禁用',
  description: '单条禁用项勾不上、也进不了全选；整组禁用让 fieldset 原生失效，按钮一并不可点。',
};

const DATA = [
  { key: 'yq', title: '一期', description: '已完成' },
  { key: 'eq', title: '二期', description: '已锁定', disabled: true },
  { key: 'sq', title: '三期', description: '可调整' },
  { key: 'sk', title: '四期', description: '可调整' },
];

export default function TransferDisabledDemo() {
  const [value, setValue] = createSignal<readonly string[]>(['sq']);
  return (
    <>
      <DemoSection title="禁用项">
        <Transfer
          data={DATA}
          size="small"
          titles={['可调整', '已归档']}
          value={value()}
          onChange={(next) => setValue(next)}
        />
      </DemoSection>

      <DemoSection title="整组禁用">
        <Transfer data={DATA} disabled defaultValue={['yq']} titles={['只读', '只读']} />
      </DemoSection>
    </>
  );
}
