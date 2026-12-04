<script setup lang="ts">
/**
 * SettingsListItem
 * Row used to build the grouped settings menu on the More page. Renders as
 * either a `<button>` (default) or `<a>` when `as="link"` + `href` are
 * supplied — so each entry keeps correct a11y semantics. Trailing slot can
 * show a Badge (for "Soon" / version pill) or a chevron Icon.
 *
 * Reuses the Icon + Badge atoms only — no new dependencies.
 */
interface Props {
  label: string
  icon?: string
  /** Trailing affordance: nothing, a Badge (use badgeLabel), or a chevron. */
  trailing?: 'none' | 'badge' | 'chevron'
  badgeLabel?: string
  badgeVariant?: 'safe' | 'soon' | 'expired' | 'neutral'
  /** Show semantic dot on trailing badge (set false for version pills). */
  badgeDot?: boolean
  /** Optional quiet context text displayed before the trailing chevron/badge. */
  value?: string
  /** Danger tint — used for Sign out. */
  danger?: boolean
  /** Render as an anchor (`as="link"` requires `href`) or static non-interactive row. */
  as?: 'button' | 'link' | 'static'
  href?: string
  /** Disable interaction. */
  disabled?: boolean
}
const props = withDefaults(defineProps<Props>(), {
  trailing: 'none',
  badgeVariant: 'neutral',
  badgeDot: true,
  danger: false,
  as: 'button',
  disabled: false,
})

const emit = defineEmits<{ (e: 'click', payload: MouseEvent): void }>()

function onClick(event: MouseEvent) {
  if (props.disabled) return
  emit('click', event)
}
</script>

<template>
  <div
    v-if="as === 'static'"
    class="settings-list-item settings-list-item--static"
    :class="{ 'settings-list-item--danger': danger }"
  >
    <span v-if="icon" class="settings-list-item__icon" :class="{ 'settings-list-item__icon--danger': danger }">
      <Icon :name="icon" :size="18" />
    </span>
    <span class="settings-list-item__label">{{ label }}</span>
    <span class="settings-list-item__trailing">
      <span v-if="value" class="settings-list-item__value">{{ value }}</span>
      <Badge v-if="trailing === 'badge'" :variant="badgeVariant" :label="badgeLabel" :dot="badgeDot" />
    </span>
  </div>

  <a
    v-else-if="as === 'link'"
    :href="disabled ? undefined : href"
    class="settings-list-item"
    :class="{ 'settings-list-item--danger': danger, 'settings-list-item--disabled': disabled }"
    :aria-disabled="disabled ? 'true' : undefined"
    @click="onClick"
  >
    <span v-if="icon" class="settings-list-item__icon" :class="{ 'settings-list-item__icon--danger': danger }">
      <Icon :name="icon" :size="18" />
    </span>
    <span class="settings-list-item__label">{{ label }}</span>
    <span class="settings-list-item__trailing">
      <span v-if="value" class="settings-list-item__value">{{ value }}</span>
      <Badge v-if="trailing === 'badge'" :variant="badgeVariant" :label="badgeLabel" :dot="badgeDot" />
      <Icon v-else-if="trailing === 'chevron'" name="chevron-right" :size="18" decorative />
    </span>
  </a>

  <button
    v-else
    type="button"
    class="settings-list-item"
    :class="{ 'settings-list-item--danger': danger, 'settings-list-item--disabled': disabled }"
    :disabled="disabled"
    @click="onClick"
  >
    <span v-if="icon" class="settings-list-item__icon" :class="{ 'settings-list-item__icon--danger': danger }">
      <Icon :name="icon" :size="18" />
    </span>
    <span class="settings-list-item__label">{{ label }}</span>
    <span class="settings-list-item__trailing">
      <span v-if="value" class="settings-list-item__value">{{ value }}</span>
      <Badge v-if="trailing === 'badge'" :variant="badgeVariant" :label="badgeLabel" :dot="badgeDot" />
      <Icon v-else-if="trailing === 'chevron'" name="chevron-right" :size="18" decorative />
    </span>
  </button>
</template>

<style scoped lang="scss">
.settings-list-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  width: 100%;
  min-height: 54px;
  padding: var(--space-3) var(--space-3);
  border: 0;
  border-radius: var(--radius-md);
  background: transparent;
  font-family: inherit;
  font-size: var(--fs-base);
  font-weight: var(--fw-semibold);
  color: var(--color-text-primary);
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  transition: background 0.15s ease;

  &:hover:not(.settings-list-item--disabled):not(.settings-list-item--static) {
    background: var(--color-surface-alt);
  }

  &:focus-visible {
    outline: 2px solid transparent;
    outline-offset: 2px;
    box-shadow: var(--shadow-focus);
  }

  &--static {
    cursor: default;
  }

  &__value {
    font-size: var(--fs-sm);
    font-weight: var(--fw-medium);
    color: var(--color-text-muted);
    font-variant-numeric: tabular-nums;
  }

  &__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: var(--radius-md);
    background: var(--color-surface-alt);
    color: var(--color-text-secondary);
    flex-shrink: 0;

    &--danger {
      background: var(--color-expired-bg);
      color: var(--color-expired-fg);
    }
  }

  &__label {
    flex: 1;
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__trailing {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    color: var(--color-text-muted);
    flex-shrink: 0;
  }

  &--danger {
    color: var(--color-expired-fg);
  }

  &--disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}
</style>
