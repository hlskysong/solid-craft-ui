import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { DEMO_CASES, DEMO_IDS, demoCaseId, demoPath } from '../demo-list';

test.describe('浏览器链：交互 / 键盘 / 焦点 / CSS', () => {
  test('Demo 清单同源：应用暴露的路由列表与 E2E 清单一致', async ({ page }) => {
    await page.goto(demoPath('overview'));
    const ids = await page.evaluate(() => document.documentElement.dataset.demoIds ?? '');
    expect(ids.split(',').filter(Boolean)).toEqual([...DEMO_IDS]);
  });

  // T4-09（Aming 裁决「完全删除焦点环 + 交互类补动画」）。
  // 自动化浏览器全局禁 transition/animation，所以这里不测动画计算值，只测两件可靠的事：
  // ① 选择三件套的 root 点击/聚焦后 outline-style 必须是 none（focus ring 已删），
  //    且仍带 data-scui-checked 状态（视觉反馈没丢）；
  // ② 交互组件的关键帧规则确实进了 CSSOM（浮层 / 选择心跳），防止构建把动画摇掉。
  test('T4-09 选择控件无点击焦点环 + 交互动画关键帧在册', async ({ page }) => {
    for (const slug of ['switch', 'radio', 'checkbox'] as const) {
      await page.goto(demoPath(slug));
      await expect(page.getByTestId('demo-root')).toBeVisible();
      const shell = page.locator(`.scui-${slug}`).first();
      await shell.click();
      const outline = await shell.evaluate((el) => getComputedStyle(el).outlineStyle);
      expect(outline, `${slug} 点击后不应出现 focus ring`).toBe('none');
      await expect(shell).toHaveAttribute('data-scui-checked');
    }

    await page.goto(demoPath('modal'));
    const keyframes = await page.evaluate(() => {
      const names = new Set<string>();
      for (const sheet of document.styleSheets) {
        let rules: CSSRuleList;
        try {
          rules = sheet.cssRules;
        } catch {
          continue;
        }
        for (const rule of rules) {
          if (rule instanceof CSSKeyframesRule) names.add(rule.name);
        }
      }
      return [...names];
    });
    for (const name of ['scui-fade-in', 'scui-pop-in', 'scui-rise-in', 'scui-select-pop']) {
      expect(keyframes, `缺少关键帧 ${name}`).toContain(name);
    }
  });

  // T4-10（Aming 实测「radio 选中圆点视觉偏位」）：dot 曾用 content-box 的 50%，
  // medium/large 算出奇数尺寸 + 半像素居中留白，1x 屏光栅化舍入后白点偏 0.5px。
  // 现按尺寸档给确定偶数 px，断言三档的居中留白都落在整数像素上（不留半像素）。
  test('T4-10 radio 选中圆点三档居中留白均为整数像素', async ({ page }) => {
    await page.goto(demoPath('radio'));
    await expect(page.getByTestId('demo-root')).toBeVisible();
    const cases = await page.evaluate(() => {
      const out: { size: string; dotW: number; padL: number; padT: number }[] = [];
      for (const size of ['small', 'medium', 'large']) {
        const shell = [...document.querySelectorAll('.scui-radio')].find(
          (el) =>
            el.getAttribute('data-scui-size') === size &&
            el.getAttribute('data-scui-checked') === 'true',
        );
        if (!shell) continue;
        const indicator = shell.querySelector('.scui-radio__indicator')!;
        const dot = shell.querySelector('.scui-radio__dot')!;
        const ir = indicator.getBoundingClientRect();
        const dr = dot.getBoundingClientRect();
        out.push({
          size,
          dotW: parseFloat(getComputedStyle(dot).width),
          padL: dr.left - ir.left,
          padT: dr.top - ir.top,
        });
      }
      return out;
    });
    expect(cases.map((c) => c.size)).toEqual(['small', 'medium', 'large']);
    for (const c of cases) {
      expect(Number.isInteger(c.dotW), `${c.size} 圆点尺寸应为偶数整数 px，实际 ${c.dotW}`).toBe(
        true,
      );
      expect(c.dotW % 2, `${c.size} 圆点尺寸应为偶数 px`).toBe(0);
      expect(Number.isInteger(c.padL), `${c.size} 水平居中留白应为整数像素，实际 ${c.padL}`).toBe(
        true,
      );
      expect(Number.isInteger(c.padT), `${c.size} 垂直居中留白应为整数像素，实际 ${c.padT}`).toBe(
        true,
      );
    }
  });

  test('Button 点击链：计数更新，禁用 / 加载态不可点击', async ({ page }) => {
    await page.goto(demoPath('button'));
    const count = page.getByTestId('click-count');
    await expect(count).toHaveText('0');
    await page.getByTestId('click-target').click();
    await expect(count).toHaveText('1');

    const disabled = page.getByRole('button', { name: 'disabled', exact: true });
    const loading = page.getByRole('button', { name: 'loading', exact: true });
    await expect(disabled).toBeDisabled();
    await expect(loading).toBeDisabled();
    await expect(loading).toHaveAttribute('aria-busy', 'true');
    await expect(count).toHaveText('1');
  });

  test('Button 纯图标按钮：图标几何居中，空 content 不产生 gap 偏移', async ({ page }) => {
    await page.goto(demoPath('button'));
    const circle = page.getByRole('button', { name: '圆形按钮' });
    const geometry = await circle.evaluate((element) => {
      const box = element.getBoundingClientRect();
      const icon = element.querySelector('.scui-button__icon')!.getBoundingClientRect();
      return {
        contentCount: element.querySelectorAll('.scui-button__content').length,
        offset: icon.x + icon.width / 2 - (box.x + box.width / 2),
        width: box.width,
        height: box.height,
        radius: getComputedStyle(element).borderRadius,
      };
    });
    expect(geometry.contentCount).toBe(0);
    expect(geometry.width).toBe(32);
    expect(geometry.height).toBe(32);
    expect(geometry.radius).toBe('16px');
    expect(Math.abs(geometry.offset)).toBeLessThan(0.5);
  });

  test('Button 键盘路径：Tab 进入 + 焦点环 + Enter / Space 触发', async ({ page }) => {
    await page.goto(demoPath('button'));
    // T2-13：先等宿主挂载再按 Tab。Demo 模块从 39 涨到 53 个后首帧变慢，
    // 「goto 后立刻 Tab」会打在空文档上（activeElement 落 body），
    // 焦点就永远到不了第一个可聚焦元素 —— 这是用例的竞态，不是组件的键盘缺陷。
    await expect(page.getByTestId('demo-root')).toBeVisible();
    await page.keyboard.press('Tab');
    const first = page.getByTestId('first-focusable');
    await expect(first).toBeFocused();

    const outline = await first.evaluate((element) => {
      const style = getComputedStyle(element);
      return [style.outlineStyle, style.outlineWidth, style.outlineColor].join('|');
    });
    expect(outline).toContain('solid');
    expect(outline).toContain('2px');
    expect(outline).toContain('rgb(45, 102, 245)');

    const target = page.getByTestId('keyboard-target');
    const count = page.getByTestId('keyboard-count');
    await target.focus();
    await expect(count).toHaveText('0');
    await page.keyboard.press('Enter');
    await expect(count).toHaveText('1');
    await page.keyboard.press('Space');
    await expect(count).toHaveText('2');
  });

  test('Link 键盘路径：Tab 进入 + Enter 激活锚点', async ({ page }) => {
    await page.goto(demoPath('typography'));
    await expect(page.getByTestId('demo-root')).toBeVisible();
    const link = page.getByTestId('keyboard-link');
    await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/typography-anchor/);
  });

  test('Sider 折叠触发器键盘可达且 aria-expanded 同步', async ({ page }) => {
    await page.goto(demoPath('layout'));
    const trigger = page.getByRole('button', { name: '切换侧边栏' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  test('CSS 产物生效：token 变量、默认色 primary、尺寸口径', async ({ page }) => {
    await page.goto(demoPath('button'));
    const button = page.getByTestId('default-primary');
    const background = await button.evaluate(
      (element) => getComputedStyle(element).backgroundColor,
    );
    expect(background).toBe('rgb(45, 102, 245)');
    await expect(button).toHaveAttribute('data-scui-color', 'primary');
    await expect(button).toHaveAttribute('data-scui-variant', 'solid');
    await expect(button).toHaveAttribute('data-scui-size', 'medium');

    const primary = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--scui-color-primary').trim(),
    );
    expect(primary).toBe('#2d66f5');
  });

  // Input / Textarea 聚焦双层边框回归：壳自身的 1px 边框 + 2px offset 的 focus ring
  // 会读成「两层边框」。这里必须走真实鼠标 hover + click：鼠标点进输入框后
  // `:hover` 恒成立，hover 规则的权重若压过 focus，蓝色 1px 边框会和 2px ring
  // 同时出现 —— 只用 `input.focus()` 测不到这条路径。
  // 修复口径：hover 权重降级、聚焦时壳边框 transparent（保持盒模型），
  // 只留 2px ring；错误态聚焦则把 ring 换成 danger 色，错误语义不丢。
  test('Input 聚焦单层环：hover + 聚焦后壳边框透明、只留 2px ring，错误态换 danger 色', async ({
    page,
  }) => {
    const readShell = (selector: string) =>
      page.evaluate((sel) => {
        const shell = document.querySelector(sel);
        if (!shell) throw new Error(`未找到 ${sel}`);
        const style = getComputedStyle(shell);
        return {
          borderColor: style.borderColor,
          outlineStyle: style.outlineStyle,
          outlineWidth: style.outlineWidth,
          outlineOffset: style.outlineOffset,
          outlineColor: style.outlineColor,
        };
      }, selector);
    const transparent = /rgba\(0, 0, 0, 0\)|transparent/;

    await page.goto('/components/input/basic?standalone=1');
    await expect(page.getByTestId('demo-root')).toBeVisible();
    const inputShell = '[data-scui-role="input"]';
    const input = page.locator(`${inputShell} input`).first();
    const idleBorder = (await readShell(inputShell)).borderColor;
    expect(idleBorder).not.toMatch(transparent);

    // 纯 hover：边框用 accent 提示可交互，但不应出现 focus ring。
    await input.hover();
    await expect
      .poll(async () => (await readShell(inputShell)).borderColor)
      .toBe('rgb(45, 102, 245)');
    expect((await readShell(inputShell)).outlineStyle).toBe('none');

    // hover + 聚焦（真实点击路径）：hover 边框必须让位给 focus ring。
    await input.click();
    // border-color 有 120ms 过渡，等它落到终值再断言，避免读到中间帧。
    await expect.poll(async () => (await readShell(inputShell)).borderColor).toMatch(transparent);
    const focused = await readShell(inputShell);
    expect(focused.outlineStyle).toBe('solid');
    expect(focused.outlineWidth).toBe('2px');
    expect(focused.outlineOffset).toBe('2px');
    expect(focused.outlineColor).toBe('rgb(45, 102, 245)');

    // 鼠标移开、焦点仍在：仍只有一层 ring。
    await page.mouse.move(0, 0);
    await expect.poll(async () => (await readShell(inputShell)).borderColor).toMatch(transparent);

    await input.blur();
    await expect.poll(async () => (await readShell(inputShell)).borderColor).toBe(idleBorder);

    // 错误态由组件输出 data-scui-invalid，这里只补属性以锁住 CSS 契约。
    await page.evaluate(() => {
      document.querySelector('[data-scui-role="input"]')?.setAttribute('data-scui-invalid', 'true');
    });
    await input.hover();
    await input.click();
    await expect
      .poll(async () => (await readShell(inputShell)).outlineColor)
      .toBe('rgb(220, 38, 38)');
    expect((await readShell(inputShell)).borderColor).toMatch(transparent);

    await page.goto('/components/input/textarea?standalone=1');
    await expect(page.getByTestId('demo-root')).toBeVisible();
    const textareaShell = '[data-scui-role="textarea"]';
    const textarea = page.locator(`${textareaShell} textarea`).first();
    await textarea.hover();
    await textarea.click();
    await expect
      .poll(async () => (await readShell(textareaShell)).borderColor)
      .toMatch(transparent);
    const focusedTextarea = await readShell(textareaShell);
    expect(focusedTextarea.outlineStyle).toBe('solid');
    expect(focusedTextarea.outlineWidth).toBe('2px');
    expect(focusedTextarea.outlineOffset).toBe('2px');
  });

  // T4-05 修复回归：Select 浮层经 Portal 挂到 body，若 z-index 写成裸 1000，
  // 恰好等于 Modal 遮罩（base+1000）、低于弹窗本体（base+1001），Modal 内的
  // 下拉会被弹窗盖住。这条断言读 CSS 计算值中的层级次序（不是 DOM 顺序），
  // 保证三个浮层都高于 Modal，且 zIndexBase 配置能继续叠加。
  test('浮层层级契约：Select / DatePicker / RangePicker 高于 Modal（T4-05）', async ({ page }) => {
    await page.goto(demoPath('button'));
    const layers = await page.evaluate(() => {
      const probe = (className: string) => {
        const element = document.createElement('div');
        element.className = className;
        element.style.position = 'absolute';
        document.body.appendChild(element);
        const zIndex = getComputedStyle(element).zIndex;
        element.remove();
        return zIndex;
      };
      return {
        overlay: probe('scui-modal__overlay'),
        modal: probe('scui-modal'),
        select: probe('scui-select__content'),
        datePicker: probe('scui-date-picker__popup'),
        rangePicker: probe('scui-range-picker__popup'),
      };
    });
    const modalZ = Number(layers.modal);
    expect(Number(layers.overlay), 'Modal 遮罩层级').toBeLessThan(modalZ);
    for (const key of ['select', 'datePicker', 'rangePicker'] as const) {
      expect(Number(layers[key]), `${key} 浮层须高于 Modal 本体`).toBeGreaterThan(modalZ);
    }
  });

  // T4-05 回归：Select 浮层 min-inline-size(200px) 比触发器宽，Kobalte 默认
  // placement='bottom' 居中会让它按触发器宽度算中心、左溢出约 59px（左侧留白、
  // 不与 Select 对齐）。primitive 改 placement='bottom-start' 后应左边缘对齐。
  test('Select 浮层左边缘与触发器对齐（T4-05）', async ({ page }) => {
    await page.goto('/components/select/basic?standalone=1');
    const trigger = page.locator('[data-scui-primitive="select-trigger"]').first();
    await trigger.click();
    const content = page.locator('[data-scui-primitive="select-content"]').first();
    await expect(content).toBeVisible();
    const triggerBox = await trigger.boundingBox();
    const contentBox = await content.boundingBox();
    expect(triggerBox).not.toBeNull();
    expect(contentBox).not.toBeNull();
    expect(Math.abs(contentBox!.x - triggerBox!.x)).toBeLessThan(2);
  });

  // T2-13：按「组件 × Demo」逐页扫，窄屏溢出往往是某个 Demo 单独引入的
  //（例如多列栅格 / 双输入控件），只扫 basic 会整片漏掉。
  //
  // 2026-11-12（CI 首次红灯）：**每个 Demo 单独一条用例**，不再「一条用例循环 N 页」。
  // 单条用例的 30s 预算按「一页工作量」设计，53 次 goto 在 CI runner 上要 15.8s、
  // axe 那条直接 31.1s 超时炸掉（本机 M4 只要 1/3 时间，本地永远复现不了）。
  // 拆开后每条各自计 30s，组件数涨到 30+ 也不会再撞天花板，失败还直接指名是哪个 Demo。
  for (const item of DEMO_CASES) {
    test(`375px 不溢出：${demoCaseId(item)}`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 800 });
      await page.goto(item.path);
      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(metrics.scrollWidth, `${demoCaseId(item)} 出现横向溢出`).toBeLessThanOrEqual(
        metrics.clientWidth + 1,
      );
    });
  }

  // T3-05：`docs/08 §4.2` 给这批的验收原话是「骨架与真实内容同尺寸、切换不产生布局抖动」。
  // jsdom 没有布局引擎，单测只能验结构；「同高」必须用真实浏览器量 —— 而且是量
  // 骨架与文本各自的盒高，两侧列容器设了 `align-items: flex-start`，不允许 flex 拉伸凑出等高。
  test('Skeleton 骨架与真实文本同高：三行骨架 = 三行正文', async ({ page }) => {
    await page.goto('/components/skeleton/loading?standalone=1');
    const skeletonBox = await page.getByTestId('skeleton-column').boundingBox();
    const textBox = await page.getByTestId('text-column').boundingBox();
    expect(skeletonBox, '骨架列未渲染').not.toBeNull();
    expect(textBox, '文本列未渲染').not.toBeNull();
    const delta = Math.abs((skeletonBox?.height ?? 0) - (textBox?.height ?? 0));
    expect(delta, `骨架高 ${skeletonBox?.height} / 文本高 ${textBox?.height}`).toBeLessThanOrEqual(
      1,
    );
  });

  // T3-05：`docs/08 §4.2` 另一条验收是「Spin 延迟显示可测」。单测已用假定时器验过时序，
  // 这里用真实计时确认「假定时器里对、真实浏览器里也对」—— 两条路径的失败模式不同
  // （前者漏的是调度契约，后者漏的是 effect 没在真实渲染里跑）。
  test('Spin 延迟显示：400ms 内不闪、到点才出遮罩、取消后不再出现', async ({ page }) => {
    await page.goto('/components/spin/delay?standalone=1');
    const overlay = page.locator('[data-scui-role="spin-overlay"]');

    await page.getByRole('button', { name: '开始加载' }).click();
    // 点击后立刻读：延迟期内必须是 0，否则短请求会被遮罩闪一下
    await expect(overlay).toHaveCount(0);

    await expect(overlay).toHaveCount(1, { timeout: 2000 });

    await page.getByRole('button', { name: '立即结束' }).click();
    await expect(overlay).toHaveCount(0);
    // 再多等一个延迟周期：确认没有野定时器把遮罩重新打开
    await page.waitForTimeout(600);
    await expect(overlay).toHaveCount(0);
  });

  // T3-06：basic Demo 里第二张表是 `loading`。SSR 入口已验过遮罩首帧存在，
  // 这条专门确认真实浏览器（CSR / hydration 之后）也渲染出 Spin 且遮罩可见，
  // 避免「服务端有、客户端没有」的半截实现。
  test('Table 加载态在真实浏览器渲染 Spin 遮罩', async ({ page }) => {
    await page.goto('/components/table/basic?standalone=1');
    const overlay = page.locator('[data-scui-role="table-loading"]');
    await expect(overlay).toHaveCount(1);
    await expect(page.locator('[data-scui-role="spin"]')).toHaveCount(1);
    const metrics = await overlay.evaluate((element) => {
      const style = getComputedStyle(element);
      return { display: style.display, height: element.getBoundingClientRect().height };
    });
    expect(metrics.display).toBe('flex');
    expect(metrics.height).toBeGreaterThan(0);
  });

  // T3-06：jsdom 能验状态合流，但「footer 真的在 overflow-x 容器外」是布局事实，
  // 必须在真实浏览器里量。客户端分页还要确认翻页后 DOM 行集合与 onChange 文案同源。
  test('Table 客户端分页：翻页切行、三参文案同步、footer 不在滚动容器内', async ({ page }) => {
    await page.goto('/components/table/pagination-client?standalone=1');
    const rows = page.locator('[data-scui-row-key]');
    await expect(rows).toHaveCount(5);
    await expect(rows.first()).toHaveAttribute('data-scui-row-key', 'A01');

    await page.locator('[data-scui-page="2"]').click();
    await expect(rows.first()).toHaveAttribute('data-scui-row-key', 'A06');
    await expect(page.locator('output')).toContainText('第 2 页 / 每页 5 条 / 共 12 条');

    // 回归：只断言 onChange 文案会假绿 —— 受控 pageSize 传静态值时文案变、行数不变。
    // 必须断言 DOM 行数真的跟着切换，客户端分页的非受控初值才能被覆盖。
    // 先回第 1 页：12 条每页 10 条时第 2 页只剩 2 行，回首页才断言得到满页 10 行。
    await page.locator('[data-scui-page="1"]').click();
    await page.locator('[data-scui-role="pagination-size"]').selectOption('10');
    await expect(rows).toHaveCount(10);
    await expect(rows.first()).toHaveAttribute('data-scui-row-key', 'A01');
    await expect(page.locator('output')).toContainText('每页 10 条');

    const layout = await page.evaluate(() => {
      const scroll = document.querySelector('[data-scui-role="table-scroll"]');
      const footer = document.querySelector('[data-scui-role="table-footer"]');
      return {
        footerInsideScroll: scroll?.contains(footer) ?? true,
        overflowX: scroll === null ? '' : getComputedStyle(scroll).overflowX,
      };
    });
    expect(layout.footerInsideScroll, '分页不能放进横向滚动容器').toBe(false);
    expect(layout.overflowX).toBe('auto');
  });

  // T3-06：server 模式表内一行都不切，业务侧拿 onChange.pagination 请求后回写 data。
  // 这条验的是「参数出口 → 回写 → 视图」整链，单测只验到参数出口为止。
  test('Table 服务端分页：请求参数直接驱动当前页数据', async ({ page }) => {
    await page.goto('/components/table/pagination-server?standalone=1');
    const rows = page.locator('[data-scui-row-key]');
    await expect(rows).toHaveCount(5);
    await expect(rows.first()).toHaveAttribute('data-scui-row-key', 'A01');

    await page.locator('[data-scui-page="2"]').click();
    await expect(page.locator('output')).toContainText('page=2&pageSize=5&total=12');
    await expect(rows.first()).toHaveAttribute('data-scui-row-key', 'A06');
  });

  // T3-06：空 / 加载占位切换。加载遮罩只挡鼠标，分页还必须收到 disabled，
  // 否则键盘 Tab 仍能在加载中翻页 —— 这条把两者一起验掉。
  test('Table 空态与加载态互斥切换，加载中分页禁用', async ({ page }) => {
    await page.goto('/components/table/empty-loading?standalone=1');
    const emptyRow = page.locator('[data-scui-role="table-empty-row"]');
    const loading = page.locator('[data-scui-role="table-loading"]');
    await expect(emptyRow).toHaveCount(1);
    await expect(loading).toHaveCount(0);

    await page.getByTestId('state-loading').click();
    await expect(loading).toHaveCount(1);
    await expect(page.locator('[data-scui-role="spin"]')).toHaveCount(1);
    await expect(emptyRow).toHaveCount(0);
    await expect(page.locator('[data-scui-role="pagination"]')).toHaveAttribute(
      'data-scui-disabled',
      '',
    );

    await page.getByTestId('state-ready').click();
    await expect(page.locator('[data-scui-row-key]')).toHaveCount(3);
    await expect(emptyRow).toHaveCount(0);
    await expect(loading).toHaveCount(0);
  });

  // T3-07：焦点陷阱与「ESC 后焦点归还触发元素」都是真实浏览器行为，
  // jsdom 没有 focus scope，单测替代不了。这里用连续 Tab 验证焦点不越界，
  // 并在 ESC 后直接断言 activeElement 回到了当初的触发按钮 —— Kobalte 默认
  // 只 focus triggerRef，受控打开（外部按钮驱动）没有 Trigger，必须由原语接管。
  test('Modal 焦点陷阱与 ESC 后焦点归还触发元素', async ({ page }) => {
    await page.goto('/components/modal/focus?standalone=1');
    const trigger = page.getByTestId('modal-focus-trigger');
    const dialog = page.getByRole('dialog', { name: '设备信息登记' });

    await trigger.click();
    await expect(dialog).toBeVisible();

    const focusInside = (): Promise<boolean> =>
      page.evaluate(() => {
        const content = document.querySelector('[role="dialog"]');
        return content?.contains(document.activeElement) ?? false;
      });
    // Kobalte 的 focus scope 在 Content 挂载后的下一个 effect 才把焦点移入，
    // `toBeVisible()` 不等于「焦点已就位」。单独跑这条用例时时序恰好够，
    // 全量 178 条连跑时会撞上竞态（T2-13 的「goto 后立刻 Tab」同源）。
    await page.waitForFunction(
      () => {
        const content = document.querySelector('[role="dialog"]');
        return content?.contains(document.activeElement) ?? false;
      },
      null,
      { timeout: 3000 },
    );
    expect(await focusInside(), '打开后焦点应落在弹层内').toBe(true);

    for (let index = 0; index < 8; index += 1) {
      await page.keyboard.press('Tab');
      expect(await focusInside(), `第 ${index + 1} 次 Tab 后焦点跑出了弹层`).toBe(true);
    }

    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  // T3-07：异步关闭期间「防重复提交」不能只靠按钮 disabled（业务侧可以换自定义
  // footer），引擎必须在 pending 时早退，且 ESC / 遮罩 / 取消 / 右上关闭四条
  // 关闭入口全部失效。这里按真实 900ms 计时跑完整链。
  test('Modal 异步确认：pending 期间防重复提交且全部关闭入口失效', async ({ page }) => {
    await page.goto('/components/modal/async-close?standalone=1');
    await page.getByRole('button', { name: '打开并提交' }).click();
    const dialog = page.getByRole('dialog', { name: '确认提交采购计划' });
    await expect(dialog).toBeVisible();

    const ok = page.getByRole('button', { name: '提交审批' });
    const count = page.getByTestId('modal-submit-count');
    await ok.click();
    await expect(page.locator('[data-scui-role="modal"]')).toHaveAttribute('data-scui-pending', '');
    await expect(count).toHaveText('请求次数：1');
    await expect(ok).toBeDisabled();

    // 绕过 Playwright 的可点击性检查直接派发 click：disabled 元素不会触发事件，
    // 真正兜底的是 handleOk 里的 isPending() 早退（自定义 footer 时同样成立）。
    await page.evaluate(() => {
      const button = [...document.querySelectorAll('button')].find((item) =>
        item.textContent?.includes('提交审批'),
      );
      button?.click();
    });
    await page.keyboard.press('Escape');
    await page.locator('[data-scui-role="modal-overlay"]').click({
      position: { x: 6, y: 6 },
      force: true,
    });
    await expect(dialog).toBeVisible();
    await expect(page.getByRole('button', { name: '取消' })).toBeDisabled();
    await expect(page.locator('[data-scui-role="modal-close"]')).toBeDisabled();
    await expect(count).toHaveText('请求次数：1');

    await expect(dialog).toHaveCount(0, { timeout: 4000 });
    await expect(page.getByTestId('modal-submit-log')).toHaveText('提交完成');
  });

  // T3-07：遮罩点击是独立于 ESC 的关闭路径；关掉后还要能再次打开，
  // 否则受控状态会在第一次关闭后卡死。
  test('Modal 遮罩关闭后可再次打开', async ({ page }) => {
    await page.goto('/components/modal/basic?standalone=1');
    const openSmall = page.getByRole('button', { name: '打开 small' });
    const dialog = page.getByRole('dialog', { name: '新增设备采购计划' });

    await openSmall.click();
    await expect(dialog).toBeVisible();
    await expect(page.locator('[data-scui-role="modal"]')).toHaveAttribute(
      'data-scui-size',
      'small',
    );

    await page.locator('[data-scui-role="modal-overlay"]').click({
      position: { x: 6, y: 6 },
      force: true,
    });
    await expect(dialog).toHaveCount(0);

    await openSmall.click();
    await expect(dialog).toBeVisible();
  });

  // T4-12：Kobalte modal 给 body 设 pointer-events:none、只给 Overlay 放行 auto。
  // Content 若没显式恢复 auto，真实鼠标点内容会穿到遮罩并关闭浮层 —— 脚本
  // element.click() 不产生 pointerdown，测不出这个 bug，必须用真实指针。
  test('浮层 Content 恢复 pointer-events，点内容不穿透关闭', async ({ page }) => {
    await page.goto('/components/modal/basic?standalone=1');
    await page.getByRole('button', { name: '打开 small' }).click();
    const modal = page.getByRole('dialog', { name: '新增设备采购计划' });
    await expect(modal).toBeVisible();

    const modalPE = await page.evaluate(() => ({
      body: getComputedStyle(document.body).pointerEvents,
      overlay: getComputedStyle(
        document.querySelector('[data-scui-role="modal-overlay"]') as Element,
      ).pointerEvents,
      content: getComputedStyle(document.querySelector('[data-scui-role="modal"]') as Element)
        .pointerEvents,
    }));
    expect(modalPE.body).toBe('none');
    expect(modalPE.overlay).toBe('auto');
    expect(modalPE.content, 'Modal Content 必须显式恢复 auto').toBe('auto');

    // 真实指针点内容文本：修复前事件穿到遮罩，弹窗会直接关闭
    await modal.locator('p').first().click();
    await expect(modal).toBeVisible();

    await page.goto('/components/drawer/open-state?standalone=1');
    const drawer = page.getByRole('dialog', { name: '打开态视觉基线' });
    await expect(drawer).toBeVisible();
    const drawerPE = await page.evaluate(
      () =>
        getComputedStyle(document.querySelector('[data-scui-role="drawer"]') as Element)
          .pointerEvents,
    );
    expect(drawerPE, 'Drawer Content 必须显式恢复 auto').toBe('auto');

    await drawer.getByRole('button', { name: 'left', exact: true }).click();
    await expect(drawer).toBeVisible();
    await expect(drawer).toHaveAttribute('data-scui-side', 'left');
  });

  // T3-08：四方向不是靠 modifier class 而是靠 data-scui-side 驱动的贴边规则。
  // 只断言属性会漏掉「样式没生效」的假绿，所以直接用 boundingBox 量贴边位置；
  // 收尾再验遮罩关闭后能再次打开，避免受控状态第一次关闭就卡死。
  test('Drawer 四方向贴边定位，遮罩关闭后可再次打开', async ({ page }) => {
    await page.goto('/components/drawer/open-state?standalone=1');
    const dialog = page.getByRole('dialog', { name: '打开态视觉基线' });
    await expect(dialog).toBeVisible();

    const viewport = page.viewportSize();
    const width = viewport?.width ?? 1280;
    const height = viewport?.height ?? 720;
    const near = (actual: number, expected: number, label: string) => {
      expect(Math.abs(actual - expected), label).toBeLessThanOrEqual(2);
    };
    const measure = async () => {
      const box = await dialog.boundingBox();
      if (!box) throw new Error('Drawer boundingBox 为空');
      return box;
    };

    await expect(dialog).toHaveAttribute('data-scui-side', 'right');
    const right = await measure();
    near(right.x + right.width, width, 'right 应贴视口右边缘');

    await dialog.getByRole('button', { name: 'left', exact: true }).click();
    await expect(dialog).toHaveAttribute('data-scui-side', 'left');
    const left = await measure();
    near(left.x, 0, 'left 应贴视口左边缘');

    await dialog.getByRole('button', { name: 'top', exact: true }).click();
    await expect(dialog).toHaveAttribute('data-scui-side', 'top');
    const top = await measure();
    near(top.y, 0, 'top 应贴视口上边缘');
    near(top.width, width, 'top 应铺满视口宽度');

    await dialog.getByRole('button', { name: 'bottom', exact: true }).click();
    await expect(dialog).toHaveAttribute('data-scui-side', 'bottom');
    const bottom = await measure();
    near(bottom.y + bottom.height, height, 'bottom 应贴视口下边缘');
    near(bottom.width, width, 'bottom 应铺满视口宽度');

    await page.locator('[data-scui-role="drawer-overlay"]').click({
      position: { x: 6, y: 6 },
      force: true,
    });
    await expect(dialog).toHaveCount(0);
    await page.getByRole('button', { name: '重新打开' }).click();
    await expect(dialog).toBeVisible();
  });

  // T3-08：左右方向读 width、上下方向读 height，两者归一到同一个
  // --scui-drawer-size。这里故意在 bottom 方向同时传 width=999 与 height='42vh'，
  // 若归一写反，抽屉会被撑成 999px 而不是铺满视口。
  test('Drawer bottom 方向只认 height，不认 width', async ({ page }) => {
    await page.goto('/components/drawer/size?standalone=1');
    await page.getByRole('button', { name: '打开自定义尺寸' }).click();
    const dialog = page.getByRole('dialog', { name: '自定义高度' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('data-scui-side', 'bottom');
    await expect(dialog).toHaveAttribute('style', /--scui-drawer-size: 42vh/);

    const box = await dialog.boundingBox();
    const viewportWidth = page.viewportSize()?.width ?? 1280;
    expect(box).not.toBeNull();
    expect(box?.width ?? 0, 'bottom 应铺满视口宽度，而不是被 width=999 限死').toBeGreaterThan(
      viewportWidth - 4,
    );
  });

  // T3-08：焦点陷阱与归还由 primitives/overlay 统一实现，Drawer 不得自己再写
  // 一份。与 Modal 同型回归，确认复用后行为没有退化。
  test('Drawer 焦点陷阱与 ESC 后焦点归还触发元素', async ({ page }) => {
    await page.goto('/components/drawer/focus?standalone=1');
    const trigger = page.getByTestId('drawer-focus-trigger');
    const dialog = page.getByRole('dialog', { name: '设备信息登记' });

    await trigger.click();
    await expect(dialog).toBeVisible();
    const focusInside = (): Promise<boolean> =>
      page.evaluate(() => {
        const content = document.querySelector('[role="dialog"]');
        return content?.contains(document.activeElement) ?? false;
      });
    // toBeVisible() 不等于 focus scope 已把焦点移入；全量连跑会放大时序差。
    await page.waitForFunction(
      () => {
        const content = document.querySelector('[role="dialog"]');
        return content?.contains(document.activeElement) ?? false;
      },
      null,
      { timeout: 3000 },
    );
    expect(await focusInside(), '打开后焦点应落在抽屉内').toBe(true);

    for (let index = 0; index < 8; index += 1) {
      await page.keyboard.press('Tab');
      expect(await focusInside(), `第 ${index + 1} 次 Tab 后焦点跑出了抽屉`).toBe(true);
    }

    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  // T3-09：Alert 是内联反馈，四种 kind 必须真的输出（不是注释里的枚举）；
  // 关闭按钮要移除自身，操作区要能驱动 T2-06 挂在 body 上的全局宿主。
  test('Alert 四种类型、关闭回调与操作区的全局反馈接入', async ({ page }) => {
    await page.goto('/components/alert/basic?standalone=1');
    const kinds = page.locator('[data-scui-role="alert"]');
    await expect(kinds).toHaveCount(4);
    for (const kind of ['info', 'success', 'warning', 'error']) {
      await expect(page.locator(`[data-scui-role="alert"][data-scui-kind="${kind}"]`)).toHaveCount(
        1,
      );
    }

    await page.goto('/components/alert/closable?standalone=1');
    await page.locator('[data-scui-role="alert-close"]').first().click();
    await expect(page.getByTestId('alert-close-count')).toHaveText('累计关闭 1 次');
    // 页面共 4 条：三个示例 + 第二个示例区里由 Show 控制的一条；关掉首条后剩 3 条。
    await expect(page.locator('[data-scui-role="alert"]')).toHaveCount(3);

    await page.goto('/components/alert/action?standalone=1');
    await page.getByRole('button', { name: '提交复核' }).click();
    await expect(
      page.locator('[data-scui-role="message"]').filter({ hasText: '已提交复核' }),
    ).toHaveCount(1);
    await expect(page.locator('[data-scui-role="app-host"]')).toHaveCount(1);
  });

  // T3-09：定位由 Floating UI 负责，只断言属性会漏掉「浮层被视口裁剪」；
  // 用 boundingBox 实测打开态面板完全落在视口内，同时验箭头开关真的生效。
  test('Tooltip 打开态不被视口裁剪，箭头可关闭', async ({ page }) => {
    await page.goto('/components/tooltip/open-state?standalone=1');
    const tip = page.getByRole('tooltip');
    await expect(tip).toBeVisible();
    await expect(tip).toHaveAttribute('data-scui-anchor', 'bottom');

    const box = await tip.boundingBox();
    const viewport = page.viewportSize();
    expect(box).not.toBeNull();
    expect(box?.x ?? -1).toBeGreaterThanOrEqual(-1);
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual((viewport?.width ?? 1280) + 2);

    await expect(page.locator('[data-scui-role="tooltip-arrow"]')).toHaveCount(1);
    await page.getByRole('button', { name: '隐藏箭头' }).click();
    await expect(page.locator('[data-scui-role="tooltip-arrow"]')).toHaveCount(0);
  });

  // T3-09：「延迟」必须有时序实证。600ms 的那条在 450ms 前不得出现，
  // 0ms 的那条必须立刻出现；二者共用同一个锚定原语，只是参数不同。
  test('Tooltip openDelay 快慢两条路径都生效', async ({ page }) => {
    await page.goto('/components/tooltip/delay?standalone=1');
    const slowStart = Date.now();
    await page.getByText('延迟 600ms').hover();
    await expect(page.getByRole('tooltip')).toBeVisible({ timeout: 3000 });
    expect(Date.now() - slowStart, '600ms 的 openDelay 未生效').toBeGreaterThanOrEqual(450);
    await expect(page.getByTestId('tooltip-delay-log')).toHaveText('延迟提示打开');

    await page.goto('/components/tooltip/delay?standalone=1');
    const fastStart = Date.now();
    await page.getByText('立即显示').hover();
    await expect(page.getByRole('tooltip')).toBeVisible({ timeout: 1500 });
    expect(Date.now() - fastStart, '0ms 的 openDelay 不应等待').toBeLessThan(450);
  });

  // T3-09：Popconfirm 的异步协议与 Modal 同形。pending 期间确定按钮禁用、
  // ESC 被原语闸门拦住、重复点击不增加提交次数；resolve 后关闭并调用
  // 静态 message（全局宿主挂在 body，证明「脱离树亦可调用」）。
  test('Popconfirm 异步确认 pending 防重复提交，resolve 后触发全局反馈', async ({ page }) => {
    await page.goto('/components/popconfirm/basic?standalone=1');
    await page.getByRole('button', { name: '删除明细' }).click();
    const bubble = page.locator('[data-scui-role="popconfirm"]');
    await expect(bubble).toBeVisible();

    await page.getByRole('button', { name: '确定' }).click();
    await expect(bubble).toHaveAttribute('data-scui-pending', '');
    await expect(page.getByRole('button', { name: '确定' })).toBeDisabled();
    await expect(page.getByRole('button', { name: '取消' })).toBeDisabled();
    await page.keyboard.press('Escape');
    await expect(bubble).toBeVisible();
    await expect(page.getByTestId('popconfirm-submit-count')).toHaveText('累计提交 0 次');

    await expect(page.getByTestId('popconfirm-submit-log')).toHaveText('当前状态：提交完成', {
      timeout: 4000,
    });
    await expect(bubble).toHaveCount(0);
    await expect(page.getByTestId('popconfirm-submit-count')).toHaveText('累计提交 1 次');
    await expect(
      page.locator('[data-scui-role="message"]').filter({ hasText: '已删除采购明细' }),
    ).toHaveCount(1);
  });

  // T3-09：锚定浮层有 Trigger，焦点归还由 Kobalte 的 ButtonRoot 默认行为负责；
  // 这里不自建第二套 focus 逻辑，所以用「ESC 关闭 -> 焦点回到触发按钮」反证。
  test('Popconfirm ESC 关闭后焦点归还触发元素', async ({ page }) => {
    await page.goto('/components/popconfirm/placement?standalone=1');
    const trigger = page.getByRole('button', { name: '归档计划' });
    const bubble = page.locator('[data-scui-role="popconfirm"]');
    await trigger.click();
    await expect(bubble).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(bubble).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  // T3-09：十二向里的四向切换必须同时改属性与真实位置；只改属性而样式 /
  // 定位引擎没接上会让 flip 失效，面板被裁到视口外。
  test('Popconfirm 四向切换与 flip 不越界', async ({ page }) => {
    await page.goto('/components/popconfirm/placement?standalone=1');
    const trigger = page.getByRole('button', { name: '归档计划' });
    const bubble = page.locator('[data-scui-role="popconfirm"]');

    for (const side of ['top', 'bottom', 'left', 'right']) {
      await page.getByRole('button', { name: side, exact: true }).click();
      await trigger.click();
      await expect(bubble).toBeVisible();
      await expect(bubble).toHaveAttribute('data-scui-anchor', side);
      const box = await bubble.boundingBox();
      const viewport = page.viewportSize();
      expect(box).not.toBeNull();
      expect(box?.x ?? -1, `${side} 不应越出左边缘`).toBeGreaterThanOrEqual(-1);
      expect(box?.y ?? -1, `${side} 不应越出上边缘`).toBeGreaterThanOrEqual(-1);
      expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual((viewport?.width ?? 1280) + 2);
      await page.keyboard.press('Escape');
      await expect(bubble).toHaveCount(0);
    }
  });

  // T3-10：Card 的四块结构 + 加载态。只断言 data-scui-loading 会漏掉「骨架没接上」，
  // 所以同时验 Skeleton 角色真的出现在 body 里、children 真的被换掉；再用
  // boundingBox 量切换前后的卡片高度差 ≤ 2px，把「加载不抖动」变成实测而非文案。
  test('Card 结构缺席规则与加载态组合 Skeleton 不抖动', async ({ page }) => {
    await page.goto('/components/card/basic?standalone=1');
    await expect(page.locator('[data-scui-role="card"]')).toHaveCount(3);
    await expect(page.locator('[data-scui-role="card-cover"]')).toHaveCount(0);
    await expect(page.locator('[data-scui-role="card-header"]')).toHaveCount(2);
    await expect(page.locator('[data-scui-role="card-extra"]')).toHaveCount(1);

    await page.goto('/components/card/cover?standalone=1');
    await expect(page.locator('[data-scui-role="card-cover"]')).toHaveCount(2);
    await expect(page.locator('[data-scui-role="card-header"]')).toHaveCount(1);

    await page.goto('/components/card/loading?standalone=1');
    const card = page.getByTestId('card-loading-target');
    await expect(card).toHaveAttribute('data-scui-loading', '');
    await expect(card.locator('[data-scui-role="skeleton"]')).toHaveCount(1);
    await expect(card.locator('[data-scui-role="skeleton-line"]')).toHaveCount(3);
    const loadingBox = await card.boundingBox();

    await page.getByRole('button', { name: '切换加载状态' }).click();
    await expect(page.getByTestId('card-loading-log')).toHaveText('当前状态：已加载');
    expect(await card.getAttribute('data-scui-loading')).toBeNull();
    await expect(card.locator('[data-scui-role="skeleton"]')).toHaveCount(0);
    await expect(card).toContainText('第一行：主通风机 2 台');
    const loadedBox = await card.boundingBox();
    expect(
      Math.abs((loadingBox?.height ?? 0) - (loadedBox?.height ?? 0)),
      '加载态与正文态卡片高度应一致',
    ).toBeLessThanOrEqual(2);
  });

  // T3-10：375px 只做「不溢出、不截断关键信息」冒烟（docs/06 §5.3）。
  test('Card 封面与操作区在 375px 不横向溢出', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/components/card/cover?standalone=1');
    // 等 Demo 宿主挂载后再数卡片：goto 只等 navigation，SPA 异步挂载时 count() 会拿到 0。
    await expect(page.getByTestId('demo-root')).toBeVisible();
    const cards = page.locator('[data-scui-role="card"]');
    await expect(cards.first()).toBeVisible();
    const count = await cards.count();
    expect(count).toBeGreaterThan(0);
    for (let index = 0; index < count; index += 1) {
      const box = await cards.nth(index).boundingBox();
      expect(box?.x ?? -1).toBeGreaterThanOrEqual(-1);
      expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(376);
    }
  });

  // T3-10：五档颜色必须同时改属性与真实配色；只改属性而样式没接上是死代码。
  // bordered 用 computed style 验「开=accent 实色、关=transparent」，并验恒占 1px。
  test('Tag 五档配色与边框开关在真实样式上生效', async ({ page }) => {
    await page.goto('/components/tag/bordered?standalone=1');
    const colors = ['primary', 'neutral', 'success', 'warning', 'danger'];
    const backgrounds: string[] = [];
    for (const color of colors) {
      const on = page.getByTestId(`tag-on-${color}`);
      const off = page.getByTestId(`tag-off-${color}`);
      await expect(on).toHaveAttribute('data-scui-color', color);
      await expect(on).toHaveAttribute('data-scui-bordered', '');
      await expect(off).toHaveAttribute('data-scui-color', color);
      expect(await off.getAttribute('data-scui-bordered')).toBeNull();
      backgrounds.push(await off.evaluate((element) => getComputedStyle(element).backgroundColor));
    }
    expect(new Set(backgrounds).size, '五档配色应产生不同的浅色背景').toBeGreaterThanOrEqual(4);

    const onBorder = await page
      .getByTestId('tag-on-primary')
      .evaluate((element) => getComputedStyle(element).borderTopColor);
    const offBorder = await page
      .getByTestId('tag-off-primary')
      .evaluate((element) => getComputedStyle(element).borderTopColor);
    expect(onBorder).not.toBe(offBorder);
    expect(offBorder).toMatch(/rgba\(0, 0, 0, 0\)|transparent/);
    const width = await page
      .getByTestId('tag-off-primary')
      .evaluate((element) => getComputedStyle(element).borderTopWidth);
    expect(width).toBe('1px');
  });

  // T3-10：可关闭既要点击路径也要键盘路径，并且关闭按钮恒带可读名称。
  test('Tag 可关闭：点击与 Enter 两条路径都只计一次', async ({ page }) => {
    await page.goto('/components/tag/closable?standalone=1');
    await expect(page.locator('[data-scui-role="tag"]')).toHaveCount(4);
    await expect(page.locator('[data-scui-role="tag-close"]')).toHaveCount(3);

    await page.locator('[data-scui-role="tag-close"]').first().click();
    await expect(page.getByTestId('tag-close-count')).toHaveText('累计关闭 1 次');
    await expect(page.locator('[data-scui-role="tag"]')).toHaveCount(3);

    const keyboardTarget = page.getByRole('button', { name: '移除已通过标签' });
    await keyboardTarget.focus();
    await expect(keyboardTarget).toBeFocused();
    expect(await keyboardTarget.getAttribute('aria-label')).toBe('移除已通过标签');
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('tag-close-count')).toHaveText('累计关闭 2 次');
    await expect(page.locator('[data-scui-role="tag"]')).toHaveCount(2);
  });

  // T3-11：线型 / 卡片不能只验属性，要量真实样式；切换按钮再验属性与外观同步。
  test('Tabs 线型与卡片两档在真实样式上生效', async ({ page }) => {
    await page.goto('/components/tabs/variant?standalone=1');
    const line = page.getByTestId('tabs-line');
    const card = page.getByTestId('tabs-card');
    await expect(line).toHaveAttribute('data-scui-variant', 'line');
    await expect(card).toHaveAttribute('data-scui-variant', 'card');

    const lineTab = line.locator('[data-scui-role="tabs-tab"]').first();
    const cardTab = card.locator('[data-scui-role="tabs-tab"]').first();
    expect(await lineTab.evaluate((element) => getComputedStyle(element).borderBlockEndWidth)).toBe(
      '2px',
    );
    const cardBackground = await cardTab.evaluate(
      (element) => getComputedStyle(element).backgroundColor,
    );
    expect(cardBackground).not.toMatch(/rgba\(0, 0, 0, 0\)|transparent/);
    const activeColor = await lineTab.evaluate((element) => getComputedStyle(element).color);
    const inactiveColor = await line
      .locator('[data-scui-role="tabs-tab"]')
      .nth(1)
      .evaluate((element) => getComputedStyle(element).color);
    expect(activeColor).not.toBe(inactiveColor);
    // 线型的激活态不能只是蓝字：底部 2px 实色条必须真的换色。
    const activeBorder = await lineTab.evaluate(
      (element) => getComputedStyle(element).borderBlockEndColor,
    );
    const inactiveBorder = await line
      .locator('[data-scui-role="tabs-tab"]')
      .nth(1)
      .evaluate((element) => getComputedStyle(element).borderBlockEndColor);
    expect(activeBorder).not.toBe(inactiveBorder);
    expect(inactiveBorder).toMatch(/rgba\(0, 0, 0, 0\)|transparent/);

    await page.getByRole('button', { name: '切换样式' }).click();
    await expect(page.getByTestId('tabs-variant-log')).toHaveText('当前样式：卡片');
    await expect(page.locator('[data-testid="tabs-line"]')).toHaveAttribute(
      'data-scui-variant',
      'line',
    );
  });

  // T3-11：方向键 / Home / End 全部由 Kobalte 原语处理，组件层零键盘代码。
  test('Tabs 键盘导航：方向键与 Home / End 切换激活项', async ({ page }) => {
    await page.goto('/components/tabs/basic?standalone=1');
    const root = page.getByTestId('tabs-basic-root');
    const first = root.getByRole('tab').first();
    await first.focus();
    await expect(first).toBeFocused();
    expect(await first.evaluate((element) => getComputedStyle(element).outlineStyle)).not.toBe(
      'none',
    );

    await page.keyboard.press('ArrowRight');
    await expect(page.getByTestId('tabs-active-log')).toHaveText('当前标签：detail');
    await expect(root.getByRole('tab').nth(1)).toHaveAttribute('aria-selected', 'true');

    await page.keyboard.press('End');
    await expect(page.getByTestId('tabs-active-log')).toHaveText('当前标签：audit');
    await expect(root.getByRole('tab').nth(3)).toBeDisabled();

    await page.keyboard.press('Home');
    await expect(page.getByTestId('tabs-active-log')).toHaveText('当前标签：plan');
  });

  // T3-11：懒加载要验「未激活 panel 的内容节点根本没进 DOM」，不是只验属性。
  test('Tabs 懒加载：默认只挂载激活 panel，lazy=false 全挂载且 hidden', async ({ page }) => {
    await page.goto('/components/tabs/lazy?standalone=1');
    const lazy = page.getByTestId('tabs-lazy-on');
    const eager = page.getByTestId('tabs-lazy-off');

    await expect(lazy.locator('[data-testid="tabs-lazy-lazy-first"]')).toHaveCount(1);
    await expect(lazy.locator('[data-testid="tabs-lazy-lazy-second"]')).toHaveCount(0);
    await expect(lazy.locator('[data-testid="tabs-lazy-lazy-third"]')).toHaveCount(0);

    await lazy.getByRole('tab', { name: '第二页' }).click();
    await expect(lazy.locator('[data-testid="tabs-lazy-lazy-second"]')).toHaveCount(1);
    await expect(lazy.locator('[data-testid="tabs-lazy-lazy-first"]')).toHaveCount(0);

    await expect(eager.locator('[data-scui-role="tabs-panel"]')).toHaveCount(3);
    await expect(eager.locator('[data-scui-role="tabs-panel"][hidden]')).toHaveCount(2);
    await expect(eager.locator('[data-testid="tabs-lazy-eager-third"]')).toBeHidden();
  });

  // T3-11：受控 value 锁定时点击只发 onChange，DOM 必须由调用方回弹。
  test('Tabs 受控 value：点击只通知、激活态不自行回弹', async ({ page }) => {
    await page.goto('/components/tabs/basic?standalone=1');
    const locked = page.getByTestId('tabs-locked');
    const first = locked.getByRole('tab').first();
    const second = locked.getByRole('tab', { name: '明细清单' });
    await expect(first).toHaveAttribute('data-scui-current', '');
    await second.click();
    await expect(page.getByTestId('tabs-controlled-log')).toHaveText('收到 detail，DOM 不回弹');
    await expect(first).toHaveAttribute('data-scui-current', '');
    expect(await second.getAttribute('data-scui-current')).toBeNull();
    await expect(locked.locator('[data-testid="tabs-panel-plan"]')).toHaveCount(1);
  });

  // T3-11：column / span / bordered 都要量真实布局，避免「属性改了样式没接上」。
  test('Descriptions 三档列数、跨列与边框在真实样式上生效', async ({ page }) => {
    await page.goto('/components/descriptions/column?standalone=1');
    const target = page.getByTestId('descriptions-column-target');
    const list = target.locator('[data-scui-role="descriptions-list"]');
    await expect(target).toHaveAttribute('data-scui-column', '2');
    const twoColumns = await list.evaluate(
      (element) => getComputedStyle(element).gridTemplateColumns.split(' ').length,
    );
    expect(twoColumns).toBe(2);

    await page.getByRole('button', { name: '三列' }).click();
    await expect(page.getByTestId('descriptions-column-log')).toHaveText('当前列数：3');
    await expect(target).toHaveAttribute('data-scui-column', '3');
    const threeColumns = await list.evaluate(
      (element) => getComputedStyle(element).gridTemplateColumns.split(' ').length,
    );
    expect(threeColumns).toBe(3);
    await expect(target.locator('[data-scui-role="descriptions-label"]').first()).toBeVisible();

    await page.goto('/components/descriptions/basic?standalone=1');
    await expect(
      page.getByTestId('descriptions-basic').locator('[data-scui-span="2"]'),
    ).toHaveCount(1);

    await page.goto('/components/descriptions/bordered?standalone=1');
    const bordered = page.getByTestId('descriptions-bordered-target');
    await expect(bordered).toHaveAttribute('data-scui-bordered', '');
    const item = bordered.locator('[data-scui-role="descriptions-item"]').first();
    expect(await item.evaluate((element) => getComputedStyle(element).borderTopWidth)).toBe('1px');
    await page.getByRole('button', { name: '切换边框' }).click();
    expect(await bordered.getAttribute('data-scui-bordered')).toBeNull();
  });

  // T3-11：375px 只做「不溢出、不截断关键信息」冒烟（docs/06 §5.3）。
  test('Tabs 与 Descriptions 在 375px 不横向溢出', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    for (const path of [
      '/components/tabs/variant?standalone=1',
      '/components/descriptions/column?standalone=1',
    ]) {
      await page.goto(path);
      const roots = page.locator('[data-scui-role="tabs"], [data-scui-role="descriptions"]');
      // count() 不等待挂载：goto 刚返回时 Solid 可能还没把组件插进 DOM。
      await expect(roots.first()).toBeVisible();
      const count = await roots.count();
      expect(count).toBeGreaterThan(0);
      for (let index = 0; index < count; index += 1) {
        const box = await roots.nth(index).boundingBox();
        expect(box?.x ?? -1).toBeGreaterThanOrEqual(-1);
        expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(376);
      }
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth, `${path} 不应出现横向滚动`).toBeLessThanOrEqual(376);
    }
  });

  // T2-09：真实表单页（新增 / 编辑）是 §4.1 的验收项。`demoPath()` 在 T2-13
  // 扩面前只截每个 slug 的 basic，因此这条用例直接 goto 该 Demo 的独立页，
  // 用真实浏览器把「载入编辑 → 改值 → 提交校验 → 切回新增」整链跑一遍。
  test('真实表单页：新增 → 编辑 → 修改 → 提交 → 切回新增 端到端', async ({ page }) => {
    await page.goto('/components/form/real-form?standalone=1');
    const mode = page.getByTestId('real-form-mode');
    const name = page.getByTestId('real-form-name');
    const result = page.getByTestId('real-form-result');
    const cityTrigger = page.locator(
      '[data-scui-field="city"] [data-scui-primitive="select-trigger"]',
    );

    await expect(mode).toHaveText('新增');
    await expect(name).toHaveValue('');
    await expect(cityTrigger).toContainText('请选择城市');

    // 空表单提交：必填校验挂出错误文案，结果回显失败原因。
    await page.getByTestId('real-form-submit').click();
    await expect(
      page.locator('[data-scui-field="name"] [data-scui-role="field-error"]'),
    ).toHaveText('请输入姓名');
    await expect(result).toContainText('失败');

    // 载入既有记录：七类控件都由同一条 useForm 实例驱动出编辑值。
    await page.getByTestId('real-form-edit').click();
    await expect(mode).toHaveText('编辑');
    await expect(name).toHaveValue('张三');
    await expect(cityTrigger).toContainText('邯郸');
    await expect(page.locator('[data-scui-field="age"] input')).toHaveValue('32');
    await expect(page.locator('[data-scui-field="bio"] textarea')).toHaveValue(
      '负责设备维检计划的前端开发。',
    );
    await expect(page.locator('[data-scui-field="enabled"] input')).toBeChecked();
    await expect(page.locator('[data-scui-field="agree"] input')).toBeChecked();

    // 改名后提交：校验通过，快照回显新值。
    await name.fill('李四');
    await page.getByTestId('real-form-submit').click();
    await expect(result).toContainText('通过');
    await expect(result).toContainText('李四');
    await expect(
      page.locator('[data-scui-field="name"] [data-scui-role="field-error"]'),
    ).toHaveCount(0);

    // resetFields 回到底稿：控件与快照一起清空。
    await page.getByTestId('real-form-create').click();
    await expect(mode).toHaveText('新增');
    await expect(name).toHaveValue('');
    await expect(cityTrigger).toContainText('请选择城市');
  });

  // T2-10：日历只在 open 时挂载，basic 静态扫描看不到它，交互路径单独钉住。
  test('DatePicker 日历：点格取值、方向键移动、Esc 关闭', async ({ page }) => {
    await page.goto(demoPath('date-picker'));
    // input 的 role 是 combobox（可编辑 combobox + dialog 弹层），不是 textbox。
    const input = page.getByRole('combobox', { name: '入职日期（非受控）' });
    const calendar = page.locator('[data-scui-role="calendar"]');
    await expect(input).toHaveValue('2026-03-15');

    await input.click();
    await expect(calendar).toBeVisible();
    await expect(calendar.locator('button[data-scui-day]')).toHaveCount(42);

    await page.locator('button[data-scui-day="2026-03-20"]').click();
    await expect(input).toHaveValue('2026-03-20');
    await expect(calendar).toHaveCount(0);

    await input.click();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await expect(input).toHaveValue('2026-03-21');

    await input.click();
    await expect(calendar).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(calendar).toHaveCount(0);
  });

  // T2-11：区间控件的两段落点与 hover 预览只能在真实指针下验 —— jsdom 没有布局，
  // `pointerenter` 只能手动派发，这里补一条真实浏览器链路。
  test('RangePicker 区间：两段落点、悬停预览、Tab 交接焦点', async ({ page }) => {
    await page.goto(demoPath('range-picker'));
    const group = page.getByRole('group', { name: '出差日期范围' });
    const start = group.getByRole('combobox', { name: '开始日期' });
    const end = group.getByRole('combobox', { name: '结束日期' });
    const calendar = group.locator('[data-scui-role="range-calendar"]');

    await expect(start).toHaveValue('2026-03-10');
    await expect(end).toHaveValue('2026-03-20');

    await start.click();
    await expect(calendar).toBeVisible();
    await expect(calendar.locator('button[data-scui-day]')).toHaveCount(42);

    // 起点 → 悬停预览 → 终点：中间格必须出现区间标记，终点落点后弹层关闭
    await group.locator('button[data-scui-day="2026-03-12"]').click();
    await group.locator('button[data-scui-day="2026-03-18"]').hover();
    await expect(group.locator('button[data-scui-day="2026-03-15"]')).toHaveAttribute(
      'data-scui-in-range',
      '',
    );

    await group.locator('button[data-scui-day="2026-03-18"]').click();
    await expect(start).toHaveValue('2026-03-12');
    await expect(end).toHaveValue('2026-03-18');
    await expect(calendar).toHaveCount(0);

    // 焦点管理：弹层内 Tab 把焦点交给终点输入框，弹层保持展开；Esc 才关闭
    await start.click();
    await expect(calendar).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(end).toBeFocused();
    await expect(calendar).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(calendar).toHaveCount(0);
  });
});

test.describe('TimePicker 时间选择（T4-13）', () => {
  test('时间列真实点击写值，确定收起且值仍是 24 小时制', async ({ page }) => {
    await page.goto('/components/time-picker/basic?standalone=1');
    const group = page
      .locator('[data-scui-role="time-picker"]')
      .filter({ has: page.getByRole('combobox', { name: '会议时间（受控）' }) });
    const input = group.getByRole('combobox');
    await expect(input).toHaveValue('09:30');

    await input.click();
    const panel = page.getByRole('dialog', { name: '选择时间' });
    await expect(panel).toBeVisible();
    await panel.locator('[data-scui-time-unit="minute"] [data-scui-index="45"]').click();
    await expect(input).toHaveValue('09:45');
    await expect(panel).toBeVisible();

    await panel.getByRole('button', { name: '确定' }).click();
    await expect(panel).toHaveCount(0);
  });

  test('12 小时制多一列时段，显示上午/下午而值不变', async ({ page }) => {
    await page.goto('/components/time-picker/format?standalone=1');
    const input = page.getByRole('combobox', { name: '12 小时制', exact: true });
    await expect(input).toHaveValue('下午 02:05');

    await input.click();
    const panel = page.getByRole('dialog', { name: '选择时间' });
    await expect(panel.locator('[data-scui-time-unit="meridiem"]')).toBeVisible();
    await expect(panel.locator('[data-scui-time-unit="hour"]')).toBeVisible();
    await expect(panel.locator('[data-scui-time-unit="second"]')).toHaveCount(0);
  });

  test('DatePicker showTime 选日期不收起，确定后落完整日期时间值', async ({ page }) => {
    await page.goto('/components/date-picker/basic?standalone=1');
    // showTime 用例不在 basic Demo，走 format Demo 的受控实例
    await page.goto('/components/date-picker/format?standalone=1');
    const input = page.getByRole('combobox', { name: '日期时间' }).first();
    await expect(input).toBeVisible();

    await input.click();
    const popup = page.locator('[data-scui-role="calendar-popup"]');
    await expect(popup).toBeVisible();
    await expect(popup.locator('[data-scui-role="time-panel"]')).toBeVisible();

    await popup.locator('button[data-scui-day="2026-03-20"]').click();
    await expect(popup).toBeVisible();
    await popup.locator('[data-scui-role="date-ok"]').click();
    await expect(popup).toHaveCount(0);
  });
});

test.describe('A11y 链：axe 扫描', () => {
  // T3-07：弹层是 Portal 到 body 的，普通 Demo 页面在关闭态扫不到它。
  // open-state Demo 首屏即打开，这条单独点名记录「弹层态 axe 0」这一验收项，
  // 同时覆盖 aria-modal / aria-labelledby / 焦点陷阱里的控件组合。
  test('Modal 打开态无 serious / critical 违规', async ({ page }) => {
    await page.goto('/components/modal/open-state?standalone=1');
    await expect(page.getByRole('dialog', { name: '打开态视觉基线' })).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
      .analyze();
    const serious = results.violations.filter(
      (violation) => violation.impact === 'serious' || violation.impact === 'critical',
    );
    console.log(
      `[axe] modal/open: ${results.violations.length} violations ${results.violations
        .map((violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`)
        .join(', ')}`,
    );
    for (const violation of serious) {
      for (const node of violation.nodes.slice(0, 4)) {
        const reason = (node.failureSummary ?? '').replaceAll('\n', ' ').slice(0, 200);
        console.log(`[axe]   ${violation.id} ${JSON.stringify(node.target)} :: ${reason}`);
      }
    }
    expect(
      serious.map((violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`),
    ).toEqual([]);
  });

  // T3-08：Drawer 弹层同样 Portal 到 body，关闭态的 Demo 扫不到它。
  // open-state Demo 首屏即打开，这条单独点名「贴边弹层态 axe 0」验收项，
  // 同时覆盖 aria-modal / aria-labelledby / 焦点陷阱里的控件组合。
  test('Drawer 打开态无 serious / critical 违规', async ({ page }) => {
    await page.goto('/components/drawer/open-state?standalone=1');
    await expect(page.getByRole('dialog', { name: '打开态视觉基线' })).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
      .analyze();
    const serious = results.violations.filter(
      (violation) => violation.impact === 'serious' || violation.impact === 'critical',
    );
    console.log(
      `[axe] drawer/open: ${results.violations.length} violations ${results.violations
        .map((violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`)
        .join(', ')}`,
    );
    for (const violation of serious) {
      for (const node of violation.nodes.slice(0, 4)) {
        const reason = (node.failureSummary ?? '').replaceAll('\n', ' ').slice(0, 200);
        console.log(`[axe]   ${violation.id} ${JSON.stringify(node.target)} :: ${reason}`);
      }
    }
    expect(
      serious.map((violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`),
    ).toEqual([]);
  });

  // T2-13：扫描面从「每组件 basic」扩到「组件 × Demo」。真实表单页
  // （form/real-form）与各组件非首 Demo 都在这条循环里，不再单开用例 ——
  // 单开意味着每新增一个 Demo 就要人肉记得加一条，迟早漏。
  //
  // 2026-11-12（CI 首次红灯）：循环体改为生成**每 Demo 一条用例**。原实现是
  // 「一条用例内 for 循环 53 次 goto + axe」，CI 实测 31.1s > 30s 默认超时，
  // 卡在最后一页 form/layout 上（前 50 页全是 0 violations，不是 a11y 回归，
  // 纯粹是单条用例吃不下 53 页工作量）。生成式展开既保留「不需要人肉加用例」
  // 的性质，又让每条用例独立计时、独立报告失败。
  for (const item of DEMO_CASES) {
    const id = demoCaseId(item);
    test(`axe 扫描：${id} 无 serious / critical 违规`, async ({ page }) => {
      await page.goto(item.path);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
        .analyze();
      const serious = results.violations.filter(
        (violation) => violation.impact === 'serious' || violation.impact === 'critical',
      );
      const summary = results.violations
        .map((violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`)
        .join(', ');
      console.log(`[axe] ${id}: ${results.violations.length} violations ${summary}`);
      for (const violation of serious) {
        for (const node of violation.nodes.slice(0, 4)) {
          const reason = (node.failureSummary ?? '').replaceAll('\n', ' ').slice(0, 200);
          console.log(`[axe]   ${violation.id} ${JSON.stringify(node.target)} :: ${reason}`);
        }
      }
      expect(
        serious.map(
          (violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`,
        ),
        `${id} serious/critical 违规`,
      ).toEqual([]);
    });
  }

  // T2-10：日历弹层同样只在展开时存在，必须在 open 之后单独扫一次
  // （role=grid / gridcell / roving tabindex 的 ARIA 组合才第一次真正参与计算）。
  test('DatePicker 展开日历后无 serious / critical 违规', async ({ page }) => {
    await page.goto(demoPath('date-picker'));
    await page.getByRole('combobox', { name: '入职日期（非受控）' }).click();
    await expect(page.locator('[data-scui-role="calendar"]')).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
      .analyze();
    const serious = results.violations.filter(
      (violation) => violation.impact === 'serious' || violation.impact === 'critical',
    );
    console.log(
      `[axe] date-picker/open: ${results.violations.length} violations ${results.violations
        .map((violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`)
        .join(', ')}`,
    );
    for (const violation of serious) {
      for (const node of violation.nodes.slice(0, 4)) {
        const reason = (node.failureSummary ?? '').replaceAll('\n', ' ').slice(0, 200);
        console.log(`[axe]   ${violation.id} ${JSON.stringify(node.target)} :: ${reason}`);
      }
    }
    expect(
      serious.map((violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`),
    ).toEqual([]);
  });

  // T2-11：区间弹层里多了「两个 combobox 指向同一 dialog」与「区间三态格子」，
  // 单独在展开态扫一次（静态扫描时弹层根本不存在）。
  test('RangePicker 展开日历后无 serious / critical 违规', async ({ page }) => {
    await page.goto(demoPath('range-picker'));
    await page
      .getByRole('group', { name: '出差日期范围' })
      .getByRole('combobox', { name: '开始日期' })
      .click();
    await expect(page.locator('[data-scui-role="range-calendar"]')).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
      .analyze();
    const serious = results.violations.filter(
      (violation) => violation.impact === 'serious' || violation.impact === 'critical',
    );
    console.log(
      `[axe] range-picker/open: ${results.violations.length} violations ${results.violations
        .map((violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`)
        .join(', ')}`,
    );
    for (const violation of serious) {
      for (const node of violation.nodes.slice(0, 4)) {
        const reason = (node.failureSummary ?? '').replaceAll('\n', ' ').slice(0, 200);
        console.log(`[axe]   ${violation.id} ${JSON.stringify(node.target)} :: ${reason}`);
      }
    }
    expect(
      serious.map((violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`),
    ).toEqual([]);
  });

  // T3-09：Alert 是内联反馈，四色边框 + 图标 + 关闭按钮同处一页，
  // 单独点名「静态页内反馈 axe 0 serious / critical」。
  test('Alert 四种类型无 serious / critical 违规', async ({ page }) => {
    await page.goto('/components/alert/basic?standalone=1');
    await expect(page.locator('[data-scui-role="alert"]')).toHaveCount(4);

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
      .analyze();
    const serious = results.violations.filter(
      (violation) => violation.impact === 'serious' || violation.impact === 'critical',
    );
    console.log(
      `[axe] alert/basic: ${results.violations.length} violations ${results.violations
        .map((violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`)
        .join(', ')}`,
    );
    for (const violation of serious) {
      for (const node of violation.nodes.slice(0, 4)) {
        const reason = (node.failureSummary ?? '').replaceAll('\n', ' ').slice(0, 200);
        console.log(`[axe]   ${violation.id} ${JSON.stringify(node.target)} :: ${reason}`);
      }
    }
    expect(
      serious.map((violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`),
    ).toEqual([]);
  });

  // T3-09：Tooltip 打开态是 Portal 到 body 的 role="tooltip"，关闭态扫不到它。
  test('Tooltip 打开态无 serious / critical 违规', async ({ page }) => {
    await page.goto('/components/tooltip/open-state?standalone=1');
    await expect(page.getByRole('tooltip')).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
      .analyze();
    const serious = results.violations.filter(
      (violation) => violation.impact === 'serious' || violation.impact === 'critical',
    );
    console.log(
      `[axe] tooltip/open: ${results.violations.length} violations ${results.violations
        .map((violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`)
        .join(', ')}`,
    );
    for (const violation of serious) {
      for (const node of violation.nodes.slice(0, 4)) {
        const reason = (node.failureSummary ?? '').replaceAll('\n', ' ').slice(0, 200);
        console.log(`[axe]   ${violation.id} ${JSON.stringify(node.target)} :: ${reason}`);
      }
    }
    expect(
      serious.map((violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`),
    ).toEqual([]);
  });

  // T3-09：Popconfirm 打开态是 role="dialog" 的气泡，标题 / 描述 / 操作区
  // 都要满足 aria-labelledby / describedby 与按钮对比度。
  test('Popconfirm 打开态无 serious / critical 违规', async ({ page }) => {
    await page.goto('/components/popconfirm/open-state?standalone=1');
    await expect(page.locator('[data-scui-role="popconfirm"]')).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
      .analyze();
    const serious = results.violations.filter(
      (violation) => violation.impact === 'serious' || violation.impact === 'critical',
    );
    console.log(
      `[axe] popconfirm/open: ${results.violations.length} violations ${results.violations
        .map((violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`)
        .join(', ')}`,
    );
    for (const violation of serious) {
      for (const node of violation.nodes.slice(0, 4)) {
        const reason = (node.failureSummary ?? '').replaceAll('\n', ' ').slice(0, 200);
        console.log(`[axe]   ${violation.id} ${JSON.stringify(node.target)} :: ${reason}`);
      }
    }
    expect(
      serious.map((violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`),
    ).toEqual([]);
  });

  // T3-10：Card 加载态里骨架是 aria-busy 的装饰块，封面是无 alt 的装饰渐变，
  // 单独点名验「加载 + 封面同页」不出现 serious / critical。
  test('Card 加载态与封面无 serious / critical 违规', async ({ page }) => {
    await page.goto('/components/card/loading?standalone=1');
    await expect(page.locator('[data-scui-role="skeleton"]')).toHaveCount(1);

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
      .analyze();
    const serious = results.violations.filter(
      (violation) => violation.impact === 'serious' || violation.impact === 'critical',
    );
    console.log(
      `[axe] card/loading: ${results.violations.length} violations ${results.violations
        .map((violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`)
        .join(', ')}`,
    );
    for (const violation of serious) {
      for (const node of violation.nodes.slice(0, 4)) {
        const reason = (node.failureSummary ?? '').replaceAll('\n', ' ').slice(0, 200);
        console.log(`[axe]   ${violation.id} ${JSON.stringify(node.target)} :: ${reason}`);
      }
    }
    expect(
      serious.map((violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`),
    ).toEqual([]);
  });

  // T3-10：五档浅色背景 + 深色文本必须满足对比度；可关闭按钮要有可读名称。
  test('Tag 五档配色与可关闭按钮无 serious / critical 违规', async ({ page }) => {
    await page.goto('/components/tag/closable?standalone=1');
    await expect(page.locator('[data-scui-role="tag-close"]')).toHaveCount(3);

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
      .analyze();
    const serious = results.violations.filter(
      (violation) => violation.impact === 'serious' || violation.impact === 'critical',
    );
    console.log(
      `[axe] tag/closable: ${results.violations.length} violations ${results.violations
        .map((violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`)
        .join(', ')}`,
    );
    for (const violation of serious) {
      for (const node of violation.nodes.slice(0, 4)) {
        const reason = (node.failureSummary ?? '').replaceAll('\n', ' ').slice(0, 200);
        console.log(`[axe]   ${violation.id} ${JSON.stringify(node.target)} :: ${reason}`);
      }
    }
    expect(
      serious.map((violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`),
    ).toEqual([]);
  });

  // T3-11：tablist / tab / tabpanel 与 dl / dt / dd 语义要过 axe；两个组件分开扫，
  // 任一 serious / critical 都直接判红（§4.2「各 ≥3 Demo + axe 0」）。
  test('Tabs 与 Descriptions 无 serious / critical 违规', async ({ page }) => {
    for (const [path, anchor] of [
      ['/components/tabs/basic?standalone=1', 'tabs-basic-root'],
      ['/components/descriptions/basic?standalone=1', 'descriptions-basic'],
    ] as const) {
      await page.goto(path);
      await expect(page.getByTestId(anchor)).toHaveCount(1);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
        .analyze();
      const serious = results.violations.filter(
        (violation) => violation.impact === 'serious' || violation.impact === 'critical',
      );
      console.log(
        `[axe] ${path}: ${results.violations.length} violations ${results.violations
          .map((violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`)
          .join(', ')}`,
      );
      for (const violation of serious) {
        for (const node of violation.nodes.slice(0, 4)) {
          const reason = (node.failureSummary ?? '').replaceAll('\n', ' ').slice(0, 200);
          console.log(`[axe]   ${violation.id} ${JSON.stringify(node.target)} :: ${reason}`);
        }
      }
      expect(
        serious.map(
          (violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`,
        ),
      ).toEqual([]);
    }
  });

  // T3-12：CRUD 列表页组合 Demo 的四条端到端链（§4.2 验收列）。四条都断言
  // 「业务结果 + 操作日志」两处，避免只靠浮层出现/消失的假绿。
  test('CRUD 查询：关键字过滤生效，重置恢复全量', async ({ page }) => {
    await page.goto('/components/table/crud-list?standalone=1');
    const count = page.getByTestId('crud-count');
    const log = page.getByTestId('crud-log');
    await expect(count).toContainText('8 条');
    await page.getByTestId('crud-query-keyword').fill('通风');
    await page.getByTestId('crud-query-submit').click();
    await expect(count).toContainText('1 条');
    await expect(log).toContainText('查询 通风');
    await page.getByTestId('crud-query-reset').click();
    await expect(count).toContainText('8 条');
    await expect(log).toContainText('已重置查询');
  });

  test('CRUD 新增：Modal 校验不通过保持打开，写入后计数与反馈都更新', async ({ page }) => {
    await page.goto('/components/table/crud-list?standalone=1');
    await page.getByTestId('crud-create').click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const save = dialog.getByRole('button', { name: '保存计划' });
    await save.click();
    await expect(page.getByTestId('crud-modal-body')).toContainText('请输入计划名称');
    await expect(dialog).toBeVisible();
    await expect(save).toBeEnabled();
    await page.getByTestId('crud-modal-name').fill('新增测试计划');
    await save.click();
    await expect(dialog).toHaveCount(0);
    await expect(page.getByTestId('crud-count')).toContainText('9 条');
    await expect(page.getByTestId('crud-log')).toContainText('新增 PLAN-09');
  });

  test('CRUD 编辑：回填既有值，保存后表格行同步更新', async ({ page }) => {
    await page.goto('/components/table/crud-list?standalone=1');
    await page.getByTestId('crud-edit-PLAN-01').click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(page.getByTestId('crud-modal-name')).toHaveValue('主井提升机变频改造');
    await page.getByTestId('crud-modal-name').fill('主井提升机变频改造二期');
    await dialog.getByRole('button', { name: '保存计划' }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page.getByTestId('crud-log')).toContainText('编辑 PLAN-01');
    await expect(page.getByTestId('crud-table')).toContainText('主井提升机变频改造二期');
  });

  test('CRUD 删除：Popconfirm 确认后移除行、计数与反馈同步', async ({ page }) => {
    await page.goto('/components/table/crud-list?standalone=1');
    await page
      .getByTestId('crud-actions-PLAN-02')
      .getByRole('button', { name: '删除', exact: true })
      .click();
    const popover = page.locator('[data-scui-role="popconfirm"]');
    await expect(popover).toBeVisible();
    await popover.getByRole('button', { name: '确认删除' }).click();
    await expect(popover).toHaveCount(0);
    await expect(page.getByTestId('crud-count')).toContainText('7 条');
    await expect(page.getByTestId('crud-log')).toContainText('删除 PLAN-02');
    await expect(page.getByTestId('crud-actions-PLAN-02')).toHaveCount(0);
  });

  // 组合页的 axe 要扫两态：列表初始态 + Modal 打开态（弹层里的表单 label / 焦点）。
  test('CRUD 列表页无 serious / critical 违规', async ({ page }) => {
    const seriousOf = async () => {
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
        .analyze();
      return results.violations
        .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
        .map((violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`);
    };
    await page.goto('/components/table/crud-list?standalone=1');
    await expect(page.getByTestId('crud-table')).toBeVisible();
    expect(await seriousOf()).toEqual([]);
    await page.getByTestId('crud-create').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    expect(await seriousOf()).toEqual([]);
  });
});

test.describe('T3-13 Upload：上传 / 删除 / 取消 / 重试 / 表单接入', () => {
  const uploadFile = async (page: Page, name: string): Promise<void> => {
    await page.locator('[data-testid="upload-progress"] input[type="file"]').setInputFiles({
      name,
      mimeType: 'application/pdf',
      buffer: Buffer.from('solid-craft upload demo'),
    });
  };

  test('Upload 受控：点击删除只发事件，列表不自行回弹', async ({ page }) => {
    await page.goto('/components/upload/basic?standalone=1');
    const controlled = page.getByTestId('upload-controlled');
    await expect(controlled.locator('[data-scui-role="upload-item"]')).toHaveCount(1);
    await controlled.locator('[data-scui-role="upload-remove"]').click();
    await expect(page.getByTestId('upload-basic-log')).toContainText('受控收到 0 项');
    await expect(controlled.locator('[data-scui-role="upload-item"]')).toHaveCount(1);
  });

  test('Upload 进度：customRequest 回调把状态推到 done', async ({ page }) => {
    await page.goto('/components/upload/progress?standalone=1');
    await uploadFile(page, 'progress-new.pdf');
    const item = page
      .locator('[data-testid="upload-progress"] [data-scui-role="upload-item"]')
      .filter({ hasText: 'progress-new.pdf' });
    await expect(item).toHaveAttribute('data-scui-status', 'uploading');
    await expect(item.locator('[data-scui-role="upload-progress"]')).toBeVisible();
    await expect(page.getByTestId('upload-progress-log')).toContainText('上传完成');
    await expect(item).toHaveAttribute('data-scui-status', 'done');
  });

  test('Upload 失败与重试：error 项点重试重跑同一条链路', async ({ page }) => {
    await page.goto('/components/upload/progress?standalone=1');
    await page.getByTestId('upload-fail-toggle').check();
    await uploadFile(page, 'retry-me.pdf');
    const item = page
      .locator('[data-testid="upload-progress"] [data-scui-role="upload-item"]')
      .filter({ hasText: 'retry-me.pdf' });
    await expect(item).toHaveAttribute('data-scui-status', 'error');
    await expect(item.locator('[data-scui-role="upload-error"]')).toContainText('模拟服务端失败');
    await page.getByTestId('upload-fail-toggle').uncheck();
    await item.locator('[data-scui-role="upload-retry"]').click();
    await expect(item).toHaveAttribute('data-scui-status', 'uploading');
    await expect(page.getByTestId('upload-progress-log')).toContainText('上传完成');
    await expect(item).toHaveAttribute('data-scui-status', 'done');
  });

  test('Upload 取消与删除：abort 后转 error，删除真的移除列表项', async ({ page }) => {
    await page.goto('/components/upload/progress?standalone=1');
    await uploadFile(page, 'cancel-me.pdf');
    const item = page
      .locator('[data-testid="upload-progress"] [data-scui-role="upload-item"]')
      .filter({ hasText: 'cancel-me.pdf' });
    await item.locator('[data-scui-role="upload-cancel"]').click();
    await expect(item).toHaveAttribute('data-scui-status', 'error');
    await expect(item.locator('[data-scui-role="upload-error"]')).toContainText('已取消');
    await item.locator('[data-scui-role="upload-remove"]').click();
    await expect(item).toHaveCount(0);
  });

  test('Upload 表单接入：提交拿到 fileList，删空后必填校验生效', async ({ page }) => {
    await page.goto('/components/upload/form?standalone=1');
    const control = page.getByTestId('upload-form-control');
    await expect(control.locator('[data-scui-role="upload-item"]')).toHaveCount(2);
    await page.getByTestId('upload-form-submit').click();
    await expect(page.getByTestId('upload-form-result')).toContainText('提交成功：2 个附件');
    await control.locator('[data-scui-role="upload-remove"]').first().click();
    await page.getByTestId('upload-form-submit').click();
    await expect(page.getByTestId('upload-form-result')).toContainText('提交成功：1 个附件');
    await control.locator('[data-scui-role="upload-remove"]').first().click();
    await page.getByTestId('upload-form-submit').click();
    await expect(page.locator('[data-scui-role="field-error"]')).toContainText(
      '请至少上传一个附件',
    );
  });

  test('Upload 三个 Demo 无 serious / critical 违规', async ({ page }) => {
    const seriousOf = async () => {
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
        .analyze();
      return results.violations
        .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
        .map((violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`);
    };
    for (const slug of ['basic', 'progress', 'form']) {
      await page.goto(`/components/upload/${slug}?standalone=1`);
      await expect(page.locator('[data-scui-role="upload"]').first()).toBeVisible();
      expect(await seriousOf()).toEqual([]);
    }
  });

  test('文档站普通页面保留组件动画，只有 ?standalone=1 截图宿主禁动画（T4-14）', async ({
    page,
  }) => {
    // 全局 use.reducedMotion = 'reduce' 会让组件库自己的 reduce 分支关掉动画；
    // 这里覆盖成 no-preference，专门验证文档站的 CSS 作用域没有误伤。
    await page.emulateMedia({ reducedMotion: 'no-preference' });

    await page.goto('/components/spin');
    const normal = page.locator('.scui-spin__indicator').first();
    await expect(normal).toBeVisible();
    const normalAnim = await normal.evaluate((el) => getComputedStyle(el).animationName);
    const normalDuration = await normal.evaluate((el) => getComputedStyle(el).animationDuration);
    expect(normalAnim).toBe('scui-spin-rotate');
    expect(normalDuration).toBe('0.8s');

    // 负向实证：把旧写法注回来，确认断言钉的是真链路而不是恰好没被覆盖。
    await page.addStyleTag({ content: '* { animation: none !important; }' });
    expect(await normal.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
    await page.reload();
    const restored = page.locator('.scui-spin__indicator').first();
    expect(await restored.evaluate((el) => getComputedStyle(el).animationName)).toBe(
      'scui-spin-rotate',
    );

    await page.goto('/components/spin/basic?standalone=1');
    const shot = page.locator('.scui-spin__indicator').first();
    await expect(shot).toBeVisible();
    expect(await shot.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  });

  test('/llms 说明页可达，静态产物链接走原生 a 不被 SPA 拦截（T4-15）', async ({
    page,
    request,
  }) => {
    await page.goto('/llms');
    const doc = page.getByTestId('page-llms');
    await expect(doc).toBeVisible();
    await expect(doc.locator('h1')).toHaveText('llms.txt');

    const nav = page.locator('.docs-sider a[href="/llms"]');
    await expect(nav).toBeVisible();
    await expect(nav).toHaveClass(/is-active/);

    for (const href of ['/llms.txt', '/llms-full.txt', '/llms/manifest.json']) {
      // Solid Router 全局拦截同源 a，rel=external 是官方豁免；丢了就落到 SPA NotFound。
      await expect(doc.locator(`a[href="${href}"][rel="external"]`)).toHaveCount(1);
      const response = await request.get(href);
      expect(response.status(), href).toBe(200);
      expect(response.headers()['content-type'] ?? '', href).not.toContain('text/html');
    }

    // 真实点击：若误用路由 A，URL 会变但落到 SPA NotFound；原生 a 才拿到纯文本正文。
    await doc.locator('a[href="/llms.txt"]').click();
    await expect(page).toHaveURL(/\/llms\.txt$/);
    const body = await page.evaluate(() => document.body.innerText.slice(0, 200));
    expect(body).toContain('# solid-craft-ui');
  });

  test('/icons 图标全量列表：搜索 / 分类 / 点击复制（T4-18）', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/icons');
    const gallery = page.getByTestId('page-icons');
    await expect(gallery).toBeVisible();
    await expect(gallery.locator('h1')).toHaveText('图标 Icon');
    // icons.json 按需动态加载（1.6 MB），等网格渲染出来再断言数量。
    await expect(page.locator('[data-testid^="icon-item-"]').first()).toBeVisible({
      timeout: 10000,
    });

    // 全量渲染：2024 实体 / 2317 名字 / 16 分类（数据来自 solid-craft-icons 清单）。
    await expect(page.getByTestId('icon-count')).toHaveText('2024 个图标');
    await expect(page.locator('[data-testid^="icon-item-"]')).toHaveCount(2024);
    await expect(page.locator('.docs-icons-cat')).toHaveCount(16);
    const lead = await gallery.locator('.docs-lead').innerText();
    expect(lead).toContain('2024 个实体');
    expect(lead).toContain('2317 个名字');

    // 搜索：名称 + 别名都能命中（circle-check 命中本体与含该串的图标）。
    const search = page.getByTestId('icon-search');
    await search.fill('circle-check');
    await expect(page.getByTestId('icon-count')).toContainText('个图标');
    expect(await page.locator('[data-testid^="icon-item-"]').count()).toBeGreaterThanOrEqual(1);
    await expect(page.getByTestId('icon-item-circle-check')).toBeVisible();

    // 分类：箭头组只显示 arrow-* 图标。
    await search.fill('');
    await page.getByTestId('icon-cat-arrows').click();
    await expect(page.getByTestId('icon-cat-arrows')).toHaveAttribute('data-active', 'true');
    const firstItem = page.locator('[data-testid^="icon-item-"]').first();
    expect(await firstItem.getAttribute('data-testid')).toContain('arrow-');

    // 点击复制：写入剪贴板的是真实 import 语句，卡片给短暂成功态。
    await firstItem.click();
    await expect(firstItem).toHaveAttribute('data-copied', '1');
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toMatch(/^import \{ \w+ \} from 'solid-craft-icons';$/);

    // 双向文档引用：图标页 → 组件文档，组件文档 → 图标页（T4-18 交叉引用）。
    const toComponent = page.getByTestId('icon-xref-component').locator('a');
    await expect(toComponent).toHaveAttribute('href', '/components/icon');
    await toComponent.click();
    await expect(page).toHaveURL(/\/components\/icon$/);
    await expect(page.getByTestId('page-component')).toBeVisible();
    const toGallery = page.getByTestId('icon-xref-gallery').locator('a');
    await expect(toGallery).toHaveAttribute('href', '/icons');
  });

  test('Table 虚拟滚动：窗口化 / 滚动换位 / 选中保持（T5-01）', async ({ page }) => {
    await page.goto('/components/table/virtual?standalone=1');
    const scroll = page.locator('[data-scui-virtual]');
    await expect(scroll).toBeVisible();
    await expect(scroll).toHaveAttribute('data-scui-row-count', '10000');
    await expect(scroll.locator('table')).toHaveAttribute('aria-rowcount', '10001');

    const rows = scroll.locator('tr[data-scui-virtual-index]');
    await expect(rows.first()).toBeVisible();
    expect(await rows.count()).toBeLessThan(60);
    const firstKey = await rows.first().getAttribute('data-scui-row-key');
    // 首帧窗口从 0 起，只有下占位；滚动后上下占位都会出现。
    expect(
      await scroll.locator('[data-scui-role="virtual-spacer"]').count(),
    ).toBeGreaterThanOrEqual(1);

    await scroll.evaluate((element) => {
      if (element instanceof HTMLElement) element.scrollTop = 4000;
    });
    await expect
      .poll(async () => rows.first().getAttribute('data-scui-row-key'))
      .not.toBe(firstKey);
    await expect(scroll.locator('[data-scui-role="virtual-spacer"]')).toHaveCount(2);

    // 选择态按数据行保存：滚出窗口时 DOM 里没有选中行，滚回后仍选中。
    await page.goto('/components/table/virtual-selection?standalone=1');
    const selectionScroll = page.locator('[data-scui-virtual]');
    const selected = selectionScroll.locator('tr[data-scui-selected]');
    await expect(selected).toHaveCount(2);
    await selectionScroll.evaluate((element) => {
      if (element instanceof HTMLElement) element.scrollTop = 100000;
    });
    await expect(selected).toHaveCount(0);
    await selectionScroll.evaluate((element) => {
      if (element instanceof HTMLElement) element.scrollTop = 0;
    });
    await expect(selected).toHaveCount(2);
  });

  test('Table 固定列：横向滚动后首列与末列位置不变（T5-02）', async ({ page }) => {
    await page.goto('/components/table/fixed-columns?standalone=1');
    const scroll = page.locator('[data-scui-role="table-scroll"]');
    await expect(scroll).toBeVisible();
    const row = scroll.locator('tbody tr[data-scui-row-key]').first();
    const leftCell = row.locator('td[data-scui-fixed="left"]');
    const rightCell = row.locator('td[data-scui-fixed="right"]');
    await expect(leftCell).toHaveCount(1);
    await expect(rightCell).toHaveCount(1);
    const leftBefore = await leftCell.boundingBox();
    const rightBefore = await rightCell.boundingBox();
    expect(leftBefore).not.toBeNull();
    expect(rightBefore).not.toBeNull();
    await scroll.evaluate((element) => {
      if (element instanceof HTMLElement) element.scrollLeft = 200;
    });
    await expect.poll(async () => scroll.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    const leftAfter = await leftCell.boundingBox();
    const rightAfter = await rightCell.boundingBox();
    expect(Math.abs((leftAfter?.x ?? 0) - (leftBefore?.x ?? 0))).toBeLessThan(2);
    expect(Math.abs((rightAfter?.x ?? 0) - (rightBefore?.x ?? 0))).toBeLessThan(2);
  });

  test('Table 展开行：键盘触发、受控回写与内容行（T5-02）', async ({ page }) => {
    await page.goto('/components/table/expandable?standalone=1');
    const triggers = page.locator('[data-scui-role="expand-trigger"]');
    await expect(triggers).toHaveCount(3);
    await expect(page.locator('[data-scui-role="expanded-row"]')).toHaveCount(1);
    const second = triggers.nth(1);
    await expect(second).toHaveAttribute('aria-expanded', 'false');
    await second.focus();
    await page.keyboard.press('Enter');
    await expect(second).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('[data-scui-role="expanded-row"]')).toHaveCount(2);
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-scui-role="expanded-row"]')).toHaveCount(1);
  });

  test('Table 树形数据：子行缩进、层级标记与键盘展开（T5-02）', async ({ page }) => {
    await page.goto('/components/table/tree?standalone=1');
    const rows = page.locator('tr[data-scui-tree-level]');
    await expect(rows).toHaveCount(4);
    await expect(page.locator('tr[data-scui-tree-level="1"]')).toHaveCount(2);
    await expect(page.locator('tr[data-scui-tree-level="2"]')).toHaveCount(1);
    const child = page
      .locator('tr[data-scui-tree-level="2"] td:not(.scui-table__expand-cell)')
      .first();
    const padding = await child.evaluate((element) =>
      Number.parseFloat(getComputedStyle(element).paddingInlineStart),
    );
    expect(padding).toBeGreaterThan(12);
    const rootTrigger = page.locator(
      'tr[data-scui-row-key="B01"] [data-scui-role="expand-trigger"]',
    );
    await expect(rootTrigger).toHaveAttribute('aria-expanded', 'true');
    await rootTrigger.focus();
    await page.keyboard.press('Enter');
    await expect(rows).toHaveCount(1);
    await page.keyboard.press('Enter');
    await expect(rows).toHaveCount(4);
  });

  test('Table 可编辑单元格：触发、保存与取消受控链路（T5-03）', async ({ page }) => {
    await page.goto('/components/table/editable?standalone=1');
    const firstRow = page.locator('tr[data-scui-row-key="A01"]');
    const nameCell = firstRow.locator('td').nth(1);
    await expect(nameCell).toContainText('张伟');
    const trigger = nameCell.locator('[data-scui-role="edit-trigger"]');
    await expect(trigger).toHaveCount(1);
    await trigger.click();
    // 自定义 renderEdit 内联 Form.Item：草稿输入框落在编辑单元格内。
    const input = nameCell.locator('input');
    await expect(input).toBeVisible();
    await expect(nameCell.locator('[data-scui-editing]')).toHaveCount(1);
    await input.fill('李四');
    await nameCell.locator('[data-scui-role="edit-save"]').click();
    await expect(nameCell).toContainText('李四');
    await expect(nameCell.locator('[data-scui-editing]')).toHaveCount(0);

    // 取消保留原值。
    await trigger.click();
    await input.fill('王五');
    await nameCell.locator('[data-scui-role="edit-cancel"]').click();
    await expect(nameCell).toContainText('李四');
  });

  test('Table 可编辑单元格：空值被 Form 校验拦截（T5-03）', async ({ page }) => {
    await page.goto('/components/table/editable?standalone=1');
    const nameCell = page.locator('tr[data-scui-row-key="A02"] td').nth(1);
    await nameCell.locator('[data-scui-role="edit-trigger"]').click();
    const input = nameCell.locator('input');
    await input.fill('');
    await nameCell.locator('[data-scui-role="edit-save"]').click();
    // 校验失败不回写 data，也不关闭编辑态。
    await expect(nameCell.locator('[data-scui-editing]')).toHaveCount(1);
    await expect(page.getByText('校验未通过')).toHaveCount(1);
  });

  test('Table 列设置：显隐与顺序受控回写（T5-03）', async ({ page }) => {
    await page.goto('/components/table/column-setting?standalone=1');
    const trigger = page.locator('[data-scui-role="column-setting-trigger"]');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await trigger.click();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const panel = page.locator('[data-scui-role="column-setting-panel"]');
    await expect(panel).toBeVisible();
    await expect(page.locator('thead th')).toHaveCount(4);

    // 隐藏「部门」列：表头与数据行同步减一列。
    const deptOption = panel.locator('[data-scui-role="setting-row"]').filter({ hasText: '部门' });
    await deptOption.locator('input[type="checkbox"]').uncheck();
    await expect(page.locator('thead th')).toHaveCount(3);
    await deptOption.locator('input[type="checkbox"]').check();
    await expect(page.locator('thead th')).toHaveCount(4);

    // 上移「姓名」：表头顺序变化，回调同步到调用方状态。
    const nameOption = panel.locator('[data-scui-role="setting-row"]').filter({ hasText: '姓名' });
    await nameOption.locator('[data-scui-role="column-move-up"]').click();
    await expect(page.locator('thead th').nth(0)).toContainText('姓名');
  });

  test('Form.List：添加 / 删除 / 重排不改字段值（T5-04）', async ({ page }) => {
    await page.goto('/components/form/list?standalone=1');
    await expect(page.getByTestId('list-count')).toHaveText('2');
    await expect(page.getByTestId('list-name-0')).toHaveValue('张三');

    // 重排：值跟稳定 key 走，不按行号串行。
    await page.getByTestId('list-up-1').click();
    await expect(page.getByTestId('list-name-0')).toHaveValue('李四');
    await expect(page.getByTestId('list-city-0')).toHaveValue('邯郸');

    await page.getByTestId('list-add').click();
    await expect(page.getByTestId('list-count')).toHaveText('3');
    await page.getByTestId('list-name-2').fill('王五');
    await page.getByTestId('list-submit').click();
    await expect(page.getByTestId('list-result')).toContainText('王五');
    await expect(page.getByTestId('list-result')).toContainText('members');

    await page.getByTestId('list-remove-0').click();
    await expect(page.getByTestId('list-count')).toHaveText('2');
  });

  test('Form dependencies / shouldUpdate：联动与条件渲染（T5-04）', async ({ page }) => {
    await page.goto('/components/form/dependencies?standalone=1');
    await expect(page.getByTestId('dep-should-update')).toHaveAttribute(
      'data-scui-visible',
      'false',
    );

    // Select 打开选「管理员」，依赖写值触发 shouldUpdate 子树出现。
    await page.getByTestId('dep-role').click();
    await page.locator('[data-scui-option="admin"]').click();
    await expect(page.getByTestId('dep-should-update')).toHaveAttribute(
      'data-scui-visible',
      'true',
    );
    await expect(page.getByTestId('dep-reason')).toBeVisible();

    // 空编码提交失败，联动校验提示出现。
    await page.getByTestId('dep-submit').click();
    await expect(page.getByTestId('dep-result')).toContainText('失败');
  });

  test('Form preserve：卸载清值、错误可测（T5-04）', async ({ page }) => {
    await page.goto('/components/form/preserve?standalone=1');
    await page.getByTestId('preserve-submit').click();
    await expect(page.getByTestId('preserve-note-item')).toHaveAttribute(
      'data-scui-invalid',
      'true',
    );
    await expect(page.locator('[data-scui-field="note"] [role="alert"]')).toContainText(
      '请输入备注',
    );

    await page.getByTestId('preserve-detail').fill('补充内容');
    await expect(page.getByTestId('preserve-value')).toHaveText('补充内容');
    await page.getByTestId('preserve-toggle').click();
    await expect(page.getByTestId('preserve-detail-item')).toHaveCount(0);
    await expect(page.getByTestId('preserve-value')).toHaveText('');

    await page.getByTestId('preserve-note').fill('已填备注');
    await page.getByTestId('preserve-submit').click();
    await expect(page.getByTestId('preserve-result')).toContainText('通过');
  });

  test('schema resolver：Zod 与 Valibot 两条适配回填错误（T5-05）', async ({ page }) => {
    await page.goto('/components/form/resolver?standalone=1');

    // Zod：空值提交，错误按字段路径回填到 aria-invalid / role=alert。
    await page.getByTestId('resolver-zod-submit').click();
    await expect(page.getByTestId('resolver-result')).toContainText('失败');
    await expect(page.locator('[data-scui-field="name"] input')).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    await expect(page.locator('[data-scui-field="name"] [role="alert"]')).toContainText(
      '名称至少两位',
    );

    // Zod：填合法值后提交通过。
    await page.getByTestId('resolver-zod-name').fill('甲乙');
    await page.getByTestId('resolver-zod-email').fill('a@b.com');
    await page.getByTestId('resolver-zod-submit').click();
    await expect(page.getByTestId('resolver-result')).toContainText('通过');

    // Valibot：空编码提交，错误回填。
    await page.getByTestId('resolver-valibot-submit').click();
    await expect(page.locator('[data-scui-field="code"] input')).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    await expect(page.locator('[data-scui-field="code"] [role="alert"]')).toContainText(
      '编码至少三位',
    );
    await page.getByTestId('resolver-valibot-code').fill('ABC');
    await page.getByTestId('resolver-valibot-submit').click();
    await expect(page.getByTestId('resolver-result')).toContainText('通过');
  });
});

test.describe('Tree（T5-06）', () => {
  test('展开 / 勾选 / 键盘导航：ARIA 树语义与三态实测', async ({ page }) => {
    await page.goto('/components/tree/basic?standalone=1');
    const tree = page.locator('[role="tree"]').first();
    await expect(tree).toBeVisible();
    await expect(page.locator('[data-scui-role="tree-item"]')).toHaveCount(6);
    await expect(page.locator('[data-scui-key="dept-1"]')).toHaveAttribute('aria-expanded', 'true');
    await tree.press('ArrowDown');
    expect(await page.locator('[data-scui-key="dept-1"]').getAttribute('data-scui-focused')).toBe(
      '',
    );
    await tree.press('End');
    expect(await page.locator('[data-scui-key="dept-3"]').getAttribute('data-scui-focused')).toBe(
      '',
    );
  });

  test('勾选级联：父节点由 true 转 mixed', async ({ page }) => {
    await page.goto('/components/tree/checkable?standalone=1');
    const parent = page.locator('[data-scui-key="g1"]');
    await expect(parent).toHaveAttribute('aria-checked', 'mixed');
    await page.locator('[data-scui-key="g1-2"] [data-scui-role="tree-checkbox"]').click();
    await expect(parent).toHaveAttribute('aria-checked', 'mixed');
    await page.locator('[data-scui-key="g1-3"] [data-scui-role="tree-checkbox"]').click();
    await expect(parent).toHaveAttribute('aria-checked', 'true');
    await expect(page.getByTestId('tree-checked')).toContainText('g1-3');
  });

  test('异步加载与虚拟滚动：挂载后只渲染可见区', async ({ page }) => {
    await page.goto('/components/tree/async?standalone=1');
    await page.locator('[data-scui-key="root-a"] [data-scui-role="tree-switch"]').click();
    await expect(page.locator('[data-scui-key="root-a-1"]')).toBeVisible();
    await expect(page.getByTestId('tree-async-log')).toContainText('loaded:root-a');

    await page.goto('/components/tree/virtual?standalone=1');
    await expect(page.locator('[data-scui-virtual]')).toHaveCount(1);
    const rendered = await page.locator('[data-scui-role="tree-item"]').count();
    expect(rendered).toBeLessThan(100);
  });

  test('拖拽落点：拖起与悬停输出 data-scui-dragging / drop', async ({ page }) => {
    await page.goto('/components/tree/draggable?standalone=1');
    const source = page.locator('[data-scui-key="a-1"]');
    const target = page.locator('[data-scui-key="b-1"]');
    await source.dragTo(target);
    await expect(page.getByTestId('tree-drop-result')).toContainText('a-1');
    await expect(page.getByTestId('tree-drop-result')).toContainText('b-1');
  });

  test('axe 扫描：树语义无 serious / critical 违规', async ({ page }) => {
    await page.goto('/components/tree/basic?standalone=1');
    await expect(page.locator('[role="tree"]')).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
      .analyze();
    const serious = results.violations.filter(
      (violation) => violation.impact === 'serious' || violation.impact === 'critical',
    );
    for (const violation of serious) {
      for (const node of violation.nodes.slice(0, 4)) {
        const reason = (node.failureSummary ?? '').replaceAll('\n', ' ').slice(0, 200);
        console.log(`[axe] tree ${violation.id} ${JSON.stringify(node.target)} :: ${reason}`);
      }
    }
    expect(
      serious.map((violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`),
    ).toEqual([]);
  });
});

test.describe('Cascader + TreeSelect（T5-07）', () => {
  test('级联下钻：逐列展开并回填完整路径', async ({ page }) => {
    await page.goto('/components/cascader/basic?standalone=1');
    await page.locator('[data-scui-role="cascader-trigger"]').click();
    await expect(page.locator('[data-scui-role="cascader-column"]')).toHaveCount(1);
    await page.locator('[data-scui-key="bj"]').click();
    await expect(page.locator('[data-scui-role="cascader-column"]')).toHaveCount(2);
    await page.locator('[data-scui-key="bj-1"]').click();
    await expect(page.locator('[data-scui-role="cascader-column"]')).toHaveCount(3);
    await page.locator('[data-scui-key="bj-1-1"]').click();
    await expect(page.getByTestId('cascader-value')).toContainText('北京');
    await expect(page.getByTestId('cascader-value')).toContainText('一组');
  });

  test('级联搜索：按标题命中并给出完整路径', async ({ page }) => {
    await page.goto('/components/cascader/search?standalone=1');
    await page.locator('[data-scui-role="cascader-trigger"]').click();
    await page.locator('[data-scui-role="cascader-search"]').fill('后端');
    await expect(page.locator('[data-scui-role="cascader-hit"]')).toHaveCount(1);
    await expect(page.locator('[data-scui-role="cascader-hit"]')).toContainText('研发');
  });

  test('树选择多选：勾选走 Tree 级联三态并回显', async ({ page }) => {
    await page.goto('/components/tree-select/multiple?standalone=1');
    await expect(page.locator('[data-scui-role="tree-select-trigger"]')).toContainText('成员一');
    await page.locator('[data-scui-role="tree-select-trigger"]').click();
    await expect(
      page.locator('[data-scui-role="tree-select-content"] [role="tree"]'),
    ).toBeVisible();
    await page.locator('[data-scui-key="g1"] [data-scui-role="tree-checkbox"]').click();
    await expect(page.locator('[data-scui-key="g1"]')).toHaveAttribute('aria-checked', 'true');
    await expect(page.getByTestId('treeselect-checked')).toContainText('g1-3');
  });

  test('axe 扫描：级联与树选择无 serious / critical 违规', async ({ page }) => {
    for (const path of [
      '/components/cascader/basic?standalone=1',
      '/components/tree-select/basic?standalone=1',
    ]) {
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
        .analyze();
      const serious = results.violations.filter(
        (violation) => violation.impact === 'serious' || violation.impact === 'critical',
      );
      for (const violation of serious) {
        for (const node of violation.nodes.slice(0, 4)) {
          const reason = (node.failureSummary ?? '').replaceAll('\n', ' ').slice(0, 200);
          console.log(`[axe] ${path} ${violation.id} ${JSON.stringify(node.target)} :: ${reason}`);
        }
      }
      expect(
        serious.map(
          (violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`,
        ),
      ).toEqual([]);
    }
  });
});

test.describe('Slider + Rate（T5-08）', () => {
  test('单值键盘步进：方向键改变当前值并保持焦点', async ({ page }) => {
    await page.goto('/components/slider/basic?standalone=1');
    const handle = page.locator('[data-scui-role="slider-handle"]').first();
    await handle.focus();
    await handle.press('ArrowRight');
    await expect(page.getByTestId('slider-value')).toContainText('31');
    await expect(handle).toBeFocused();
  });

  test('范围端点：轨道指针只改命中端并保序', async ({ page }) => {
    await page.goto('/components/slider/range?standalone=1');
    await expect(page.locator('[data-scui-role="slider-handle"]')).toHaveCount(2);
    const rail = page.locator('[data-scui-role="slider-rail"]');
    const box = await rail.boundingBox();
    expect(box).not.toBeNull();
    await rail.click({ position: { x: box!.width * 0.9, y: box!.height / 2 } });
    await expect(page.getByTestId('slider-range-value')).toContainText('上限：90');
  });

  test('半星：左半边取半档，右半边取整档', async ({ page }) => {
    await page.goto('/components/rate/half?standalone=1');
    const rate = page.locator('[data-scui-role="rate"]').first();
    const star = rate.locator('[data-scui-role="rate-star"]').first();
    const box = await star.boundingBox();
    expect(box).not.toBeNull();
    await star.click({ position: { x: 4, y: box!.height / 2 } });
    await expect(page.getByTestId('rate-half-value')).toContainText('0.5');
  });

  test('清除：再次点击同值归零', async ({ page }) => {
    await page.goto('/components/rate/clear?standalone=1');
    await expect(page.getByTestId('rate-clear-value')).toContainText('4');
    const star = page.locator('[data-scui-role="rate-star"]').nth(3);
    await star.click();
    await expect(page.getByTestId('rate-clear-value')).toContainText('0');
  });

  test('axe 扫描：选择与星级无 serious / critical 违规', async ({ page }) => {
    for (const path of [
      '/components/slider/basic?standalone=1',
      '/components/slider/range?standalone=1',
      '/components/rate/half?standalone=1',
    ]) {
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
        .analyze();
      const serious = results.violations.filter(
        (violation) => violation.impact === 'serious' || violation.impact === 'critical',
      );
      for (const violation of serious) {
        for (const node of violation.nodes.slice(0, 4)) {
          const reason = (node.failureSummary ?? '').replaceAll('\n', ' ').slice(0, 200);
          console.log(`[axe] ${path} ${violation.id} ${JSON.stringify(node.target)} :: ${reason}`);
        }
      }
      expect(
        serious.map(
          (violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`,
        ),
      ).toEqual([]);
    }
  });
});

test.describe('时区与范围增强（T5-09）', () => {
  test('时区切换不改变日期时间的本地值', async ({ page }) => {
    await page.goto('/components/date-picker/timezone?standalone=1');
    const value = page.getByTestId('zone-value');
    await expect(value).toHaveText('2026-03-15T09:30');
    await page.getByRole('button', { name: '另一时区' }).click();
    await expect(value).toHaveText('2026-03-15T09:30');
    await expect(page.locator('[data-scui-role="date-picker"]').first()).toHaveAttribute(
      'data-scui-timezone',
      'America/New_York',
    );
  });

  test('带时间的范围输出完整端点串', async ({ page }) => {
    await page.goto('/components/range-picker/show-time?standalone=1');
    await expect(page.getByTestId('range-time-value')).toHaveText(
      '2026-03-10T09:30 / 2026-03-12T18:45',
    );
  });

  test('同日倒挂落点对齐起点', async ({ page }) => {
    await page.goto('/components/range-picker/boundary?standalone=1');
    await page.locator('[data-scui-role="range-start-input"]').first().click();
    await page.locator('button[data-scui-day="2026-03-10"]').click();
    await page.locator('[data-scui-role="range-end-input"]').first().click();
    await page.locator('button[data-scui-day="2026-03-10"]').click();
    await expect(page.getByTestId('range-boundary-value')).toHaveText(
      '2026-03-10T14:00 / 2026-03-10T14:00',
    );
  });

  test('axe 扫描：时区与带时间范围无 serious / critical 违规', async ({ page }) => {
    for (const path of [
      '/components/date-picker/timezone?standalone=1',
      '/components/range-picker/show-time?standalone=1',
      '/components/range-picker/zone?standalone=1',
    ]) {
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
        .analyze();
      const serious = results.violations.filter(
        (violation) => violation.impact === 'serious' || violation.impact === 'critical',
      );
      for (const violation of serious) {
        for (const node of violation.nodes.slice(0, 4)) {
          const reason = (node.failureSummary ?? '').replaceAll('\n', ' ').slice(0, 200);
          console.log(`[axe] ${path} ${violation.id} ${JSON.stringify(node.target)} :: ${reason}`);
        }
      }
      expect(
        serious.map(
          (violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`,
        ),
      ).toEqual([]);
    }
  });
});

test.describe('导航三件套（T5-10）', () => {
  test('Menu：方向键移动与展开进入子项保持焦点', async ({ page }) => {
    await page.goto('/components/menu/basic?standalone=1');
    const first = page.locator('[data-scui-role="menu-item"]').first();
    await first.focus();
    await first.press('ArrowDown');
    const system = page.locator('[data-scui-key="system"]');
    await expect(system).toBeFocused();
    await system.press('ArrowRight');
    await expect(page.locator('[data-scui-key="users"]')).toBeFocused();
    await expect(system).toHaveAttribute('aria-expanded', 'true');
  });

  test('Menu：点击选中回写当前态', async ({ page }) => {
    await page.goto('/components/menu/basic?standalone=1');
    await page.locator('[data-scui-key="home"]').click();
    await expect(page.getByTestId('menu-selected')).toContainText('home');
    await expect(page.locator('[data-scui-key="home"]')).toHaveAttribute('aria-current', 'page');
  });

  test('Breadcrumb：层级、分隔符与末项当前页', async ({ page }) => {
    await page.goto('/components/breadcrumb/basic?standalone=1');
    await expect(page.locator('[data-scui-role="breadcrumb-item"]')).toHaveCount(3);
    await expect(page.locator('[data-scui-role="breadcrumb-separator"]')).toHaveCount(2);
    await expect(page.locator('[data-scui-role="breadcrumb-item"]').last()).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  test('Breadcrumb：下拉切换回写层级文案', async ({ page }) => {
    await page.goto('/components/breadcrumb/dropdown?standalone=1');
    await page.locator('[data-scui-role="breadcrumb-dropdown-trigger"]').click();
    await page.locator('[data-scui-role="breadcrumb-menu-item"][data-scui-key="detail"]').click();
    await expect(page.locator('[data-scui-key="order"]')).toContainText('详情');
  });

  test('Steps：状态推导、当前步与点击回写', async ({ page }) => {
    await page.goto('/components/steps/clickable?standalone=1');
    const nodes = page.locator('[data-scui-role="steps-item"]');
    await expect(nodes.nth(0)).toHaveAttribute('data-scui-step-status', 'finish');
    await expect(nodes.nth(1)).toHaveAttribute('data-scui-step-status', 'error');
    await expect(nodes.nth(1)).toHaveAttribute('aria-current', 'step');
    await nodes.nth(2).locator('button').click();
    await expect(page.getByTestId('steps-current')).toContainText('3');
    await expect(nodes.nth(2)).toHaveAttribute('aria-current', 'step');
  });

  test('axe 扫描：导航三件套无 serious / critical 违规', async ({ page }) => {
    for (const path of [
      '/components/menu/basic?standalone=1',
      '/components/menu/inline?standalone=1',
      '/components/breadcrumb/basic?standalone=1',
      '/components/breadcrumb/dropdown?standalone=1',
      '/components/steps/basic?standalone=1',
      '/components/steps/clickable?standalone=1',
    ]) {
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
        .analyze();
      const serious = results.violations.filter(
        (violation) => violation.impact === 'serious' || violation.impact === 'critical',
      );
      for (const violation of serious) {
        for (const node of violation.nodes.slice(0, 4)) {
          const reason = (node.failureSummary ?? '').replaceAll('\n', ' ').slice(0, 200);
          console.log(`[axe] ${path} ${violation.id} ${JSON.stringify(node.target)} :: ${reason}`);
        }
      }
      expect(
        serious.map(
          (violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`,
        ),
      ).toEqual([]);
    }
  });
});

test.describe('反馈五件套（T5-11）', () => {
  test('Dropdown：点击选中回写当前项并关闭浮层', async ({ page }) => {
    await page.goto('/components/dropdown/basic?standalone=1');
    await page.locator('[data-scui-role="dropdown-trigger"]').click();
    await expect(page.locator('[data-scui-role="dropdown-menu"]')).toHaveCount(1);
    await page.locator('[data-scui-role="dropdown-item"]').nth(1).click();
    await expect(page.getByTestId('dropdown-picked')).toContainText('copy');
    await expect(page.locator('[data-scui-role="dropdown-menu"]')).toHaveCount(0);
  });

  test('Dropdown：分割线与禁用项结构完整', async ({ page }) => {
    await page.goto('/components/dropdown/divider?standalone=1');
    await page.locator('[data-scui-role="dropdown-trigger"]').click();
    await expect(page.locator('[data-scui-role="dropdown-divider"]')).toHaveCount(1);
    await expect(
      page.locator('[data-scui-role="dropdown-item"][data-scui-disabled]'),
    ).toBeDisabled();
  });

  test('Popover：标题、说明与富内容分层输出', async ({ page }) => {
    await page.goto('/components/popover/basic?standalone=1');
    await page.locator('[data-scui-role="popover-trigger"]').click();
    await expect(page.locator('[data-scui-role="popover-title"]')).toContainText('项目说明');
    await expect(page.locator('[data-scui-role="popover-description"]')).toContainText('说明');
    await expect(page.locator('[data-scui-role="popover-content"]')).toContainText('富内容');
  });

  test('Notification：操作区可点、关闭后移除', async ({ page }) => {
    await page.goto('/components/notification/action?standalone=1');
    await expect(page.locator('[data-scui-role="notification"]')).toHaveCount(1);
    await page.getByRole('button', { name: '立即查看' }).click();
    await page.locator('[data-scui-role="notification-close"]').click();
    await expect(page.locator('[data-scui-role="notification"]')).toHaveCount(0);
  });

  test('Progress：分段档与数值无障碍语义', async ({ page }) => {
    await page.goto('/components/progress/steps?standalone=1');
    const first = page.locator('[data-scui-role="progress"]').first();
    await expect(first).toHaveAttribute('role', 'progressbar');
    await expect(first).toHaveAttribute('aria-valuenow', '20');
    await expect(first.locator('[data-scui-role="progress-step"]')).toHaveCount(5);
    await page.goto('/components/progress/circle?standalone=1');
    await expect(page.locator('[data-scui-role="progress-circle-fill"]').first()).toHaveAttribute(
      'stroke-dasharray',
      '25 100',
    );
  });

  test('Result：异常状态预设单点输出', async ({ page }) => {
    await page.goto('/components/result/status?standalone=1');
    const results = page.locator('[data-scui-role="result"]');
    await expect(results.nth(0)).toHaveAttribute('data-scui-status', '403');
    await expect(results.nth(1)).toHaveAttribute('data-scui-status', '404');
    await expect(results.nth(2)).toHaveAttribute('data-scui-status', '500');
  });

  test('axe 扫描：反馈五件套无 serious / critical 违规', async ({ page }) => {
    for (const path of [
      '/components/dropdown/basic?standalone=1',
      '/components/popover/basic?standalone=1',
      '/components/notification/basic?standalone=1',
      '/components/progress/basic?standalone=1',
      '/components/result/basic?standalone=1',
    ]) {
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
        .analyze();
      const serious = results.violations.filter(
        (violation) => violation.impact === 'serious' || violation.impact === 'critical',
      );
      for (const violation of serious) {
        for (const node of violation.nodes.slice(0, 4)) {
          const reason = (node.failureSummary ?? '').replaceAll('\n', ' ').slice(0, 200);
          console.log(`[axe] ${path} ${violation.id} ${JSON.stringify(node.target)} :: ${reason}`);
        }
      }
      expect(
        serious.map(
          (violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`,
        ),
      ).toEqual([]);
    }
  });
});

test.describe('展示十件套（T5-12）', () => {
  test('Badge：计数上限截断与圆点形态', async ({ page }) => {
    await page.goto('/components/badge/overflow?standalone=1');
    const badges = page.locator('[data-scui-role="badge"]');
    await expect(badges.nth(0).locator('[data-scui-role="badge-count"]')).toHaveText('99+');
    await expect(badges.nth(1).locator('[data-scui-role="badge-count"]')).toHaveText('999+');
    await expect(badges.nth(2).locator('[data-scui-role="badge-count"]')).toHaveText('9+');
    await page.goto('/components/badge/dot?standalone=1');
    await expect(
      page.locator('[data-scui-role="badge"][data-scui-variant="dot"]').first(),
    ).toHaveAttribute('data-scui-variant', 'dot');
    // dot 页面里三个 count 形态（两个 showZero 是 0，一个不渲染计数）。
    await expect(page.locator('[data-scui-role="badge"][data-scui-variant="count"]')).toHaveCount(
      3,
    );
  });

  test('Avatar：坏图回退到 alt 首字且 img 离开 DOM', async ({ page }) => {
    await page.goto('/components/avatar/fallback?standalone=1');
    const first = page.locator('[data-scui-role="avatar"]').first();
    await expect(first.locator('[data-scui-role="avatar-image"]')).toHaveCount(0);
    await expect(first).toContainText('王');
  });

  test('Statistic：0.145 保留两位得到 0.15 且带千分位', async ({ page }) => {
    await page.goto('/components/statistic/precision?standalone=1');
    const numbers = page.locator('[data-scui-role="statistic-number"]');
    await expect(numbers.nth(0)).toHaveText('0.15');
    await expect(numbers.nth(1)).toHaveText('1.01');
    await expect(numbers.nth(3)).toHaveText('9,876,543.21');
  });

  test('Collapse：点击展开双通道同步，手风琴单开', async ({ page }) => {
    await page.goto('/components/collapse/accordion?standalone=1');
    const items = page.locator('[data-scui-role="collapse-item"]');
    const triggers = page.locator('[data-scui-role="collapse-trigger"]');
    await triggers.nth(0).click();
    await expect(items.nth(0)).toHaveAttribute('data-scui-expanded', 'true');
    await expect(triggers.nth(0)).toHaveAttribute('aria-expanded', 'true');
    await triggers.nth(1).click();
    await expect(items.nth(0)).toHaveAttribute('data-scui-expanded', 'false');
    await expect(items.nth(1)).toHaveAttribute('data-scui-expanded', 'true');
    // 禁用面板标题按钮原生 disabled。
    await expect(triggers.nth(3)).toBeDisabled();
  });

  test('Segmented：点击切换选中项并同步原生 radio', async ({ page }) => {
    await page.goto('/components/segmented/controlled?standalone=1');
    // controlled 页里有两组 Segmented（第二组整组禁用），只操作第一组。
    const group = page.locator('[data-scui-role="segmented"]').first();
    const labels = group.locator('[data-scui-role="segmented-label"]');
    const items = group.locator('[data-scui-role="segmented-item"]');
    await labels.nth(2).click();
    await expect(items.nth(2)).toHaveAttribute('data-scui-current', '');
    await expect(group.locator('[data-scui-role="segmented-input"]').nth(2)).toBeChecked();
    // 禁用项：原生 radio disabled，且当前项仍是「已归档」。
    // 不再点它 —— Playwright 的 actionability 会认定不可点击并等到超时。
    await expect(items.nth(1)).toHaveAttribute('data-scui-disabled', '');
    await expect(group.locator('[data-scui-role="segmented-input"]').nth(1)).toBeDisabled();
    await expect(items.nth(2)).toHaveAttribute('data-scui-current', '');
  });

  test('Carousel：下一张切换 current 并同步 aria-hidden', async ({ page }) => {
    await page.goto('/components/carousel/basic?standalone=1');
    const slides = page.locator('[data-scui-role="carousel-slide"]');
    await expect(slides.nth(0)).toHaveAttribute('data-scui-current', '');
    await expect(slides.nth(1)).toHaveAttribute('aria-hidden', 'true');
    await page.locator('[data-scui-role="carousel-next"]').click();
    await expect(slides.nth(1)).toHaveAttribute('data-scui-current', '');
    await expect(slides.nth(1)).not.toHaveAttribute('aria-hidden', 'true');
    // 圆点直达第三张。
    await page.locator('[data-scui-role="carousel-dot"]').nth(2).click();
    await expect(slides.nth(2)).toHaveAttribute('data-scui-current', '');
  });

  test('Splitter：键盘调整比例并夹在 min / max 之间', async ({ page }) => {
    await page.goto('/components/splitter/constrained?standalone=1');
    const bar = page.locator('[data-scui-role="splitter-bar"]');
    await expect(bar).toHaveAttribute('aria-valuenow', '30');
    await bar.focus();
    await page.keyboard.press('End');
    await expect(bar).toHaveAttribute('aria-valuenow', '70');
    await page.keyboard.press('Home');
    await expect(bar).toHaveAttribute('aria-valuenow', '20');
    await page.keyboard.press('ArrowRight');
    await expect(bar).toHaveAttribute('aria-valuenow', '22');
  });

  test('Image：点击预览打开浮层，Esc 关闭并归还焦点', async ({ page }) => {
    await page.goto('/components/image/preview?standalone=1');
    await page.locator('[data-scui-role="image-trigger"]').click();
    await expect(page.locator('[data-scui-role="image-preview"]')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-scui-role="image-preview"]')).toHaveCount(0);
    await expect(page.locator('[data-scui-role="image-trigger"]')).toBeFocused();
  });

  test('List：空态与加载态互斥', async ({ page }) => {
    await page.goto('/components/list/state?standalone=1');
    await expect(page.locator('[data-scui-role="list-empty"]')).toHaveCount(1);
    await expect(page.locator('[data-scui-role="spin"]')).toHaveCount(1);
    await expect(page.locator('[data-scui-role="list-item"]')).toHaveCount(0);
  });

  test('axe 扫描：展示十件套无 serious / critical 违规', async ({ page }) => {
    for (const path of [
      '/components/badge/basic?standalone=1',
      '/components/avatar/shape?standalone=1',
      '/components/timeline/basic?standalone=1',
      '/components/statistic/basic?standalone=1',
      '/components/list/basic?standalone=1',
      '/components/collapse/basic?standalone=1',
      '/components/segmented/basic?standalone=1',
      '/components/carousel/basic?standalone=1',
      '/components/splitter/basic?standalone=1',
      '/components/image/basic?standalone=1',
    ]) {
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
        .analyze();
      const serious = results.violations.filter(
        (violation) => violation.impact === 'serious' || violation.impact === 'critical',
      );
      for (const violation of serious) {
        for (const node of violation.nodes.slice(0, 4)) {
          const reason = (node.failureSummary ?? '').replaceAll('\n', ' ').slice(0, 200);
          console.log(`[axe] ${path} ${violation.id} ${JSON.stringify(node.target)} :: ${reason}`);
        }
      }
      expect(
        serious.map(
          (violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`,
        ),
      ).toEqual([]);
    }
  });
});

test.describe('表单补充（T5-13）', () => {
  test('AutoComplete：键入筛出候选，↓ + Enter 选中并回填文本', async ({ page }) => {
    await page.goto('/components/auto-complete/basic?standalone=1');
    const input = page.locator('[data-scui-primitive="combobox-input"]').first();
    await input.click();
    await input.pressSequentially('石', { delay: 10 });

    const options = page.locator('[role="listbox"] [data-scui-option]');
    await expect(options).toHaveCount(1);
    await expect(options.first()).toContainText('石家庄');

    await input.press('ArrowDown');
    await input.press('Enter');
    await expect(input).toHaveValue('石家庄');
    await expect(page.locator('[data-testid="auto-complete-value"]')).toContainText('石家庄');
  });

  test('AutoComplete：远程模式下三次键入只发一次检索（300ms 防抖）', async ({ page }) => {
    await page.goto('/components/auto-complete/remote?standalone=1');
    const counter = page.locator('[data-testid="auto-complete-remote-queries"]');
    await expect(counter).toContainText('0');

    const input = page.locator('[data-scui-primitive="combobox-input"]').first();
    await input.click();
    await input.pressSequentially('石家', { delay: 30 });
    // 防抖窗口内不该有任何一次派发
    await expect(counter).toContainText('0');
    // 窗口过去后合并成一次
    await expect(counter).toContainText('1', { timeout: 3000 });
  });

  test('Transfer：勾选后穿梭按钮可用，移动后两栏与值同步', async ({ page }) => {
    await page.goto('/components/transfer/basic?standalone=1');
    const value = page.locator('[data-testid="transfer-value"]');
    await expect(value).toContainText('c');

    const moveRight = page.locator('[data-scui-role="transfer-move-right"]');
    await expect(moveRight).toBeDisabled();

    await page
      .locator('[data-scui-role="transfer-source-item"] [data-scui-role="checkbox"]')
      .first()
      .click();
    await expect(moveRight).toBeEnabled();
    await moveRight.click();

    await expect(page.locator('[data-scui-role="transfer-target-item"]')).toHaveCount(2);
    await expect(value).toContainText('a');
    await expect(moveRight).toBeDisabled();
  });

  test('Transfer：禁用项勾不上，整组 disabled 让按钮原生失效', async ({ page }) => {
    await page.goto('/components/transfer/disabled?standalone=1');
    const locked = page
      .locator('[data-scui-role="transfer-source-item"] input[type="checkbox"]')
      .nth(1);
    await expect(locked).toBeDisabled();

    const readonly = page.locator('[data-scui-role="transfer"]').nth(1);
    // Playwright 的 toBeDisabled 不把 fieldset 自身算作可禁用表单控件，这里直接看属性；
    // 组内控件的原生失效由下一行的按钮断言覆盖。
    await expect(readonly).toHaveAttribute('disabled', '');
    await expect(readonly).toHaveAttribute('data-scui-disabled', '');
    await expect(readonly.locator('[data-scui-role="transfer-move-right"]')).toBeDisabled();
  });

  test('axe 扫描：表单补充组件无 serious / critical 违规', async ({ page }) => {
    for (const path of [
      '/components/auto-complete/basic?standalone=1',
      '/components/auto-complete/free?standalone=1',
      '/components/transfer/basic?standalone=1',
      '/components/transfer/search?standalone=1',
    ]) {
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
        .analyze();
      const serious = results.violations.filter(
        (violation) => violation.impact === 'serious' || violation.impact === 'critical',
      );
      for (const violation of serious) {
        for (const node of violation.nodes.slice(0, 4)) {
          const reason = (node.failureSummary ?? '').replaceAll('\n', ' ').slice(0, 200);
          console.log(`[axe] ${path} ${violation.id} ${JSON.stringify(node.target)} :: ${reason}`);
        }
      }
      expect(
        serious.map(
          (violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`,
        ),
      ).toEqual([]);
    }
  });
});

test.describe('M5 Exit 补齐（T5-14）', () => {
  test('Flex：主轴分布与交叉轴对齐各走独立属性', async ({ page }) => {
    await page.goto('/components/flex/align?standalone=1');
    await expect(page.locator('.scui-flex[data-scui-justify="between"]').first()).toHaveCount(1);
    await expect(page.locator('.scui-flex[data-scui-justify="around"]').first()).toHaveCount(1);
    await expect(page.locator('.scui-flex[data-scui-align="center"]').first()).toHaveCount(1);
  });

  test('Flex：wrap 与 inline 存在即真，关闭时属性缺席', async ({ page }) => {
    await page.goto('/components/flex/wrap?standalone=1');
    await expect(page.locator('.scui-flex[data-scui-wrap="true"]')).toHaveCount(1);
    await expect(page.locator('.scui-flex[data-scui-inline]')).toHaveCount(1);
    await expect(
      page.locator('.scui-flex[data-scui-orientation="horizontal"]').first(),
    ).toHaveAttribute('data-scui-size', 'small');
  });

  test('ConfigProvider：主题 / 密度 / 方向在首帧落到 wrapper', async ({ page }) => {
    await page.goto('/components/config-provider/theme?standalone=1');
    await expect(page.locator('.scui-config-provider[data-theme="dark"]').first()).toHaveAttribute(
      'data-scui-density',
      'compact',
    );
    await page.goto('/components/config-provider/direction?standalone=1');
    await expect(
      page.locator('.scui-config-provider[data-scui-direction="rtl"]').first(),
    ).toHaveAttribute('data-theme', 'dark');
  });

  test('ConfigProvider：useConfig 在子树可读到注入值', async ({ page }) => {
    await page.goto('/components/config-provider/basic?standalone=1');
    await expect(page.getByText('zh-CN / zIndex 1000')).toHaveCount(1);
  });

  test('Select：本地搜索按 label 收起不匹配条目（CSS 层 hidden 生效）', async ({ page }) => {
    await page.goto('/components/select/search?standalone=1');
    const select = page.locator('[data-scui-role="select"]').first();
    await select.locator('button').click();
    const search = page.locator('[data-scui-role="select-search"]').first();
    await search.fill('邯');
    await expect(page.locator('.scui-select__option:visible')).toHaveCount(1);
    await expect(page.locator('.scui-select__option:visible')).toHaveText('邯郸');

    await search.fill('不存在');
    await expect(page.locator('.scui-select__option:visible')).toHaveCount(0);
    await expect(page.locator('[data-scui-role="select-empty"]').first()).toHaveText(
      '没有匹配的城市',
    );

    await search.fill('唐');
    await search.press('ArrowDown');
    await search.press('Enter');
    await expect(select.locator('[data-scui-primitive="select-trigger"]')).toContainText('唐山');
  });

  test('Select：清除按钮落在触发器内部', async ({ page }) => {
    await page.goto('/components/select/search?standalone=1');
    const select = page.locator('[data-scui-role="select"]').nth(1);
    const trigger = select.locator('[data-scui-primitive="select-trigger"]');
    const clear = select.locator('[data-scui-role="select-clear"]');
    const tb = await trigger.boundingBox();
    const cb = await clear.boundingBox();
    expect(tb).toBeTruthy();
    expect(cb).toBeTruthy();
    expect(cb!.x).toBeGreaterThanOrEqual(tb!.x);
    expect(cb!.x + cb!.width).toBeLessThanOrEqual(tb!.x + tb!.width);
    expect(cb!.y).toBeGreaterThanOrEqual(tb!.y);
    expect(cb!.y + cb!.height).toBeLessThanOrEqual(tb!.y + tb!.height);
  });

  test('axe 扫描：Flex 与 ConfigProvider 页面无 serious / critical 违规', async ({ page }) => {
    for (const path of [
      '/components/flex/basic?standalone=1',
      '/components/flex/align?standalone=1',
      '/components/flex/wrap?standalone=1',
      '/components/config-provider/basic?standalone=1',
      '/components/config-provider/theme?standalone=1',
      '/components/config-provider/direction?standalone=1',
    ]) {
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
        .analyze();
      const serious = results.violations.filter(
        (violation) => violation.impact === 'serious' || violation.impact === 'critical',
      );
      for (const violation of serious) {
        for (const node of violation.nodes.slice(0, 4)) {
          const reason = (node.failureSummary ?? '').replaceAll('\n', ' ').slice(0, 200);
          console.log(`[axe] ${path} ${violation.id} ${JSON.stringify(node.target)} :: ${reason}`);
        }
      }
      expect(
        serious.map(
          (violation) => `${violation.id}(${violation.impact})×${violation.nodes.length}`,
        ),
      ).toEqual([]);
    }
  });
});
