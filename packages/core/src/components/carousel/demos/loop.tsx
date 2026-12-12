import { Carousel } from 'solid-craft';
import { createSignal } from 'solid-js';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '不循环与受控',
  description:
    'loop 为假时首尾不再绕回，第一页禁用「上一张」、末页禁用「下一张」；传入 current 即受控。',
};

const PAGE = (text: string, background: string) => (
  <div
    style={{
      display: 'flex',
      'align-items': 'center',
      'justify-content': 'center',
      height: '140px',
      background,
      color: '#fff',
    }}
  >
    {text}
  </div>
);

const ITEMS = [
  { key: 'x', content: PAGE('第 1 页', '#1c4fd8') },
  { key: 'y', content: PAGE('第 2 页', '#0a7a52') },
];

export default function CarouselLoopDemo() {
  const [current, setCurrent] = createSignal(0);

  return (
    <>
      <DemoSection title="不循环">
        <div style={{ width: '400px' }}>
          <Carousel items={ITEMS} loop={false} aria-label="不循环示例" />
        </div>
      </DemoSection>
      <DemoSection title={`受控：第 ${current() + 1} 页`}>
        <div style={{ width: '400px' }}>
          <Carousel
            items={ITEMS}
            current={current()}
            onChange={(index) => setCurrent(index)}
            loop={false}
            aria-label="受控示例"
          />
        </div>
      </DemoSection>
    </>
  );
}
