import { Transfer } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '基础用法',
  description: '勾选待选项后按「移到右侧」；已选项可再移回左侧，输出按键顺序不影响结果顺序。',
};

const DATA = [
  { key: 'a', title: '甲' },
  { key: 'b', title: '乙' },
  { key: 'c', title: '丙' },
  { key: 'd', title: '丁' },
];

export default function TransferBasicDemo() {
  const [value, setValue] = createSignal<readonly string[]>(['c']);
  return (
    <DemoSection title="基础穿梭">
      <Transfer data={DATA} value={value()} onChange={(next) => setValue(next)} />
      <p data-testid="transfer-value">已选：{value().join(' / ') || '（空）'}</p>
    </DemoSection>
  );
}
