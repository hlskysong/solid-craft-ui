/**
 * 时区显示语义（T5-09）。
 *
 * **对外值永远是不带时区的本地时间**：`YYYY-MM-DD` 或 `YYYY-MM-DDTHH:mm[:ss]`。
 * `timeZone` 只参与两件事：
 *  1. 计算该本地时刻在指定时区的 UTC 偏移，供面板显示（例如 `UTC+08:00`）；
 *  2. 点「今天」时按指定时区取当天日期。
 * 切换 `timeZone` **不改写值、不重解释本地语义** —— 同一串 `2026-03-15T09:30`
 * 在上海与另一时区都表示各自的上午九点半，这是本组件值与 `showTime` 的原始契约。
 *
 * 时区数据库全部走 `Intl`，不引入新依赖；偏移解析只对合法 IANA 名生效，
 * 非法名一律当「未提供」（显示侧不崩、值侧零影响）。
 *
 * SSR 安全：本模块不读取当前时间，格式化器只依赖传入的本地时刻与时区名。
 */
const formatters = new Map<string, Intl.DateTimeFormat>();

const formatterFor = (zone: string): Intl.DateTimeFormat => {
  const hit = formatters.get(zone);
  if (hit) return hit;
  const created = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  formatters.set(zone, created);
  return created;
};

/** 是否是可用的 IANA 时区名（浏览器与 Node 的时区库以宿主为准）。 */
export function isValidTimeZone(zone: string): boolean {
  if (zone === '') return false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

/** 非法 / 空时区名归一成 `undefined`，让调用方回落到「本地时区」语义。 */
export function resolveTimeZone(zone: string | undefined): string | undefined {
  return zone && isValidTimeZone(zone) ? zone : undefined;
}

/** 某个 UTC 瞬间在指定时区的本地时间，按 UTC 字段读回后的分钟偏移。 */
function offsetMinutesAt(utcMs: number, zone: string): number {
  const parts = formatterFor(zone).formatToParts(new Date(utcMs));
  const part = (type: string): number =>
    Number(parts.find((item) => item.type === type)?.value ?? 0);
  const wallAsUtc = Date.UTC(
    part('year'),
    part('month') - 1,
    part('day'),
    part('hour'),
    part('minute'),
    part('second'),
  );
  return Math.round((wallAsUtc - Math.floor(utcMs / 1000) * 1000) / 60000);
}

/** 本地时间的解析结果；秒缺省按 0，分钟精度的值也够算偏移。 */
const WALL_CLOCK = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/;

/** 本地时刻在指定时区的 UTC 偏移（分钟）；值非法或时区不可用时返回 `undefined`。 */
export function zoneOffsetMinutes(wallIso: string, zone: string | undefined): number | undefined {
  const resolved = resolveTimeZone(zone);
  if (!resolved) return undefined;
  const match = WALL_CLOCK.exec(wallIso);
  if (!match) return undefined;
  const wallMs = Date.UTC(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    Number(match[4]),
    Number(match[5]),
    match[6] === undefined ? 0 : Number(match[6]),
  );
  // 先用本地时间当作 UTC 猜一次偏移，再按偏移回推真实瞬间；换季边界再迭代一次即可收敛。
  let guess = wallMs;
  let offset = 0;
  for (let round = 0; round < 2; round += 1) {
    offset = offsetMinutesAt(guess, resolved);
    guess = wallMs - offset * 60_000;
  }
  return offset;
}

/** 本地时刻在指定时区的 UTC 串（仅用于显示 / 导出，不作为控件对外值）。 */
export function wallClockToUtcIso(wallIso: string, zone: string | undefined): string | undefined {
  const offset = zoneOffsetMinutes(wallIso, zone);
  if (offset === undefined) return undefined;
  const match = WALL_CLOCK.exec(wallIso)!;
  const wallMs = Date.UTC(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    Number(match[4]),
    Number(match[5]),
    match[6] === undefined ? 0 : Number(match[6]),
  );
  return new Date(wallMs - offset * 60_000).toISOString();
}

/** 面板用的偏移标签，例如 `UTC+08:00` / `UTC-05:30`；无有效时区或值时返回空串。 */
export function zoneOffsetLabel(wallIso: string, zone: string | undefined): string {
  const offset = zoneOffsetMinutes(wallIso, zone);
  if (offset === undefined) return '';
  const sign = offset < 0 ? '-' : '+';
  const absolute = Math.abs(offset);
  const hours = String(Math.floor(absolute / 60)).padStart(2, '0');
  const minutes = String(absolute % 60).padStart(2, '0');
  return `UTC${sign}${hours}:${minutes}`;
}
