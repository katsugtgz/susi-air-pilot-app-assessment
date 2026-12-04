<script setup lang="ts">
/**
 * MyDocumentsList
 * Header + list of DocumentListItem. Per brief §3.1, the documents' today
 * reference is `mock-documents.json`'s `today` (2026-05-31).
 */
import type { DocumentRecord } from '~/types'

interface Props {
  documents: DocumentRecord[]
  today?: string
  warningDays?: number
  /** Optional section header; defaults to "My Documents". */
  title?: string
}
withDefaults(defineProps<Props>(), {
  today: '2026-05-31',
  warningDays: 30,
  title: 'My Documents',
})
</script>

<template>
  <section class="my-documents-list">
    <header v-if="title || $slots.action" class="my-documents-list__header">
      <h2 v-if="title" class="my-documents-list__title">{{ title }}</h2>
      <slot name="action" />
    </header>
    <ul class="my-documents-list__items">
      <DocumentListItem
        v-for="doc in documents"
        :key="doc.id"
        :label="doc.label"
        :expiry-date="doc.expiryDate"
        :today="today"
        :warning-days="warningDays"
      />
    </ul>
  </section>
</template>

<style scoped lang="scss">
.my-documents-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__title {
    margin: 0;
    font-size: var(--fs-lg);
    font-weight: var(--fw-bold);
    letter-spacing: -0.015em;
    color: var(--color-text-primary);
  }

  &__items {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    background: var(--color-surface);
    border: 1px solid var(--color-border-subtle);
    border-radius: var(--radius-card);
    box-shadow: var(--shadow-sm);
    overflow: hidden;

    @media (min-width: 1024px) {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--space-3);
      background: transparent;
      border: 0;
      border-radius: 0;
      box-shadow: none;
      overflow: visible;

      :deep(.document-list-item) {
        background: var(--color-surface);
        border: 1px solid var(--color-border-subtle);
        border-radius: var(--radius-card);
        box-shadow: var(--shadow-xs);
      }

      :deep(.document-list-item:last-child) {
        border-bottom: 1px solid var(--color-border-subtle);
      }
    }
  }
}
</style>
