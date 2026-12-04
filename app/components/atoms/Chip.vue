<script setup lang="ts">
/**
 * Chip
 * Small dismissable tag. Slot for content; emits `dismiss`.
 */
interface Props {
  dismissable?: boolean
  selected?: boolean
}
defineProps<Props>()
const emit = defineEmits<{ (e: 'dismiss'): void }>()
</script>

<template>
  <span class="chip" :class="{ 'chip--selected': selected }">
    <span class="chip__label"><slot /></span>
    <button
      v-if="dismissable"
      type="button"
      class="chip__dismiss"
      aria-label="Remove"
      @click="emit('dismiss')"
    >
      ×
    </button>
  </span>
</template>

<style scoped lang="scss">
.chip {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-2);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  color: var(--color-text-primary);
  font-size: var(--fs-base-sm);
  font-weight: var(--fw-medium);
  line-height: 1.4;

  &--selected {
    background: var(--color-red-soft);
    border-color: var(--color-red);
    color: var(--color-red);
  }

  &__dismiss {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    padding: 0;
    background: transparent;
    border: 0;
    border-radius: 50%;
    color: var(--color-text-secondary);
    font-size: 14px;
    line-height: 1;
    cursor: pointer;

    &:hover {
      background: var(--color-overlay-strong);
      color: var(--color-text-primary);
    }

    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      box-shadow: var(--shadow-focus);
    }
  }
}
</style>
