import { Notification } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '四种语义',
  description: '信息、成功、警告与错误各有独立图形，语义不只靠颜色表达。',
};

export default function BasicDemo() {
  return (
    <DemoSection title="通知语义">
      <Notification content="系统提示" description="这里是一条说明" />
      <Notification content="保存成功" kind="success" />
      <Notification content="余额不足" kind="warning" />
      <Notification content="提交失败" kind="error" />
    </DemoSection>
  );
}
