# solid-craft

## 0.1.1（假发版 / 开发快照，未发布 npm）

> 仓库 tag `0.1.1`，指向本提交；**仅本地标记，未 push、未 publish npm**，三包 `package.json` 版本仍为 `0.1.0`。

### 当前情况

- 基于 dev 分支 `ee9bc14`（2026-12-28「修复 Select 搜索键盘导航与隐藏选项」），相对 `solid-craft@0.1.0` 共 24 个提交。
- 0.1.0 之后落地：Table 虚拟滚动（固定行高，1 万行 60fps）/ 固定列 / 展开行 / 树形数据 / 单元格编辑 / 列设置；Form.List 动态表单、Zod/Valibot resolver 与异步校验；AutoComplete、Transfer、Tree、Cascader、TreeSelect、Slider、Rate、DatePicker 时区与 RangePicker、Menu/Breadcrumb/Steps、Dropdown/Popover/Notification/Progress/Result、展示十件套；T5-14 M5 Exit 差集核对与 API 冻结、T6-01 四档视觉矩阵、T6-02 P0 键盘矩阵与真人听读清单、CI 视觉阶段提速。
- 运行时基线仍锁定 Solid 1.x（`solid-js ^1.9.0` / dev `1.9.18`），与 0.1.0 一致。

### 未充分测试说明

- 本快照未执行全量 `pnpm verify`（build / test / e2e / lint / size / smoke），未生成 npm tarball，未做 consumer 安装与 SSR/hydration 冒烟，未发布到 npmjs.org。
- 视觉基线、键盘矩阵与无障碍验收以 0.1.0 已通过报告为参照，0.1.1 区间新增组件尚未全量复测。
- **请勿作为生产依赖使用**；正式版本以 main 合并后的发版为准。

### 接下来的升级动作（B1 路线）

1. 全量迁移 Solid 2.0（2.0.6）：`solid-js` 2.0.6 + `@solidjs/web`，`jsxImportSource` 改为 `@solidjs/web`；替换 `solid-js/web`（78 处）与 `JSX` 类型归属；重点改造 setter 微任务 staged commit 语义、`createEffect`（16 处）、`classList`（22 处）、`<Index>`（9 处）、`onMount` → `onSettled`（9 处）；已删 API 命中几乎为 0。
2. 依赖整组升级：`vite-plugin-solid` → `@solidjs/vite-plugin` 3.0.1（Oxc 编译器）、`@kobalte/core` → 2.2.0（8 个组件适配）、`lucide-solid` → `@lucide/solid` 1.97.0、`@solidjs/router` 2.0.1 / `@solidjs/meta` 2.0.0、`@solidjs/testing-library` 1.0.0-rc.2；`@solidjs/start` 已退役，示例改写为 `@solidjs/vite-plugin` 的 `start: true` 模式。
3. 虚拟表格（`packages/core/src/primitives/virtual/index.ts`）后置，待改动时再决定升级依赖还是换自研路线：优先跟踪 `TanStack/virtual#1350`（`feat(solid-virtual): support Solid 2`，计划 `4.0.0-rc.0`，目前 open / `mergeable: clean`）。

## 0.1.0

### Minor Changes

- 首个公开版本：33 个 P0 组件（表单、数据展示、导航、反馈），状态统一由 `data-scui-*` 驱动。
- Token 管线：DTCG → CSS 变量 / TS / JSON，亮暗双主题与构建期对比度校验。
- 双构建：`dist/esm` 与保留 JSX 的 `dist/source`，每个组件子路径同时提供 `types` / `solid` / `import`。
- SSR：模块顶层无 DOM 访问，`renderToString` 与 SolidStart hydration 冒烟通过。
- 文档站：同源 Demo、API 表、搜索与 `llms.txt`。
