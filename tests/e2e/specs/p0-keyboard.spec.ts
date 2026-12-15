import { expect, test, type Page } from '@playwright/test';
import { DEMO_CASES } from '../demo-list';
import { P0_COMPONENT_TOTAL, P0_KEYBOARD_CASES, type P0KeyboardCase } from '../p0-keyboard';

/**
 * T6-02 机器可跑部分：P0 组件键盘路径逐条实测。
 *
 * 按键都走 Playwright 的真实 keyboard 事件；焦点先用 .focus() 落在目标控件上，
 * 避免 standalone 宿主首帧挂载竞态（docs/08 §30.31 同类问题）。
 * 读屏听读属于人工前置，见 docs/a11y-manual-checklist.md，此处不代替。
 */
async function ready(page: Page): Promise<void> {
  await expect(page.getByTestId('demo-root')).toBeVisible();
}

function first(page: Page, selector: string) {
  return page.locator(selector).first();
}

async function tabTo(page: Page, selector: string): Promise<void> {
  const target = first(page, selector);
  await expect(target).toBeVisible();
  for (let index = 0; index < 12; index += 1) {
    await page.keyboard.press('Tab');
    const reached = await target.evaluate(
      (element) => element === document.activeElement || element.contains(document.activeElement),
    );
    if (reached) return;
  }
  const active = await page.evaluate(() => {
    const element = document.activeElement;
    return element
      ? `${element.tagName.toLowerCase()}[${element.getAttribute('aria-label') ?? ''}]`
      : 'body';
  });
  throw new Error(`Tab 12 次未到达 ${selector}，当前焦点 ${active}`);
}

async function runCase(page: Page, entry: P0KeyboardCase): Promise<void> {
  await page.goto(entry.path);
  await ready(page);

  if (entry.kind === 'static') {
    const focusable = page.locator(
      '[data-testid="demo-root"] a[href], [data-testid="demo-root"] button, [data-testid="demo-root"] input, [data-testid="demo-root"] select, [data-testid="demo-root"] textarea, [data-testid="demo-root"] [tabindex]:not([tabindex="-1"])',
    );
    expect(await focusable.count(), `${entry.component} 是静态组件，不应产生可聚焦节点`).toBe(0);
    return;
  }

  if (entry.kind === 'focus') {
    await tabTo(page, entry.target);
    return;
  }

  const target = first(page, entry.target);
  await expect(target).toBeVisible();
  await target.focus();

  switch (entry.kind) {
    case 'focus-show':
      await expect(first(page, entry.expectVisible)).toBeVisible();
      break;
    case 'toggle':
      await page.keyboard.press(entry.key);
      await expect(target).toHaveAttribute(entry.attr[0], entry.attr[1]);
      break;
    case 'activate':
      await page.keyboard.press(entry.key);
      if (entry.expectVisible) {
        await expect(first(page, entry.expectVisible)).toBeVisible();
      }
      if (entry.expectText) {
        await expect(first(page, entry.expectText[0])).toContainText(entry.expectText[1]);
      }
      break;
    case 'type':
      await page.keyboard.type(entry.text);
      if (entry.key) await page.keyboard.press(entry.key);
      await expect(first(page, entry.expectText[0])).toContainText(entry.expectText[1]);
      break;
    case 'step':
      for (let index = 0; index < entry.times; index += 1) {
        await page.keyboard.press(entry.key);
      }
      await expect(target).toHaveValue(entry.expectValue);
      break;
    case 'open':
      await page.keyboard.press(entry.key);
      await expect(first(page, entry.popup)).toBeVisible();
      await page.keyboard.press(entry.closeKey);
      await expect(first(page, entry.popup)).toBeHidden();
      break;
    case 'url':
      await page.keyboard.press(entry.key);
      await expect(page).toHaveURL(new RegExp(entry.expectUrl));
      break;
  }
}

test.describe('T6-02 P0 键盘矩阵（docs/04 §3.1 逐条实测）', () => {
  test('矩阵自身完整：33 个 P0 组件无重复、无空说明，且 axe 全量清单覆盖同一批 Demo', () => {
    const names = P0_KEYBOARD_CASES.map((entry) => entry.component);
    expect(P0_KEYBOARD_CASES).toHaveLength(P0_COMPONENT_TOTAL);
    expect(new Set(names).size).toBe(P0_COMPONENT_TOTAL);
    const axePaths = new Set(DEMO_CASES.map((item) => item.path));
    for (const entry of P0_KEYBOARD_CASES) {
      expect(entry.note.length, `${entry.component} 缺人工听读说明`).toBeGreaterThan(0);
      expect(axePaths.has(entry.path), `${entry.component} 的 Demo 未进 axe 全量清单`).toBe(true);
    }
  });

  for (const entry of P0_KEYBOARD_CASES) {
    test(`${entry.component} 键盘路径：${entry.note}`, async ({ page }) => {
      await runCase(page, entry);
    });
  }
});
