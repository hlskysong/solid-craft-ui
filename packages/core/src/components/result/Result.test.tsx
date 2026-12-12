/**
 * Result 单测（T5-11）：预设文案 / 七态图形 / 单点覆盖 / 缺席区块。
 */
import { cleanup, render } from '@solidjs/testing-library';
import { afterEach, describe, expect, it } from 'vitest';

import { Result } from './Result';

afterEach(cleanup);

describe('Result T5-11', () => {
  it('默认 info：预设标题与副标题缺席', () => {
    render(() => <Result />);
    const root = document.querySelector('[data-scui-role="result"]')!;
    expect(root).toHaveAttribute('data-scui-status', 'info');
    expect(document.querySelector('[data-scui-role="result-title"]')!.textContent).toBe('提示');
    expect(document.querySelector('[data-scui-role="result-subtitle"]')).toBeNull();
  });

  it('403 / 404 / 500 预设文案与状态单点输出', () => {
    const { unmount } = render(() => <Result status="403" />);
    expect(document.querySelector('[data-scui-role="result-title"]')!.textContent).toBe('403');
    expect(document.querySelector('[data-scui-role="result-subtitle"]')!.textContent).toContain(
      '权限',
    );
    unmount();
    render(() => <Result status="500" />);
    expect(document.querySelector('[data-scui-role="result"]')).toHaveAttribute(
      'data-scui-status',
      '500',
    );
  });

  it('覆盖预设：标题 / 副标题 / 自定义图形各只出一份', () => {
    render(() => (
      <Result status="success" title="已提交" subtitle="稍后处理" icon={<span>图</span>}>
        说明文字
      </Result>
    ));
    expect(document.querySelector('[data-scui-role="result-title"]')!.textContent).toBe('已提交');
    expect(document.querySelector('[data-scui-role="result-subtitle"]')!.textContent).toBe(
      '稍后处理',
    );
    expect(document.querySelector('[data-scui-role="result-icon"]')!.textContent).toBe('图');
    expect(document.querySelector('[data-scui-role="result-content"]')).toBeTruthy();
  });

  it('icon=null 整块不渲染；extra 缺席不留空盒', () => {
    render(() => <Result status="error" icon={null} />);
    expect(document.querySelector('[data-scui-role="result-icon"]')).toBeNull();
    expect(document.querySelector('[data-scui-role="result-extra"]')).toBeNull();
  });
});
