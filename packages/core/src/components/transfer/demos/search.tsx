import { Transfer } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '搜索与全选',
  description: '面板内搜索只影响可见项：被搜索藏起来的勾选不参与本次移动；全选复选框带半选态。',
};

const DATA = [
  { key: 'bj', title: '北京', description: '华北' },
  { key: 'sh', title: '上海', description: '华东' },
  { key: 'gz', title: '广州', description: '华南' },
  { key: 'cd', title: '成都', description: '西南' },
  { key: 'xa', title: '西安', description: '西北' },
];

export default function TransferSearchDemo() {
  const [value, setValue] = createSignal<readonly string[]>([]);
  return (
    <DemoSection title="搜索与全选">
      <Transfer
        data={DATA}
        searchable
        titles={['候选城市', '已选城市']}
        value={value()}
        onChange={(next) => setValue(next)}
      />
      <p data-testid="transfer-search-value">已选 {value().length} 项</p>
    </DemoSection>
  );
}
