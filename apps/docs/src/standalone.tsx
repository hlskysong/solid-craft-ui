import { ConfigProvider } from 'solid-craft';
import type { Density, Direction, ThemeName } from 'solid-craft';
import { render } from 'solid-js/web';
import { demoComponents, demoKey, findComponent, findDemo } from './lib/catalog';

/**
 * T6-01：四档矩阵由 URL 参数驱动（06 §5.3）。默认值保持 light/ltr/default，
 * 使既有 M1~M5 的 424 张基线逐字不变；只有显式带参数时才切档。
 * 取值白名单与 ConfigProvider 的 ThemeName / Density / Direction 同源，非法值回落默认。
 */
type MatrixParams = {
  theme: ThemeName;
  density: Density;
  direction: Direction;
  label: string;
};

const readMatrix = (params: URLSearchParams): MatrixParams => {
  const theme = params.get('theme');
  const density = params.get('density');
  const direction = params.get('direction');
  const resolved: MatrixParams = {
    theme: theme === 'dark' || theme === 'light' || theme === 'system' ? theme : 'light',
    density: density === 'compact' ? 'compact' : 'default',
    direction: direction === 'rtl' ? 'rtl' : 'ltr',
    label: 'light / ltr / default',
  };
  resolved.label = `${resolved.theme} / ${resolved.direction} / ${resolved.density}`;
  return resolved;
};

/**
 * ?standalone=1 的无 chrome Demo 宿主：06 §5.2「Playwright 针对文档站 Demo 页面运行」
 * 与 06 §5.3 截图基线的载体。DOM / CSS 与 T1-05 的临时宿主逐字一致，
 * 因此 16 张 light/ltr/default 基线无需重新生成（由 test:visual 实证）。
 *
 * 宿主根节点就是页面的 `<main>`：Demo 片段本身不再提供 main（`Layout` 的
 * `Content` 在 T2-13 已从 `<main>` 改成普通容器），因此这里恒有且只有一个 main
 * landmark —— 内容全部落在 landmark 内，`landmark-one-main` / `region` 两条
 * 文档级规则同时满足（53 个 Demo 页 axe 全 0 violation）。
 */
export function renderStandalone(root: HTMLElement) {
  // 截图宿主标记（docs/08 §30.50）：浮层内容由 Portal 挂在 body 下，不在 `.demo-root` 内，
  // 只给 `.demo-root` 设固定字体时弹层文字会落回 body 的系统栈（Arial / PingFang SC）。
  // macOS 15 与 26 的 PingFang 版本不同，同一份代码在两平台渲染出不同墨迹，
  // 表现为「背景 0 差异、浮层全变」（§30.49）。base.css 靠这个类把固定字体补到浮层上。
  document.documentElement.classList.add('demo-standalone');

  // 四档矩阵：ConfigProvider 只写 data-scui-direction 契约属性，文档 dir 由宿主负责
  // （与 Shell.tsx 同源）；截图宿主同样要把 dir 落到 <html> 才能让逻辑属性真实镜像。
  const matrix = readMatrix(new URLSearchParams(window.location.search));
  document.documentElement.dir = matrix.direction;

  const parts = window.location.pathname.split('/').filter(Boolean);
  const slug = parts.length === 3 && parts[0] === 'components' ? parts[1] : 'overview';
  const requestedName = parts.length === 3 ? parts[2] : 'basic';
  const component = findComponent(slug ?? '') ?? findComponent('overview');
  if (!component) throw new Error('[docs] catalog 缺少 overview');

  // 找不到指定 Demo 时回落到首 Demo 只是「用户体验兜底」，不能让 E2E 也一起被兜住：
  // 截图用例同时断言 `data-demo-name`，Demo 名写错 / 改名未同步时立刻红灯，
  // 而不是悄悄截了一张 basic 的图还判为通过（T2-13 扩面的关键守卫）。
  const demo = findDemo(component.slug, requestedName ?? '') ?? component.demos[0];
  if (!demo) throw new Error(`[docs] ${component.slug} 没有 Demo`);
  const Body = demoComponents.get(demoKey(component.slug, demo.name));
  if (!Body) throw new Error(`[docs] 未加载 Demo 模块 ${demoKey(component.slug, demo.name)}`);

  render(
    () => (
      <ConfigProvider
        theme={matrix.theme}
        density={matrix.density}
        direction={matrix.direction}
        themeTarget="global"
      >
        <main
          class="demo-root"
          data-testid="demo-root"
          data-demo={component.slug}
          data-demo-name={demo.name}
        >
          <h1 class="demo-root__title">{component.title}</h1>
          <p class="demo-root__meta">{matrix.label} · 固定字体 · 关闭动画</p>
          <Body />
        </main>
      </ConfigProvider>
    ),
    root,
  );
}
