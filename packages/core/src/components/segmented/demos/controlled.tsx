import { Segmented } from 'solid-craft';
import { createSignal } from 'solid-js';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '受控与禁用项',
  description:
    '传入 value 即受控；单项 disabled 后不可选、也不进键盘 roving，整组 disabled 时 aria-disabled 落在 radiogroup 上。',
};

const OPTIONS = [
  { value: 'draft', label: '草稿' },
  { value: 'review', label: '评审中', disabled: true },
  { value: 'done', label: '已归档' },
];

export default function SegmentedControlledDemo() {
  const [value, setValue] = createSignal('draft');

  return (
    <>
      <DemoSection title={`当前：${value()}`}>
        <Segmented
          options={OPTIONS}
          value={value()}
          onChange={(next) => setValue(next)}
          aria-label="单据状态"
        />
      </DemoSection>
      <DemoSection title="整组禁用">
        <Segmented options={OPTIONS} defaultValue="draft" disabled aria-label="单据状态（禁用）" />
      </DemoSection>
    </>
  );
}
