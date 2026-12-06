/**
 * T5-09 时区内核单测：偏移映射只做显示，墙上时间的值口径不受时区影响。
 */
import { describe, expect, it } from 'vitest';

import {
  isValidTimeZone,
  resolveTimeZone,
  wallClockToUtcIso,
  zoneOffsetLabel,
  zoneOffsetMinutes,
} from './timezone';

describe('时区偏移映射', () => {
  it('只认可用的 IANA 名，非法名回落为 undefined', () => {
    expect(isValidTimeZone('Asia/Shanghai')).toBe(true);
    expect(isValidTimeZone('UTC')).toBe(true);
    expect(isValidTimeZone('Not/AZone')).toBe(false);
    expect(resolveTimeZone('')).toBeUndefined();
    expect(resolveTimeZone('Not/AZone')).toBeUndefined();
    expect(resolveTimeZone('Asia/Shanghai')).toBe('Asia/Shanghai');
  });

  it('同一墙上时间在东西半球给出自己的偏移', () => {
    const wall = '2026-03-15T09:30';
    expect(zoneOffsetMinutes(wall, 'Asia/Shanghai')).toBe(480);
    expect(zoneOffsetMinutes(wall, 'America/New_York')).toBe(-240);
    expect(zoneOffsetLabel(wall, 'Asia/Shanghai')).toBe('UTC+08:00');
    expect(zoneOffsetLabel(wall, 'America/New_York')).toBe('UTC-04:00');
  });

  it('夏令时边界按墙上时刻取真实偏移', () => {
    expect(zoneOffsetLabel('2026-01-15T09:30', 'America/New_York')).toBe('UTC-05:00');
    expect(zoneOffsetLabel('2026-07-15T09:30', 'America/New_York')).toBe('UTC-04:00');
  });

  it('墙上时间转 UTC 串不会反过来改写墙上时间', () => {
    expect(wallClockToUtcIso('2026-03-15T09:30', 'Asia/Shanghai')).toBe('2026-03-15T01:30:00.000Z');
    // 换时区只改变映射结果，值本身仍是同一串本地墙上时间。
    expect(wallClockToUtcIso('2026-03-15T09:30', 'America/New_York')).toBe(
      '2026-03-15T13:30:00.000Z',
    );
    expect(wallClockToUtcIso('2026-03-15', 'Asia/Shanghai')).toBeUndefined();
    expect(zoneOffsetLabel('2026-03-15T09:30', undefined)).toBe('');
  });
});
