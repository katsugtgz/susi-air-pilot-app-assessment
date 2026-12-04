<script setup lang="ts">
import type { ActionItem, ActionItemKind, ActionItemSeverity } from '~/composables/useOpsBriefing'

type ActionCenterItem = ActionItem & { readonly to?: string }
type ActionRoute = '/home' | '/schedule' | '/logbook' | '/more' | '/documents'

interface Props {
  items: readonly ActionCenterItem[]
}
const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'navigate', payload: { item: ActionCenterItem; to: string }): void
}>()

const badgeVariant = computed<'safe' | 'expired' | 'soon' | 'neutral'>(() => {
  if (props.items.length === 0) return 'safe'
  if (props.items.some((item) => item.severity === 'danger')) return 'expired'
  if (props.items.some((item) => item.severity === 'warning')) return 'soon'
  return 'neutral'
})

const ROUTE_BY_KIND: Record<ActionItemKind, ActionRoute> = {
  'next-duty': '/schedule',
  'document-expired': '/documents',
  'document-soon': '/documents',
  'logbook-incomplete': '/logbook',
}

const ICON_BY_SEVERITY: Record<ActionItemSeverity, string> = {
  danger: 'alert-octagon',
  warning: 'alert-triangle',
  info: 'info',
}

function navigate(item: ActionCenterItem) {
  emit('navigate', { item, to: item.to ?? ROUTE_BY_KIND[item.kind] })
}
</script>

<template>
  <article class="action-center" aria-labelledby="action-center-title">
    <header class="action-center__header">
      <h2 id="action-center-title" class="action-center__title">Action Center</h2>
      <Badge
        :variant="badgeVariant"
        :label="items.length > 0 ? `${items.length} open` : 'All clear'"
      />
    </header>

    <p v-if="items.length === 0" class="action-center__empty">
      No open actions right now.
    </p>

    <ul v-else class="action-center__list">
      <li v-for="item in items" :key="item.id" class="action-center__item">
        <button
          type="button"
          class="action-center__row"
          :class="`action-center__row--${item.severity}`"
          :data-action-id="item.id"
          @click="navigate(item)"
        >
          <span class="action-center__icon" :class="`action-center__icon--${item.severity}`">
            <Icon :name="ICON_BY_SEVERITY[item.severity]" :size="16" decorative />
          </span>
          <span class="action-center__copy">
            <span class="action-center__row-title">{{ item.title }}</span>
            <span class="action-center__row-body">{{ item.body }}</span>
          </span>
          <Icon name="chevron-right" :size="16" decorative class="action-center__chevron" />
        </button>
      </li>
    </ul>
  </article>
</template>

<style scoped lang="scss">
.action-center {
  display: flex;
  flex-direction: column;
  background: var(--color-surface);
  border: 1px solid var(--color-border-subtle);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-sm);
  overflow: hidden;

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    padding: var(--space-4) var(--space-4) var(--space-3);
    border-bottom: 1px solid var(--color-border-subtle);
  }

  &__title {
    margin: 0;
    color: var(--color-text-primary);
    font-size: var(--fs-lg);
    font-weight: var(--fw-bold);
    letter-spacing: -0.015em;
    line-height: 1.25;
  }

  &__empty {
    margin: 0;
    padding: var(--space-5) var(--space-4);
    color: var(--color-text-secondary);
    font-size: var(--fs-base-sm);
    text-align: center;
  }

  &__list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
  }

  &__item {
    border-bottom: 1px solid var(--color-border-subtle);

    &:last-child {
      border-bottom: 0;
    }
  }

  &__row {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    width: 100%;
    min-height: 48px;
    padding: 10px var(--space-4);
    border: 0;
    background: transparent;
    cursor: pointer;
    font: inherit;
    text-align: left;
    transition: background 0.14s ease;

    &:hover {
      background: var(--color-surface-alt);
    }

    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: -2px;
      box-shadow: inset 0 0 0 2px var(--color-red);
    }
  }

  &__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: var(--radius-md);
    flex-shrink: 0;

    &--danger {
      background: var(--color-expired-bg);
      color: var(--color-expired-fg);
    }

    &--warning {
      background: var(--color-soon-bg);
      color: var(--color-soon-fg);
    }

    &--info {
      background: var(--color-info-bg);
      color: var(--color-info-fg);
    }
  }

  &__copy {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
  }

  &__row-title {
    color: var(--color-text-primary);
    font-size: var(--fs-base-sm);
    font-weight: var(--fw-semibold);
    line-height: 1.3;
    font-variant-numeric: tabular-nums;
  }

  &__row-body {
    color: var(--color-text-muted);
    font-size: var(--fs-sm);
    line-height: 1.3;
    font-variant-numeric: tabular-nums;
  }

  &__chevron {
    color: var(--color-text-muted);
    flex-shrink: 0;
    transition: transform 0.15s ease, color 0.15s ease;
  }

  &__row:hover &__chevron {
    color: var(--color-text-primary);
    transform: translateX(2px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .action-center__chevron {
    transition: none;
    transform: none !important;
  }
}
</style>
