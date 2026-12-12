import { Collapse } from 'solid-craft';
import { createSignal } from 'solid-js';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '受控展开',
  description: '传入 value 即受控：组件只发 onChange、不自己改状态，DOM 跟随调用方回灌的新值。',
};

const ITEMS = [
  { key: 'one', title: '第一段', content: '受控模式下展开哪几段完全由调用方决定。' },
  { key: 'two', title: '第二段', content: '组件内部不会偷偷记住上一次的展开集合。' },
];

export default function CollapseControlledDemo() {
  const [value, setValue] = createSignal<string[]>(['one']);

  return (
    <DemoSection title={`当前展开：${value().join(' / ') || '无'}`}>
      <Collapse
        items={ITEMS}
        value={value()}
        onChange={(keys) => setValue(keys)}
        bordered={false}
      />
    </DemoSection>
  );
}
