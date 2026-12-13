# solid-craft-tokens

## 0.1.0

### Minor Changes

- 首个公开版本：DTCG 源 → CSS 变量 / TS / JSON 三份产物。
- 亮暗双主题与构建期对比度校验，组件统一消费 `--scui-*` 变量。

## Unreleased（T6-01）

- 新增 `theme-compact.css`：`[data-scui-density='compact']` 下覆盖间距 / 行高 / 按钮高度尺寸 token，与暗色正交。
- 新增 `theme-brand.example.css`：品牌主题覆盖模板，业务方复制改值后在 `tokens.css` 之后引入，零 API 变更。
