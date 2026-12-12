import { Avatar } from 'solid-craft';

import { DemoSection, SIZES } from '../../demos/shared';

export const demo = {
  title: '三档尺寸',
  description:
    '尺寸走 data-scui-size（small 24 / medium 32 / large 40），与 Button / Tag 同一条尺寸刻度，混排时基线对齐。',
};

const SRC =
  'data:image/svg+xml,' +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><rect width='80' height='80' fill='#dbe7ff'/><circle cx='40' cy='32' r='14' fill='#7aa2f7'/><rect x='18' y='52' width='44' height='20' rx='10' fill='#7aa2f7'/></svg>",
  );

export default function AvatarBasicDemo() {
  return (
    <DemoSection title="头像图片">
      {SIZES.map((size) => (
        <Avatar src={SRC} alt="部门负责人" size={size} data-testid={`avatar-image-${size}`} />
      ))}
    </DemoSection>
  );
}
