import { AutoComplete } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '基础用法',
  description: '键入即筛本地候选项；↑ / ↓ 选择、Enter 确认、Esc 收起，未选中也保留已输入文本。',
};

const CITIES = [
  { value: 'sjz', label: '石家庄' },
  { value: 'hd', label: '邯郸' },
  { value: 'ts', label: '唐山' },
  { value: 'bd', label: '保定' },
  { value: 'cd', label: '承德' },
];

export default function AutoCompleteBasicDemo() {
  const [text, setText] = createSignal('');
  return (
    <DemoSection title="基础用法">
      <AutoComplete
        options={CITIES}
        value={text()}
        onChange={setText}
        placeholder="搜索城市"
        aria-label="搜索城市"
      />
      <p data-testid="auto-complete-value">当前文本：{text() || '（空）'}</p>
    </DemoSection>
  );
}
