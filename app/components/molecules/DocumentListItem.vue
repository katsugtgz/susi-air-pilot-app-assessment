<script setup lang="ts">
/**
 * DocumentListItem
 * Row showing a document label + expiry date + status badge. Status is derived
 * from useDocumentExpiry (pure function under the hood, easy to test).
 */
import { formatDateGB } from '~/utils/dates'

interface Props {
  label: string
  expiryDate: string
  today?: string
  warningDays?: number
}
const props = withDefaults(defineProps<Props>(), {
  today: '2026-05-31',
  warningDays: 30,
})

const expiry = computed(() =>
  computeDocumentExpiry({
    expiryDate: props.expiryDate,
    today: props.today,
    warningDays: props.warningDays,
  }),
)

const formattedDate = computed(() => formatDateGB(props.expiryDate))

const statusLabel = computed(() => {
  const { status, daysRemaining } = expiry.value
  if (status === 'expired') {
    const overdue = Math.abs(daysRemaining)
    return overdue === 0 ? 'Expired' : `${overdue}d overdue`
  }
  if (status === 'soon') return `${daysRemaining}d left`
  return 'Valid'
})
</script>

<template>
  <li class="document-list-item" :class="`document-list-item--${expiry.status}`">
    <div class="document-list-item__icon">
      <Icon name="file-text" :size="18" decorative />
    </div>
    <div class="document-list-item__main">
      <span class="document-list-item__label">{{ label }}</span>
      <span class="document-list-item__date">{{ formattedDate }}</span>
    </div>
    <Badge :variant="expiry.status" :label="statusLabel" />
  </li>
</template>

<style scoped lang="scss">
.document-list-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--color-border-subtle);
  transition: background 0.14s ease;

  &:last-child {
    border-bottom: 0;
  }

  &:hover {
    background: var(--color-surface-alt);
  }

  &__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    border-radius: var(--radius-md);
    background: var(--color-surface-alt);
    color: var(--color-text-secondary);
    flex-shrink: 0;
  }

  &--expired &__icon {
    background: var(--color-expired-bg);
    color: var(--color-expired-fg);
  }

  &--soon &__icon {
    background: var(--color-soon-bg);
    color: var(--color-soon-fg);
  }

  &--safe &__icon {
    background: var(--color-safe-bg);
    color: var(--color-safe-fg);
  }

  &__main {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 2px;
    line-height: 1.3;
    min-width: 0;
  }

  &__label {
    font-size: var(--fs-base);
    font-weight: var(--fw-semibold);
    color: var(--color-text-primary);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  &__date {
    font-size: var(--fs-sm);
    color: var(--color-text-muted);
    font-weight: var(--fw-medium);
    font-variant-numeric: tabular-nums;
  }
}
</style>
