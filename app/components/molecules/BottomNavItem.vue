<script setup lang="ts">
/**
 * BottomNavItem
 * Single tab item for the bottom navigation bar.
 */

interface Props {
  label: string
  icon: string
  active?: boolean
  badge?: number | string
}
withDefaults(defineProps<Props>(), { active: false })
defineEmits<{ (e: 'click'): void }>()
</script>

<template>
  <button
    type="button"
    class="bottom-nav-item"
    :class="{ 'bottom-nav-item--active': active }"
    :aria-current="active ? 'page' : undefined"
    @click="$emit('click')"
  >
    <span class="bottom-nav-item__icon-wrap">
      <Icon :name="icon" :size="22" />
      <span
        v-if="badge !== undefined"
        class="bottom-nav-item__badge t-badge"
        data-open="true"
      >{{ badge }}</span>
    </span>
    <span class="bottom-nav-item__label">{{ label }}</span>
  </button>
</template>

<style scoped lang="scss">
/* transitions.dev — notification badge (03-notification-badge.md), pasted
   verbatim. The badge is v-if'd (spec: absent when undefined), so it mounts
   with data-open="true" and the slide-in keyframe plays on appearance.
   Reads --badge-* tokens from transitions-root.css. The BEM rule below wins
   positioning (later in source) while t-badge supplies the motion. */
@keyframes t-badge-slide-in {
  from { transform: translate(var(--badge-offset-x), var(--badge-offset-y)); }
  to   { transform: translate(0, 0); }
}

.t-badge {
  position: absolute;
  top: -6px;
  right: -8px;
  pointer-events: none;
  will-change: transform;
}
.t-badge[data-open="true"] {
  animation: t-badge-slide-in var(--badge-slide-dur) var(--badge-slide-ease);
}

.t-badge-dot {
  display: block;
  transform-origin: center;
  transform: scale(1);
  opacity: 1;
  filter: blur(0);
  transition:
    transform var(--badge-pop-dur)  var(--badge-pop-ease),
    opacity   var(--badge-fade-dur) var(--badge-pop-ease),
    filter    var(--badge-pop-dur)  var(--badge-pop-ease);
  will-change: transform, opacity, filter;
}
.t-badge[data-open="false"] .t-badge-dot {
  transform: scale(0);
  opacity: 0;
  filter: blur(var(--badge-blur));
  transition:
    transform var(--badge-pop-close-dur)  var(--badge-close-ease),
    opacity   var(--badge-fade-close-dur) var(--badge-close-ease),
    filter    var(--badge-pop-close-dur)  var(--badge-close-ease);
}

@media (prefers-reduced-motion: reduce) {
  .t-badge, .t-badge-dot { animation: none !important; transition: none !important; }
}

.bottom-nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 6px var(--space-1);
  background: transparent;
  border: 0;
  border-radius: var(--radius-md);
  color: var(--color-text-secondary);
  cursor: pointer;
  min-width: 0;
  min-height: 48px;
  flex: 1;
  transition: color 0.15s ease, background 0.15s ease;

  &--active {
    color: var(--color-red);
  }

  &--active &__icon-wrap {
    background: var(--color-red-soft);
  }

  &--active &__label {
    font-weight: var(--fw-bold);
  }

  &:hover:not(.bottom-nav-item--active) {
    color: var(--color-text-primary);
    background: var(--color-overlay);
  }

  &:focus-visible {
    outline: 2px solid transparent;
    outline-offset: 2px;
    box-shadow: var(--shadow-focus);
  }

  &__icon-wrap {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 28px;
    border-radius: var(--radius-full);
    transition: background 0.18s ease;
  }

  &__label {
    font-size: var(--fs-xs);
    font-weight: var(--fw-semibold);
    line-height: 1.2;
    letter-spacing: 0.01em;
  }

  &__badge {
    position: absolute;
    top: -3px;
    right: 2px;
    min-width: 16px;
    height: 16px;
    padding: 0 4px;
    background: var(--color-accent-fill);
    color: var(--color-on-accent);
    border-radius: var(--radius-full);
    font-size: 10px;
    font-weight: var(--fw-bold);
    font-variant-numeric: tabular-nums;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
  }
}
</style>
