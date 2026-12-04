<script setup lang="ts">
/**
 * BottomNavigation
 * Fixed bottom tab bar. Props in (items, activeRoute); events out (navigate).
 * Per brief §5: items are Home · Schedule · Logbook · More (Logbook/More are
 * stubs in this phase — pages wiring happens in Phase 5).
 */
import type { NavItem } from '~/types'

interface Props {
  items: NavItem[]
  activeRoute: string
  /** When true, embeds a centered Copilot action button inside the mobile tab bar
   *  so AI Copilot is always 1 thumb-tap away without floating over page content. */
  showCopilotAction?: boolean
}
const props = withDefaults(defineProps<Props>(), {
  showCopilotAction: false,
})
defineEmits<{
  (e: 'navigate', to: string): void
  (e: 'open-copilot'): void
}>()

const leadingItems = computed(() =>
  props.showCopilotAction ? props.items.slice(0, Math.ceil(props.items.length / 2)) : props.items,
)
const trailingItems = computed(() =>
  props.showCopilotAction ? props.items.slice(Math.ceil(props.items.length / 2)) : [],
)
</script>

<template>
  <nav class="bottom-navigation" aria-label="Primary">
    <BottomNavItem
      v-for="item in leadingItems"
      :key="item.to"
      :label="item.label"
      :icon="item.icon"
      :badge="item.badge"
      :active="item.to === activeRoute"
      @click="$emit('navigate', item.to)"
    />
    <button
      v-if="showCopilotAction"
      type="button"
      class="bottom-navigation__copilot"
      aria-label="Open AI copilot"
      @click="$emit('open-copilot')"
    >
      <span class="bottom-navigation__copilot-pill" aria-hidden="true">
        <Icon name="sparkles" :size="18" decorative />
      </span>
      <span class="bottom-navigation__copilot-label">Copilot</span>
    </button>
    <BottomNavItem
      v-for="item in trailingItems"
      :key="item.to"
      :label="item.label"
      :icon="item.icon"
      :badge="item.badge"
      :active="item.to === activeRoute"
      @click="$emit('navigate', item.to)"
    />
  </nav>
</template>

<style scoped lang="scss">
.bottom-navigation {
  display: flex;
  align-items: stretch;
  justify-content: space-around;
  gap: 2px;
  padding: 6px var(--space-2);
  padding-bottom: max(8px, env(safe-area-inset-bottom));
  background: var(--color-nav-bg);
  border-top: 1px solid var(--color-border);
  box-shadow: var(--shadow-nav-bottom);
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 50;
  width: 100%;

  &__copilot {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    padding: 4px var(--space-2);
    background: transparent;
    border: 0;
    border-radius: var(--radius-md);
    cursor: pointer;
    min-width: 58px;
    min-height: 48px;
    flex: 1;
    color: var(--color-text-secondary);
    transition: transform 0.14s ease, color 0.14s ease;

    &:hover {
      color: var(--color-text-primary);

      .bottom-navigation__copilot-label {
        color: var(--color-text-primary);
      }
    }

    &:active {
      transform: scale(0.95);
    }

    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      box-shadow: var(--shadow-focus);
    }
  }

  &__copilot-pill {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 30px;
    border-radius: var(--radius-full);
    background: linear-gradient(145deg, var(--color-accent-fill) 0%, var(--color-accent-fill-hover) 100%);
    color: var(--color-on-accent);
    box-shadow: 0 3px 10px color-mix(in srgb, var(--color-accent-fill) 32%, transparent);
  }

  &__copilot-label {
    font-size: var(--fs-xs);
    font-weight: var(--fw-semibold);
    color: var(--color-text-secondary);
    line-height: 1.2;
    letter-spacing: 0.01em;
    transition: color 0.14s ease;
  }
}
</style>
