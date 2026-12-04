<script setup lang="ts">
/**
 * ProgressRing
 * SVG ring that fills 0..max. Auto-assigns warning/danger modifier when value
 * crosses thresholds (default 80% / 100% of max).
 */

interface Props {
  value: number
  max?: number
  size?: number
  stroke?: number
  warningThreshold?: number // fraction of max, e.g. 0.8
  dangerThreshold?: number // fraction of max, e.g. 1
  unit?: string
  label?: string
  /** Optional formatter for the center value text (e.g. to round floats). */
  formatValue?: (value: number) => string
}
const props = withDefaults(defineProps<Props>(), {
  max: 100,
  size: 96,
  stroke: 7,
  warningThreshold: 0.8,
  dangerThreshold: 1,
  unit: '',
  formatValue: undefined,
})

const clamped = computed(() => Math.max(0, Math.min(props.value, props.max)))
const ratio = computed(() => (props.max > 0 ? clamped.value / props.max : 0))

const radius = computed(() => (props.size - props.stroke) / 2)
const circumference = computed(() => 2 * Math.PI * radius.value)
// Round linecaps extend stroke/2 past each arc endpoint (total `stroke`
// across both ends). Scaling values strictly inside (0, 1) into
// [0, 1 - capClearance] accounts for that overhang monotonically so values like
// 97% and 99.3% remain visually distinct while never fusing into a 100% ring.
const visualRatio = computed(() => {
  if (ratio.value <= 0 || ratio.value >= 1) return ratio.value
  const minGap = Math.max(2, props.stroke * 0.25)
  const capClearance = (props.stroke + minGap) / circumference.value
  const maxVisualRatio = Math.max(0.02, 1 - capClearance)
  return ratio.value * maxVisualRatio
})
const dashOffset = computed(() => circumference.value * (1 - visualRatio.value))

const state = computed<'safe' | 'warning' | 'danger'>(() => {
  if (ratio.value >= props.dangerThreshold) return 'danger'
  if (ratio.value >= props.warningThreshold) return 'warning'
  return 'safe'
})

const valueText = computed(() =>
  typeof props.formatValue === 'function' ? props.formatValue(props.value) : String(props.value),
)

// Per-character split for the transitions.dev `t-digit-group` pop-in. The
// value span is :key'd on valueText so Vue re-mounts the group (replaying
// the keyframe) whenever the value changes.
const valueChars = computed(() => valueText.value.split(''))
// Last two chars ride in 1× / 2× --digit-stagger behind the leading digits.
function digitStagger(i: number, total: number): string | undefined {
  if (i === total - 2) return '1'
  if (i === total - 1) return '2'
  return undefined
}
const ariaLabel = computed(() => props.label?.trim() || 'Progress')
const ariaValueText = computed(() => `${valueText.value}${props.unit} of ${props.max}${props.unit}`)
</script>

<template>
  <div
    class="progress-ring"
    :class="`progress-ring--${state}`"
    role="progressbar"
    :aria-valuenow="clamped"
    :aria-valuemin="0"
    :aria-valuemax="max"
    :aria-label="ariaLabel"
    :aria-valuetext="ariaValueText"
  >
    <svg
      :width="size"
      :height="size"
      :viewBox="`0 0 ${size} ${size}`"
      class="progress-ring__svg"
      aria-hidden="true"
    >
      <circle
        class="progress-ring__track"
        :cx="size / 2"
        :cy="size / 2"
        :r="radius"
        fill="none"
        :stroke-width="stroke"
      />
      <circle
        class="progress-ring__value"
        :cx="size / 2"
        :cy="size / 2"
        :r="radius"
        fill="none"
        :stroke-width="stroke"
        stroke-linecap="round"
        :stroke-dasharray="circumference"
        :stroke-dashoffset="dashOffset"
        :transform="`rotate(-90 ${size / 2} ${size / 2})`"
      />
    </svg>
    <div class="progress-ring__center" aria-hidden="true">
      <span
        :key="valueText"
        class="progress-ring__value-text t-digit-group is-animating"
        :class="{
          'progress-ring__value-text--compact': valueText.length >= 5,
          'progress-ring__value-text--extra-compact': valueText.length >= 7,
        }"
      >
        <span
          v-for="(ch, i) in valueChars"
          :key="i"
          class="t-digit"
          :data-stagger="digitStagger(i, valueChars.length)"
        >{{ ch }}</span
        ><span v-if="unit" class="progress-ring__unit">{{ unit }}</span>
      </span>
      <span v-if="label" class="progress-ring__label">{{ label }}</span>
    </div>
  </div>
</template>

<style scoped lang="scss">
.progress-ring {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;

  &__svg {
    display: block;
  }

  &__track {
    stroke: var(--color-ring-track);
  }

  &__value {
    transition: stroke-dashoffset 0.4s ease, stroke 0.2s ease;
  }

  &--safe &__value {
    stroke: var(--color-ring-safe);
  }
  &--warning &__value {
    stroke: var(--color-ring-warning);
  }
  &--danger &__value {
    stroke: var(--color-ring-danger);
  }

  &__center {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    line-height: 1.1;
  }

  &__value-text {
    font-size: 16px;
    font-weight: var(--fw-bold);
    color: var(--color-text-primary);
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.02em;

    &--compact {
      font-size: 13.5px;
      letter-spacing: -0.03em;
    }

    &--extra-compact {
      font-size: 12.5px;
      letter-spacing: -0.035em;
    }
  }

  &__unit {
    font-size: var(--fs-xs);
    font-weight: var(--fw-semibold);
    color: var(--color-text-secondary);
    margin-left: 1px;
  }

  &__label {
    font-size: var(--fs-xs);
    color: var(--color-text-secondary);
    margin-top: 2px;
  }
}

/* transitions.dev — number pop-in (02-number-pop-in.md), pasted verbatim.
   Reads --digit-* motion tokens from transitions-root.css. */
@keyframes t-digit-pop-in {
  0%   {
    transform: translate(
      calc(var(--digit-distance) * var(--digit-dir-x)),
      calc(var(--digit-distance) * var(--digit-dir-y))
    );
    opacity: 0;
    filter: blur(var(--digit-blur));
  }
  100% { transform: translate(0, 0); opacity: 1; filter: blur(0); }
}

.t-digit-group {
  display: inline-flex;
  align-items: baseline;
}
.t-digit {
  display: inline-block;
  will-change: transform, opacity, filter;
}
.t-digit-group.is-animating .t-digit {
  animation: t-digit-pop-in var(--digit-dur) var(--digit-ease) both;
}
.t-digit-group.is-animating .t-digit[data-stagger="1"] {
  animation-delay: var(--digit-stagger);
}
.t-digit-group.is-animating .t-digit[data-stagger="2"] {
  animation-delay: calc(var(--digit-stagger) * 2);
}

@media (prefers-reduced-motion: reduce) {
  .t-digit-group .t-digit { animation: none !important; }
}
</style>
