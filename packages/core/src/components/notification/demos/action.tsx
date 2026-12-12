import { Notification } from 'solid-craft';
import { Button } from 'solid-craft';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '操作区',
  description: '通知可带操作按钮，关闭按钮的无障碍文案可以替换。',
};

export default function ActionDemo() {
  return (
    <DemoSection title="带操作的通知">
      <Notification
        content="有新的待办"
        description="点击查看分配详情"
        kind="info"
        action={<Button size="small">立即查看</Button>}
        closeLabel="关闭这条通知"
      />
    </DemoSection>
  );
}
