/**
 * 日期选择（T2-10）。
 *
 * 三层分工：`calendar.ts` 只管日期（`@internationalized/date` + `Intl`），本文件只管
 * 交互与 `data-scui-*` 契约，`date-picker.scss` 只管视觉。
 *
 * 弹层内联在根节点里（`position: absolute`），不走 Portal：SSR 只输出输入框骨架，
 * 日历仅在客户端展开时挂载，所以服务端零 `today()` 调用、首帧与客户端一致。
 *
 * `editing` 状态机（`docs/04 §5.4` 点名的 bug 高发区）：
 *  输入框文本 = `editing() ? draft() : formatDate(当前值)`。
 *  - 点日历格 / 点「今天」：直接写值并退出编辑态；
 *  - 手输：只改 `draft`，失焦或回车才提交；
 *  - 提交时解析失败、越界或被 `disabledDate` 命中：**丢弃 draft 回到当前值**（可恢复）；
 *  - 受控方不回写时，退出编辑态即回弹到外部值，与其它控件口径一致。
 */
import {
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  For,
  Show,
  splitProps,
} from 'solid-js';
import type { JSX } from 'solid-js';

import { CSS_PREFIX } from '../../scope';
import { classNames } from '../../utils/class-names';
import { resolveValue } from '../../utils/resolve-value';
import { resolveStatus, useInputValue } from '../input/use-input-value';
import { TimePanel } from '../time-picker/TimePanel';
import { DEFAULT_TIME, formatTime, isTimeAllowed, parseTime, timeIso } from '../time-picker/time';
import type { TimeLimits, TimeValue } from '../time-picker/types';
import {
  buildMonthGrid,
  DEFAULT_ANCHOR,
  dayLabel,
  formatDate,
  isAllowed,
  monthLabel,
  moveFocus,
  NAV_KEYS,
  parseIso,
  shiftMonths,
  splitIso,
  todayIso,
  weekdayLabels,
  ZH_LOCALE,
  type DateLimits,
  type DateValue,
} from './calendar';
import { resolveTimeZone, zoneOffsetLabel } from './timezone';
import type { DatePickerProps } from './types';

export function DatePicker(props: DatePickerProps): JSX.Element {
  const [local, rest] = splitProps(props, [
    'value',
    'defaultValue',
    'onChange',
    'min',
    'max',
    'disabledDate',
    'format',
    'weekStartsOn',
    'placeholder',
    'size',
    'status',
    'disabled',
    'allowClear',
    'clearLabel',
    'todayLabel',
    'showTime',
    'showSeconds',
    'hour12',
    'disabledTime',
    'okLabel',
    'timeZone',
    'aria-label',
    'name',
    'class',
  ]);

  const bridge = useInputValue<HTMLInputElement>({
    value: () => local.value,
    defaultValue: () => local.defaultValue,
    // 值桥回调是「值 + 原生事件」两参；DatePicker 公共契约是单参，包一层避免透出 undefined。
    onChange: () => (local.onChange ? (next: string) => local.onChange?.(next) : undefined),
  });

  let control: HTMLInputElement | undefined;
  let root: HTMLDivElement | undefined;
  const dayButtons = new Map<string, HTMLButtonElement>();
  /** 是否要在本次「开弹层 / 移动焦点」后把 DOM 焦点交给日历格（仅键盘路径置真）。 */
  let pendingGridFocus = false;

  const calendarId = `${CSS_PREFIX}date-calendar-${createUniqueId()}`;

  const [draft, setDraft] = createSignal('');
  const [editing, setEditing] = createSignal(false);
  const [open, setOpen] = createSignal(false);
  const [focused, setFocused] = createSignal<DateValue>(DEFAULT_ANCHOR);

  const pattern = () => local.format ?? 'YYYY-MM-DD';
  const weekStart = () => local.weekStartsOn ?? 'mon';
  const size = () => local.size ?? 'medium';
  const disabled = createMemo(
    () => Boolean(resolveValue(local.disabled ?? false)) || (bridge.field?.disabled() ?? false),
  );
  const invalid = () => resolveStatus(local.status, bridge.field) === 'error';

  const minDate = createMemo<DateValue | null>(() =>
    local.min ? parseIso(resolveValue(local.min)) : null,
  );
  const maxDate = createMemo<DateValue | null>(() =>
    local.max ? parseIso(resolveValue(local.max)) : null,
  );
  const limits = createMemo<DateLimits>(() => ({
    min: minDate(),
    max: maxDate(),
    disabledDate: local.disabledDate,
  }));

  const showTime = () => local.showTime === true;
  const withSeconds = () => local.showSeconds === true;
  const twelve = () => Boolean(resolveValue(local.hour12 ?? false));
  const timePattern = () => (twelve() ? 'A ' : '') + (withSeconds() ? 'HH:mm:ss' : 'HH:mm');

  /** `showTime` 时值是 `YYYY-MM-DDTHH:mm[:ss]`，拆开后日期 / 时间各自复用既有内核。 */
  const valueParts = createMemo(() => splitIso(bridge.value()));
  const selected = createMemo<DateValue | null>(() => parseIso(valueParts().date));
  const selectedTime = createMemo(() => parseTime(valueParts().time) ?? { ...DEFAULT_TIME });
  const timeLimits = createMemo<TimeLimits>(() => ({ disabledTime: local.disabledTime }));
  const selectedIso = () => selected()?.toString() ?? '';
  const focusedIso = () => focused().toString();

  /** 时区只做显示映射；非法名归一成 undefined，绝不参与值的解析或合成。 */
  const zone = createMemo(() => resolveTimeZone(resolveValue(local.timeZone)));
  /** 面板偏移标签按「当前选中日期 + 时间」算，未选中时用聚焦日与固定锚点时间。 */
  const offsetLabel = () =>
    zoneOffsetLabel(`${selectedIso() || focusedIso()}T${valueParts().time || '00:00'}`, zone());

  /** 组合完整值；无 `showTime` 时完全等价于原来的 `YYYY-MM-DD`。 */
  const combine = (dateIso: string, time: TimeValue): string =>
    showTime() ? `${dateIso}T${timeIso(time, withSeconds())}` : dateIso;

  // 编辑态显示 draft；否则显示按 format 格式化的当前值（非法存量值原样回显，避免吞数据）。
  const display = createMemo(() => {
    if (editing()) return draft();
    const date = selected();
    if (!date) return bridge.value();
    const base = formatDate(date, pattern());
    return showTime() ? `${base} ${formatTime(selectedTime(), timePattern(), twelve())}` : base;
  });

  const grid = createMemo(() =>
    buildMonthGrid(focused(), { weekStart: weekStart(), limits: limits() }),
  );

  createEffect(() => {
    if (!open()) return;
    const iso = focused().toString();
    if (!pendingGridFocus) return;
    pendingGridFocus = false;
    // 等 `For` 把本月节点插进 DOM 后再移交焦点，避免焦点落到已卸载的旧格上。
    queueMicrotask(() => dayButtons.get(iso)?.focus());
  });

  const close = (restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) control?.focus();
  };

  const commit = (iso: string) => {
    if (iso !== bridge.value()) bridge.setValue(iso);
    setDraft('');
    setEditing(false);
  };

  const clear = () => {
    commit('');
    close(false);
    control?.focus();
  };

  const confirmDraft = () => {
    if (!editing()) return;
    if (showTime()) {
      const [datePart, timePart] = draft().trim().split('T');
      const parsedDate = datePart ? parseIso(datePart) : null;
      const parsedTime = timePart ? parseTime(timePart) : null;
      if (
        parsedDate &&
        isAllowed(parsedDate, limits()) &&
        parsedTime &&
        isTimeAllowed(parsedTime, timeLimits())
      ) {
        commit(combine(parsedDate.toString(), parsedTime));
      }
    } else {
      const parsed = parseIso(draft());
      if (parsed && isAllowed(parsed, limits())) commit(parsed.toString());
    }
    setDraft('');
    setEditing(false);
  };

  const choose = (date: DateValue) => {
    if (disabled() || !isAllowed(date, limits())) return;
    commit(combine(date.toString(), selectedTime()));
    // 带时间时先留着弹层让用户继续选时间，点「确定」才收起。
    if (!showTime()) close(true);
  };

  const chooseTime = (iso: string): void => {
    const date = selected();
    const time = parseTime(iso);
    if (!date || !time) return;
    commit(combine(date.toString(), time));
  };

  const cancel = (): void => {
    // 受控值未回写的 draft 已在每次 commit 时清掉；这里只做关闭。
    close(true);
  };

  const openCalendar = () => {
    if (disabled()) return;
    setFocused(selected() ?? minDate() ?? DEFAULT_ANCHOR);
    setOpen(true);
  };

  const onControlKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (event.key === 'Enter') {
      if (open()) {
        event.preventDefault();
        choose(focused());
        return;
      }
      confirmDraft();
      return;
    }
    if (!NAV_KEYS.includes(event.key)) return;
    event.preventDefault();
    pendingGridFocus = true;
    if (!open()) {
      openCalendar();
      return;
    }
    setFocused(moveFocus(focused(), event.key, weekStart()));
  };

  const onPopupKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close(true);
      return;
    }
    // Tab 只负责离开弹层，不让焦点在 42 个格子间空转。
    if (event.key === 'Tab') {
      setOpen(false);
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      choose(focused());
      return;
    }
    if (!NAV_KEYS.includes(event.key)) return;
    event.preventDefault();
    pendingGridFocus = true;
    setFocused(moveFocus(focused(), event.key, weekStart()));
  };

  const chooseToday = () => {
    const date = parseIso(todayIso(zone()));
    if (date) choose(date);
  };

  return (
    <div
      {...rest}
      ref={(element) => {
        root = element;
      }}
      class={classNames(`${CSS_PREFIX}date-picker`, local.class)}
      data-scui-role="date-picker"
      data-scui-size={size()}
      data-scui-invalid={invalid() ? 'true' : 'false'}
      data-scui-disabled={disabled() ? '' : undefined}
      data-scui-open={open() ? '' : undefined}
      data-scui-timezone={zone()}
      lang={ZH_LOCALE}
      onFocusOut={(event) => {
        const next = event.relatedTarget;
        // Solid on* 是事件委托，currentTarget 在 handler 里不是根节点（T4-13 实测）；
        // showTime 内嵌时间面板后必须靠 ref 判定，否则点时间列会误关日历弹层。
        if (next instanceof Node && root?.contains(next)) return;
        setOpen(false);
      }}
    >
      <input
        {...(bridge.field ? bridge.field.aria() : {})}
        ref={(element) => {
          control = element;
        }}
        class={`${CSS_PREFIX}date-picker__input`}
        data-scui-role="date-input"
        type="text"
        name={local.name}
        value={display()}
        placeholder={local.placeholder ?? 'YYYY-MM-DD'}
        aria-label={local['aria-label'] ?? '日期'}
        aria-invalid={invalid() ? 'true' : 'false'}
        // WAI-ARIA 1.2 的「可编辑 combobox + dialog 弹层」：input 裸挂 aria-expanded 会被
        // axe 判 aria-allowed-attr(critical)（textbox 不允许该状态），必须显式声明 combobox。
        role="combobox"
        aria-haspopup="dialog"
        aria-expanded={open() ? 'true' : 'false'}
        aria-controls={open() ? calendarId : undefined}
        autocomplete="off"
        disabled={disabled()}
        onInput={(event) => {
          setDraft(event.currentTarget.value);
          setEditing(true);
        }}
        onClick={() => {
          if (!open()) openCalendar();
        }}
        onBlur={confirmDraft}
        onKeyDown={onControlKeyDown}
      />

      <Show when={local.allowClear && bridge.value().length > 0 && !disabled()}>
        <button
          type="button"
          class={`${CSS_PREFIX}date-picker__clear`}
          data-scui-role="date-clear"
          aria-label={local.clearLabel ?? '清除'}
          tabIndex={-1}
          onClick={clear}
        >
          <svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden="true">
            <path
              d="M4 4l8 8M12 4l-8 8"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
            />
          </svg>
        </button>
      </Show>

      <Show when={open()}>
        <div
          class={`${CSS_PREFIX}date-picker__popup`}
          data-scui-role="calendar-popup"
          role="dialog"
          aria-modal="false"
          aria-label={`${monthLabel(focused())}，选择日期`}
          onKeyDown={onPopupKeyDown}
        >
          <div class={`${CSS_PREFIX}date-picker__header`}>
            <button
              type="button"
              class={`${CSS_PREFIX}date-picker__nav`}
              data-scui-role="month-prev"
              aria-label="上个月"
              onClick={() => setFocused(shiftMonths(focused(), -1))}
            >
              ‹
            </button>
            <span class={`${CSS_PREFIX}date-picker__month`} data-scui-role="month-label">
              {monthLabel(focused())}
            </span>
            <button
              type="button"
              class={`${CSS_PREFIX}date-picker__nav`}
              data-scui-role="month-next"
              aria-label="下个月"
              onClick={() => setFocused(shiftMonths(focused(), 1))}
            >
              ›
            </button>
          </div>

          {/* 用真实 table / th / td 承载日历语义，不在 div 上硬挂角色，也不给 td 强挂
              role=gridcell：非交互原生元素挂交互角色会被 biome 判 a11y 错误，且 aria-selected
              无处安放。选中态改由格子按钮的 aria-pressed 表达（与 S-05 试点同一取舍）。 */}
          <table
            id={calendarId}
            class={`${CSS_PREFIX}date-picker__calendar`}
            data-scui-role="calendar"
            aria-label={monthLabel(focused())}
          >
            <thead>
              <tr data-scui-role="weekdays">
                <For each={weekdayLabels(weekStart())}>
                  {(label) => <th scope="col">{label}</th>}
                </For>
              </tr>
            </thead>
            <tbody>
              <For each={grid()}>
                {(week) => (
                  <tr>
                    <For each={week}>
                      {(cell) => (
                        <td>
                          <button
                            type="button"
                            ref={(element) => {
                              dayButtons.set(cell.iso, element);
                            }}
                            class={`${CSS_PREFIX}date-picker__day`}
                            data-scui-day={cell.iso}
                            data-scui-outside={cell.outside ? '' : undefined}
                            data-scui-disabled={cell.disabled ? '' : undefined}
                            data-scui-selected={cell.iso === selectedIso() ? '' : undefined}
                            aria-label={dayLabel(cell.date)}
                            aria-pressed={cell.iso === selectedIso() ? 'true' : 'false'}
                            aria-disabled={cell.disabled ? 'true' : undefined}
                            disabled={cell.disabled}
                            tabindex={cell.iso === focusedIso() ? 0 : -1}
                            onClick={() => choose(cell.date)}
                          >
                            {cell.date.day}
                          </button>
                        </td>
                      )}
                    </For>
                  </tr>
                )}
              </For>
            </tbody>
          </table>

          <Show when={showTime()}>
            <div class={`${CSS_PREFIX}date-picker__time`}>
              <TimePanel
                value={timeIso(selectedTime(), withSeconds())}
                onChange={chooseTime}
                showSeconds={withSeconds()}
                hour12={twelve()}
                limits={timeLimits()}
                disabled={disabled()}
              />
            </div>
          </Show>

          <div class={`${CSS_PREFIX}date-picker__footer`}>
            <Show when={showTime() && offsetLabel() !== ''}>
              <span class={`${CSS_PREFIX}date-picker__zone`} data-scui-role="date-zone">
                {offsetLabel()}
              </span>
            </Show>
            <button
              type="button"
              class={`${CSS_PREFIX}date-picker__action`}
              data-scui-role="date-today"
              onClick={chooseToday}
            >
              {local.todayLabel ?? '今天'}
            </button>
            <Show when={showTime()}>
              <button
                type="button"
                class={`${CSS_PREFIX}date-picker__action`}
                data-scui-role="date-cancel"
                onClick={cancel}
              >
                取消
              </button>
              <button
                type="button"
                class={`${CSS_PREFIX}date-picker__action`}
                data-scui-role="date-ok"
                onClick={() => close(true)}
              >
                {local.okLabel ?? '确定'}
              </button>
            </Show>
          </div>
        </div>
      </Show>
    </div>
  );
}
