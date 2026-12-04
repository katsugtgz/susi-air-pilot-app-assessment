<script setup lang="ts">
/**
 * LimitCard
 * One of the 4 daily/weekly/monthly/annual limit cards on the dashboard.
 * Uses ProgressRing as the central visual. The numeric "remaining" label
 * tweens via rAF to match the ring's 0.4s stroke-dashoffset transition.
 */
import { formatHours, formatHoursOrMinutes, roundHours } from '~/utils/format'

interface Props {
  label: string
  value: number
  limit: number
  unit?: string
  /** Override ProgressRing defaults (0.8 / 1.0). */
  warningThreshold?: number
  dangerThreshold?: number
}
const props = withDefaults(defineProps<Props>(), {
  unit: 'h',
  warningThreshold: 0.8,
  dangerThreshold: 1,
})

const state = computed<'safe' | 'warning' | 'danger'>(() => {
  const ratio = props.limit > 0 ? props.value / props.limit : 0
  if (ratio >= props.dangerThreshold) return 'danger'
  if (ratio >= props.warningThreshold) return 'warning'
  return 'safe'
})

const remaining = computed(() => Math.max(0, props.limit - props.value))

const prefersReducedMotion = computed(() => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
})

const TWEEN_DURATION = 400

const displayRemaining = ref(remaining.value)
let rafId: number | null = null

watch(remaining, (to, from) => {
  if (rafId !== null) cancelAnimationFrame(rafId)
  if (prefersReducedMotion.value) {
    displayRemaining.value = to
    return
  }
  const start = from ?? to
  const delta = to - start
  if (Math.abs(delta) < 0.01) {
    displayRemaining.value = to
    return
  }
  let startTime: number | null = null
  const step = (ts: number) => {
    if (startTime === null) startTime = ts
    const elapsed = ts - startTime
    const progress = Math.min(1, elapsed / TWEEN_DURATION)
    const eased = 1 - Math.pow(1 - progress, 3)
    displayRemaining.value = start + delta * eased
    if (progress < 1) {
      rafId = requestAnimationFrame(step)
    } else {
      rafId = null
    }
  }
  rafId = requestAnimationFrame(step)
})

onUnmounted(() => {
  if (rafId !== null) cancelAnimationFrame(rafId)
})

const remainingText = computed(() => formatHoursOrMinutes(displayRemaining.value, props.unit))
const limitText = computed(() => {
  const rounded = roundHours(props.limit)
  if (rounded >= 1000) {
    return `${rounded.toLocaleString('en-US', { maximumFractionDigits: 1 })}${props.unit}`
  }
  return formatHours(props.limit, props.unit)
})

function formatRingValue(n: number): string {
  const rounded = roundHours(n)
  return rounded.toLocaleString('en-US', {
    maximumFractionDigits: 1,
  })
}
</script>

<template>
  <div class="limit-card" :class="`limit-card--${state}`">
    <div class="limit-card__status-slot">
      <span v-if="state !== 'safe'" class="limit-card__status">
        <Icon
          :name="state === 'danger' ? 'alert-octagon' : 'alert-triangle'"
          :size="11"
          decorative
        />
        <span>{{ state === 'danger' ? 'At limit' : 'Near limit' }}</span>
      </span>
    </div>
    <ProgressRing
      :value="value"
      :max="limit"
      :unit="unit"
      :label="label"
      :warning-threshold="warningThreshold"
      :danger-threshold="dangerThreshold"
      :format-value="formatRingValue"
    />
    <div class="limit-card__meta">
      <span class="limit-card__remaining">
        <span class="limit-card__remaining-value">{{ remainingText }}</span>
        <span class="limit-card__remaining-label">left</span>
      </span>
      <span class="limit-card__limit">of {{ limitText }}</span>
    </div>
  </div>
</template>

<style scoped lang="scss">
.limit-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  gap: var(--space-2);
  background: var(--color-surface-alt);
  border: 1px solid var(--color-border-subtle);
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-3) var(--space-4);
  min-width: 0;
  transition: border-color 0.15s ease, transform 0.15s ease;

  &__status-slot {
    min-height: 22px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &--warning {
    background: var(--color-limit-warning-bg);
    border-color: var(--color-limit-warning-border);
  }

  &--danger {
    background: var(--color-limit-danger-bg);
    border-color: var(--color-limit-danger-border);
  }

  &__status {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 7px;
    border-radius: var(--radius-full);
    font-size: 10px;
    font-weight: var(--fw-bold);
    letter-spacing: 0.03em;
    text-transform: uppercase;
    line-height: 1.2;
  }

  &--warning &__status {
    color: var(--color-soon-fg);
    background: rgba(245, 158, 11, 0.14);
    border: 1px solid var(--color-soon-border);
  }

  &--danger &__status {
    color: var(--color-expired-fg);
    background: rgba(204, 26, 58, 0.12);
    border: 1px solid var(--color-expired-border);
  }

  &__meta {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
  }

  &__remaining {
    display: inline-flex;
    align-items: baseline;
    gap: 4px;
  }

  &__remaining-value {
    font-size: var(--fs-md);
    font-weight: var(--fw-bold);
    color: var(--color-text-primary);
    font-variant-numeric: tabular-nums;
  }

  &__remaining-label {
    font-size: var(--fs-xs);
    color: var(--color-text-secondary);
    font-weight: var(--fw-medium);
  }

  &__limit {
    font-size: var(--fs-xs);
    color: var(--color-text-secondary);
    font-variant-numeric: tabular-nums;
  }
}
</style>
