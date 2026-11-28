/**
 * 固定行高虚拟滚动的配置与运行时视图（T5-01）。
 *
 * 这一层是 Table / Tree 等大数据组件的共享原语：只暴露「配置 + 可见窗口」，
 * 不碰具体 DOM 结构。SSR 与客户端首帧走同一条全量渲染路径，`onMount` 之后
 * 才由 `ready()` 切到窗口化，因此 hydration 首帧属性完全一致（R4 合规口径）。
 *
 * 只支持固定行高：动态行高属后续阶段，这里刻意不提供 `measureElement`
 * 的口子，避免调用方传入与 `estimateSize` 不一致的测量函数。
 */

/** 固定行高虚拟滚动配置；`height` 是滚动视口高度。 */
export interface VirtualScrollConfig {
  /** 每行固定高度（px），必须为正数。 */
  rowHeight: number;
  /** 滚动视口高度（px），必须为正数。 */
  height: number;
  /** 视口外预渲染行数。 @default 5 */
  overscan?: number;
}

/** 一个可见行的窗口坐标；`index` 对应数据源下标。 */
export interface VirtualRowItem {
  index: number;
  start: number;
}

/** `createVirtualRows` 返回的运行时视图。 */
export interface VirtualRows {
  /** 客户端挂载完成；为 `false` 时消费方必须渲染全量行。 */
  ready(): boolean;
  /** 当前可见行；`ready()` 为 `false` 时恒为空数组。 */
  items(): readonly VirtualRowItem[];
  /** 可见窗口之前的占位高度（px）。 */
  paddingTop(): number;
  /** 可见窗口之后的占位高度（px）。 */
  paddingBottom(): number;
  /** 全量行的总高度（px）。 */
  totalSize(): number;
}
