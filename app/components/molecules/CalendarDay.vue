<script setup lang="ts">
/**
 * CalendarDay
 * One cell of the schedule month-grid. Rendered as a real <button> for
 * keyboard accessibility (Tab reaches every day; Enter/Space activates).
 *
 * - Empty (no schedule) → clean cell, optionally faded if out of month.
 * - With schedule → cell tinted by `baseColor`, base code shown underneath.
 * - Tick vs number badge:
 *     if count_logbooks === count_schedules → green tick
 *     else                                   → number badge with count_schedules
 */

import { resolveDutyColor } from '~/utils/dutyColors'

interface Props {
  date?: string // ISO yyyy-mm-dd, optional (out-of-month cells may omit)
  dayNumber?: number
  baseColor?: string
  baseName?: string
  dutyType?: string
  countSchedules?: number
  countLogbooks?: number
  isToday?: boolean
  isOutOfMonth?: boolean
}
const props = withDefaults(defineProps<Props>(), {
  countSchedules: 0,
  countLogbooks: 0,
  isToday: false,
  isOutOfMonth: false,
})

const hasSchedule = computed(() => !!props.dutyType)
const isComplete = computed(
  () => props.countSchedules > 0 && props.countLogbooks === props.countSchedules,
)

const { theme } = useTheme()
const effectiveColor = computed(() => resolveDutyColor(props.baseColor, theme.value === 'dark'))

// Build a descriptive aria-label from existing props so screen-reader users
// get the same information as sighted users without parsing visual badges.
const ariaLabel = computed(() => {
  const parts: string[] = []

  if (props.date) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(props.date)
    if (m) {
      const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
      parts.push(d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }))
    } else if (props.dayNumber != null) {
      parts.push(String(props.dayNumber))
    }
  } else if (props.dayNumber != null) {
    parts.push(String(props.dayNumber))
  }

  if (props.isToday) {
    parts.push('today')
  }

  if (props.isOutOfMonth) {
    parts.push('out of month')
  }

  if (props.dutyType) {
    parts.push(props.dutyType)
  }

  if (props.countSchedules > 0) {
    parts.push(`${props.countSchedules} flight${props.countSchedules === 1 ? '' : 's'}`)
    if (props.countLogbooks > 0) {
      parts.push(`${props.countLogbooks} logged`)
    }
  }

  return parts.join(', ')
})
</script>

<template>
  <button
    type="button"
    class="calendar-day"
    :class="{
      'calendar-day--out': isOutOfMonth,
      'calendar-day--today': isToday,
      'calendar-day--empty': !hasSchedule,
    }"
    :style="effectiveColor && hasSchedule ? { '--day-color': effectiveColor } : undefined"
    :aria-current="isToday ? 'date' : undefined"
    :aria-label="ariaLabel"
  >
    <span class="calendar-day__top">
      <span class="calendar-day__number">{{ dayNumber }}</span>
      <span v-if="isComplete" class="calendar-day__tick" aria-label="All flights logged">
        <Icon name="check" :size="10" :stroke-width="2.75" decorative />
      </span>
      <span v-else-if="hasSchedule && countSchedules > 0" class="calendar-day__count">
        {{ countSchedules }}
      </span>
    </span>
    <span v-if="hasSchedule && baseName" class="calendar-day__base">{{ baseName }}</span>
  </button>
</template>

<style scoped lang="scss">
.calendar-day {
  appearance: none;
  background: var(--color-surface);
  border: 1px solid var(--color-border-subtle);
  font: inherit;
  width: 100%;
  min-height: 54px;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: space-between;
  gap: 2px;
  padding: 5px 4px 5px 5px;
  border-radius: var(--radius-md);
  color: var(--color-text-primary);
  font-size: var(--fs-base-sm);
  font-weight: var(--fw-medium);
  cursor: pointer;
  transition:
    transform 0.1s ease,
    border-color 0.15s ease,
    box-shadow 0.15s ease,
    background 0.15s ease;

  @media (min-width: 640px) {
    min-height: 66px;
    padding: 7px 8px;
  }

  @media (min-width: 1024px) {
    min-height: 70px;
    padding: 8px 10px;
  }

  &:hover:not(.calendar-day--out) {
    border-color: var(--color-text-muted);
    box-shadow: var(--shadow-xs);
  }

  &:active:not(.calendar-day--out) {
    transform: scale(0.97);
  }

  // Duty-tinted cell with subtle visual weight and AA legibility
  &[style*='--day-color'] {
    background: color-mix(in srgb, var(--day-color) 14%, var(--color-surface));
    border-color: color-mix(in srgb, var(--day-color) 38%, var(--color-border-subtle));

    &:hover:not(.calendar-day--out) {
      background: color-mix(in srgb, var(--day-color) 21%, var(--color-surface));
      border-color: color-mix(in srgb, var(--day-color) 56%, var(--color-border-subtle));
    }
  }

  &--empty:not(.calendar-day--out) {
    background: var(--color-surface-alt);
    border-color: transparent;
  }

  &--out {
    background: transparent;
    border: 1px dashed var(--color-border);
    box-shadow: none;
    color: var(--color-text-muted);

    .calendar-day__number,
    .calendar-day__base {
      color: var(--color-text-muted);
      font-weight: var(--fw-medium);
    }

    &[style*='--day-color'] {
      background: color-mix(in srgb, var(--day-color) 7%, transparent);
      border-color: var(--color-border);
    }
  }

  &.calendar-day--today {
    border-color: var(--color-text-primary);
    box-shadow: inset 0 0 0 1px var(--color-text-primary);
  }

  &:focus-visible,
  &:focus-visible:hover {
    outline: 2px solid transparent;
    outline-offset: 2px;
    box-shadow: var(--shadow-focus);
    z-index: 1;
  }

  &.calendar-day--today:focus-visible,
  &.calendar-day--today:focus-visible:hover {
    box-shadow: inset 0 0 0 1px var(--color-text-primary), var(--shadow-focus);
  }

  &__top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 2px;
    width: 100%;
    min-height: 18px;
  }

  &__number {
    font-size: 11.5px;
    font-weight: var(--fw-bold);
    line-height: 1;
    font-variant-numeric: tabular-nums;
    color: var(--color-text-primary);

    @media (min-width: 640px) {
      font-size: var(--fs-base-sm);
    }
  }

  &--today &__number {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 18px;
    height: 18px;
    padding: 0 3px;
    border-radius: var(--radius-full);
    background: var(--color-accent-fill);
    color: var(--color-on-accent);
    font-size: 10.5px;

    @media (min-width: 640px) {
      min-width: 22px;
      height: 22px;
      padding: 0 4px;
      font-size: 12px;
    }
  }

  &__base {
    font-size: 10px;
    font-weight: var(--fw-bold);
    color: var(--color-text-secondary);
    letter-spacing: 0.03em;
    line-height: 1.1;
    text-align: left;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;

    @media (min-width: 640px) {
      font-size: var(--fs-xs);
    }
  }

  &__tick {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: var(--color-switch-on);
    color: var(--color-on-accent);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;

    @media (min-width: 640px) {
      width: 16px;
      height: 16px;
    }
  }

  &__count {
    min-width: 14px;
    height: 14px;
    padding: 0 3px;
    border-radius: var(--radius-full);
    background: var(--color-cal-count-bg);
    border: 1px solid var(--color-cal-count-border);
    color: var(--color-on-accent);
    font-size: 9.5px;
    font-weight: var(--fw-bold);
    font-variant-numeric: tabular-nums;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
    flex-shrink: 0;

    @media (min-width: 640px) {
      min-width: 17px;
      height: 17px;
      padding: 0 4px;
      font-size: 10px;
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .calendar-day {
    transition: none;
  }
}
</style>
