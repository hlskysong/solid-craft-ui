import { Notification } from 'solid-craft';
import { createSignal } from 'solid-js';
import { DemoSection } from '../../demos/shared';

export const demo = {
  title: '持续时间',
  description: '传正数到期自动关闭，零表示常驻；卸载时定时器会被清理。',
};

export default function DurationDemo() {
  const [shown, setShown] = createSignal(true);
  return (
    <DemoSection title="自动关闭">
      <button type="button" data-testid="notification-reset" onClick={() => setShown(true)}>
        重新显示
      </button>
      {shown() && (
        <Notification
          content="五秒后关闭"
          kind="success"
          duration={5000}
          onClose={() => setShown(false)}
        />
      )}
    </DemoSection>
  );
}
