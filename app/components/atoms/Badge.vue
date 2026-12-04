<script setup lang="ts">
/**
 * Badge
 * Pill-shaped status indicator. Variants map to document expiry status
 * (safe/soon/expired) plus a neutral default.
 */
interface Props {
  variant?: 'safe' | 'soon' | 'expired' | 'neutral'
  label?: string
  /** Show semantic status dot (set false for metadata pills like version numbers). */
  dot?: boolean
}
withDefaults(defineProps<Props>(), { variant: 'neutral', dot: true })
</script>

<template>
  <span class="badge" :class="[`badge--${variant}`, { 'badge--plain': !dot }]">
    <span v-if="dot" class="badge__dot" aria-hidden="true" />
    <span class="badge__label"><slot>{{ label }}</slot></span>
  </span>
</template>

<style scoped lang="scss">
.badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px var(--space-2);
  border-radius: var(--radius-full);
  border: 1px solid transparent;
  font-size: var(--fs-xs);
  font-weight: var(--fw-semibold);
  letter-spacing: 0.03em;
  text-transform: uppercase;
  line-height: 1.3;
  white-space: nowrap;

  &--plain {
    text-transform: none;
    letter-spacing: 0.01em;
    font-variant-numeric: tabular-nums;
  }

  &__dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
    flex-shrink: 0;
  }

  &--safe {
    background: var(--color-safe-bg);
    border-color: var(--color-safe-border);
    color: var(--color-safe-fg);
  }

  &--soon {
    background: var(--color-soon-bg);
    border-color: var(--color-soon-border);
    color: var(--color-soon-fg);
  }

  &--expired {
    background: var(--color-expired-bg);
    border-color: var(--color-expired-border);
    color: var(--color-expired-fg);
  }

  &--neutral {
    background: var(--color-surface-alt);
    border-color: var(--color-border);
    color: var(--color-text-secondary);
  }
}
</style>
