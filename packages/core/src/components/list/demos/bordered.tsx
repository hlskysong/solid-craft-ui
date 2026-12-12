import { List } from 'solid-craft';

import { DemoSection, SIZES } from '../../demos/shared';

export const demo = {
  title: '尺寸与边框',
  description:
    '尺寸走 data-scui-size 只改内距与字号；bordered 输出存在即真的 data-scui-bordered，切换前后尺寸不抖。',
};

const DATA = ['资产编号 A-1024', '资产编号 A-1025', '资产编号 A-1026'];

export default function ListBorderedDemo() {
  return (
    <>
      {SIZES.map((size) => (
        <DemoSection title={`${size} + 边框`}>
          <List
            dataSource={DATA}
            size={size}
            bordered
            renderItem={(item) => <span>{item}</span>}
            data-testid={`list-size-${size}`}
          />
        </DemoSection>
      ))}
    </>
  );
}
