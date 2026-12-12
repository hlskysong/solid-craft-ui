/**
 * Statistic 的十进制格式化（T5-12）。
 *
 * 为什么必须用 big.js：`Statistic` 要展示「0.145 保留两位」这类金额 / 比率，
 * 二进制浮点会给出 `0.14`（`(0.145).toFixed(2)`），业务侧曾因同型误差把
 * 249.66 判成超限 100.00000000000003%。big.js 以十进制存数与舍入，
 * `toFixed` 默认 ROUND_HALF_UP，与财务口径一致。
 *
 * 零算术原则：本文件只做「解析 → 舍入 → 加分隔符」三件事，
 * 不做加减乘除；分隔符是纯字符串操作。
 */
import Big from 'big.js';

/** 格式化选项。分隔符缺省为 `,` 与 `.`。 */
export interface StatisticFormatOptions {
  precision?: number;
  groupSeparator?: string;
  decimalSeparator?: string;
}

/** 空值占位：与 TDesign 的 `--` 一致（不用 `0` 冒充「没数据」）。 */
export const STATISTIC_EMPTY = '--';

/** 精度归一：只接受非负整数，负数按 0、小数向下取整（`Big.toFixed` 只吃 0..1e6 的整数）。 */
function normalizePrecision(precision: number | undefined): number | undefined {
  if (precision === undefined) return undefined;
  if (typeof precision !== 'number' || !Number.isFinite(precision)) return undefined;
  return Math.min(1_000_000, Math.max(0, Math.trunc(precision)));
}

/** 给整数部分插千分位；分隔符走函数返回，避免 `$` 等字符被当替换模式。 */
function groupIntegerPart(integerPart: string, separator: string): string {
  if (separator.length === 0) return integerPart;
  return integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, () => separator);
}

/** 把 big.js 的十进制文本拆成「符号 + 千分位整数 + 小数点 + 小数」。 */
function applySeparators(text: string, options: StatisticFormatOptions): string {
  const groupSeparator = options.groupSeparator ?? ',';
  const decimalSeparator = options.decimalSeparator ?? '.';
  const negative = text.startsWith('-');
  const body = negative ? text.slice(1) : text;
  const [integerPart = '0', decimalPart] = body.split('.');
  const sign = negative ? '-' : '';
  const grouped = groupIntegerPart(integerPart, groupSeparator);
  return decimalPart === undefined
    ? `${sign}${grouped}`
    : `${sign}${grouped}${decimalSeparator}${decimalPart}`;
}

/**
 * 格式化指标值。
 *
 * - `undefined` / `null` / 空串 → `--`
 * - 数字与数字串 → big.js 精确解析后按 `precision` 四舍五入
 * - 非数字串（例如「暂无」）→ 原样返回，不吞掉调用方给的内容
 */
export function formatStatisticValue(
  value: number | string | undefined | null,
  options: StatisticFormatOptions = {},
): string {
  if (value === undefined || value === null) return STATISTIC_EMPTY;
  if (typeof value === 'string' && value.trim().length === 0) return STATISTIC_EMPTY;

  const precision = normalizePrecision(options.precision);
  let text: string;

  try {
    const big = new Big(typeof value === 'number' ? String(value) : value.trim());
    text = precision === undefined ? big.toString() : big.toFixed(precision);
    // `toString()` 在绝对值 ≥ 1e21 时退回科学计数法，展示层不接受，按整数展开。
    if (/e[+-]/i.test(text)) text = big.toFixed(precision ?? 0);
  } catch {
    return String(value);
  }

  return applySeparators(text, options);
}
