<script setup lang="ts">
/**
 * Documents page — full document list with status filter chips.
 *
 * Reads the documents store (the only JSON consumer per the atomic contract),
 * computes expiry + filter buckets via the pure `useDocumentFilter`
 * composable, and reuses `MyDocumentsList`/`DocumentListItem` for rendering.
 * Back button returns to /more. Default layout keeps the bottom nav.
 */
import { navigateTo } from '#app'
import { useDocumentsStore } from '~/stores/documents'
import type { DocumentFilterKey } from '~/composables/useDocumentFilter'

definePageMeta({ layout: 'default' })

const documentsStore = useDocumentsStore()

const activeFilter = ref<DocumentFilterKey>('all')

const { filtered, counts } = useDocumentFilter(
  () => documentsStore.documentsWithExpiry,
  activeFilter,
)

function cleanDocumentTitle(label: string): string {
  return label
    .replace(/\s+Exp\.\s*Date$/i, '')
    .replace(/\s+Date$/i, '')
    .trim()
}

const URGENCY_RANK: Record<'expired' | 'soon' | 'safe', number> = {
  expired: 0,
  soon: 1,
  safe: 2,
}
const sortedFiltered = computed(() =>
  [...filtered.value]
    .sort(
      (a, b) => URGENCY_RANK[a.status] - URGENCY_RANK[b.status] || a.expiryDate.localeCompare(b.expiryDate),
    )
    .map((doc) => ({ ...doc, label: cleanDocumentTitle(doc.label) })),
)

const summaryText = computed(() => {
  const parts: string[] = []
  if (counts.value.expired > 0) parts.push(`${counts.value.expired} expired`)
  if (counts.value.soon > 0) parts.push(`${counts.value.soon} expiring soon`)
  if (counts.value.valid > 0) parts.push(`${counts.value.valid} valid`)
  return parts.join(' · ')
})

const FILTERS: Array<{ key: DocumentFilterKey; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'valid', label: 'Valid' },
  { key: 'soon', label: 'Expiring soon' },
  { key: 'expired', label: 'Expired' },
]

function back() {
  navigateTo('/more')
}
</script>

<template>
  <div class="documents-page">
    <header class="documents-page__header">
      <button type="button" class="documents-page__back" aria-label="Back to More" @click="back">
        <Icon name="chevron-left" :size="22" class="documents-page__back-icon" />
      </button>
      <div class="documents-page__heading">
        <h1 class="documents-page__title">Documents</h1>
        <span v-if="summaryText" class="documents-page__subtitle">{{ summaryText }}</span>
      </div>
    </header>

    <div class="documents-page__chips" role="group" aria-label="Document status filter">
      <button
        v-for="f in FILTERS"
        :key="f.key"
        type="button"
        class="documents-page__chip"
        :class="{ 'documents-page__chip--active': activeFilter === f.key }"
        :aria-pressed="activeFilter === f.key ? 'true' : 'false'"
        @click="activeFilter = f.key"
      >
        <span class="documents-page__chip-label">{{ f.label }}</span>
        <span class="documents-page__chip-count">{{ counts[f.key] }}</span>
      </button>
    </div>

    <MyDocumentsList
      v-if="sortedFiltered.length > 0"
      :documents="sortedFiltered"
      :today="documentsStore.today"
      :warning-days="documentsStore.warningDays"
      title=""
    />
    <p v-else class="documents-page__empty">No documents match this filter.</p>
  </div>
</template>

<style scoped lang="scss">
.documents-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: 0 var(--space-4) var(--space-4);

  &__header {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-4) 0 var(--space-1);
  }

  &__back {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    background: var(--color-surface);
    border: 1px solid var(--color-border-subtle);
    border-radius: var(--radius-full);
    box-shadow: var(--shadow-xs);
    color: var(--color-text-primary);
    cursor: pointer;
    flex-shrink: 0;
    transition: background 0.15s ease, border-color 0.15s ease;

    &:hover {
      background: var(--color-surface-alt);
      border-color: var(--color-border);
    }

    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      box-shadow: var(--shadow-focus);
    }
  }

  &__back-icon {
    transform: translateX(-1px);
  }

  &__heading {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &__title {
    margin: 0;
    font-size: var(--fs-2xl);
    font-weight: var(--fw-extrabold);
    letter-spacing: -0.02em;
    color: var(--color-text-primary);
    line-height: 1.15;
  }

  &__subtitle {
    font-size: var(--fs-sm);
    color: var(--color-text-muted);
    font-variant-numeric: tabular-nums;
  }

  &__chips {
    display: flex;
    gap: 6px;
    overflow-x: auto;
    scrollbar-width: none;
    &::-webkit-scrollbar { display: none; }
    padding: var(--space-1);
    margin: calc(var(--space-1) * -1);
    margin-bottom: 0;

    @media (min-width: 640px) {
      gap: var(--space-2);
    }
  }

  &__chip {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    min-height: 44px;
    padding: 0 12px;
    border-radius: var(--radius-pill);
    border: 1px solid var(--color-border);
    background: var(--color-surface);
    color: var(--color-text-primary);
    font-family: inherit;
    font-size: var(--fs-sm);
    font-weight: var(--fw-semibold);
    white-space: nowrap;
    cursor: pointer;
    box-shadow: var(--shadow-xs);
    transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;

    @media (min-width: 640px) {
      min-height: 38px;
      padding: 0 var(--space-4);
      font-size: var(--fs-base-sm);
    }

    &:hover {
      background: var(--color-surface-alt);
      border-color: var(--color-text-muted);
    }

    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      box-shadow: var(--shadow-focus);
    }

    &--active {
      background: var(--color-text-primary);
      border-color: var(--color-text-primary);
      color: var(--color-surface);
    }

    &--active:hover {
      background: var(--color-text-primary);
      border-color: var(--color-text-primary);
    }
  }

  &__chip-count {
    font-size: var(--fs-xs);
    font-weight: var(--fw-bold);
    font-variant-numeric: tabular-nums;
    color: var(--color-text-muted);
    line-height: 1;

    .documents-page__chip--active & {
      color: var(--color-surface);
      opacity: 0.78;
    }
  }

  &__empty {
    margin: var(--space-8) 0;
    text-align: center;
    color: var(--color-text-muted);
    font-size: var(--fs-base);
  }
}
</style>
