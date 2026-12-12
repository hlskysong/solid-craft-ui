import { Badge } from 'solid-craft';

import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '包裹与独立两种用法',
  description:
    '有 children 时徽标浮在内容右上角，没有 children 时是独立徽标；计数节点的无障碍文案是「未读 计数」，圆点形态是「有新内容」。',
};

export default function BadgeBasicDemo() {
  return (
    <>
      <DemoSection title="包裹内容">
        <Badge count={5}>
          <span>消息</span>
        </Badge>
        <Badge count={12} color="primary">
          <span>待办</span>
        </Badge>
        <Badge dot color="success">
          <span>在线</span>
        </Badge>
      </DemoSection>
      <DemoSection title="独立徽标">
        <Badge count={8} />
        <Badge count={99} color="warning" />
        <Badge dot color="danger" />
      </DemoSection>
    </>
  );
}
