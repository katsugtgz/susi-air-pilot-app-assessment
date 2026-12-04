<script setup lang="ts">
/**
 * NewsCard
 * Compact card for the Latest News carousel. Image header, category chip,
 * title, and optional meta (date / read time).
 */

import { formatDateGB } from '~/utils/dates'

interface Props {
  category?: string
  title: string
  excerpt?: string
  imageUrl?: string
  date?: string
  readTime?: string
  /** Render the image eagerly (above-the-fold carousel card). */
  eager?: boolean
}
const props = defineProps<Props>()

const MONTH_INDEX = new Map<string, string>([
  ['january', '01'],
  ['jan', '01'],
  ['february', '02'],
  ['feb', '02'],
  ['march', '03'],
  ['mar', '03'],
  ['april', '04'],
  ['apr', '04'],
  ['may', '05'],
  ['june', '06'],
  ['jun', '06'],
  ['july', '07'],
  ['jul', '07'],
  ['august', '08'],
  ['aug', '08'],
  ['september', '09'],
  ['sept', '09'],
  ['sep', '09'],
  ['october', '10'],
  ['oct', '10'],
  ['november', '11'],
  ['nov', '11'],
  ['december', '12'],
  ['dec', '12'],
])

const formattedDate = computed(() => {
  if (!props.date) return ''
  const trimmed = props.date.trim()
  // Normalize "Month D, YYYY" to ISO YYYY-MM-DD and delegate to shared formatDateGB
  // so month abbreviations (e.g. Sept in en-GB) stay consistent across the app.
  const usMatch = /^([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})$/.exec(trimmed)
  if (usMatch) {
    const [, month, day, year] = usMatch
    const monthNum = MONTH_INDEX.get(month!.toLowerCase())
    if (!monthNum) return props.date
    const yearNum = Number(year)
    const monthZeroIdx = Number(monthNum) - 1
    const dayNum = Number(day)
    const probe = new Date(Date.UTC(yearNum, monthZeroIdx, dayNum))
    if (
      probe.getUTCFullYear() !== yearNum ||
      probe.getUTCMonth() !== monthZeroIdx ||
      probe.getUTCDate() !== dayNum
    ) {
      return props.date
    }
    return formatDateGB(`${year}-${monthNum}-${String(dayNum).padStart(2, '0')}`)
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return formatDateGB(trimmed)
  }
  return props.date
})
</script>

<template>
  <article class="news-card">
    <div v-if="imageUrl || $slots.image" class="news-card__media">
      <slot name="image">
        <img
          v-if="imageUrl"
          :src="imageUrl"
          :srcset="
            imageUrl && imageUrl.endsWith('.webp')
              ? imageUrl.replace('.webp', '@2x.webp') + ' 2x'
              : undefined
          "
          width="600"
          height="360"
          :alt="title"
          :loading="eager ? 'eager' : 'lazy'"
          :decoding="eager ? undefined : 'async'"
          :fetchpriority="eager ? 'high' : undefined"
        >
      </slot>
    </div>
    <div class="news-card__body">
      <Chip v-if="category" class="news-card__category">{{ category }}</Chip>
      <h3 class="news-card__title">{{ title }}</h3>
      <p v-if="excerpt" class="news-card__excerpt">{{ excerpt }}</p>
      <div v-if="date || readTime" class="news-card__meta">
        <span v-if="formattedDate">{{ formattedDate }}</span>
        <span v-if="formattedDate && readTime" aria-hidden="true">·</span>
        <span v-if="readTime">{{ readTime }}</span>
      </div>
    </div>
  </article>
</template>

<style scoped lang="scss">
.news-card {
  display: flex;
  flex-direction: column;
  background: var(--color-surface);
  border: 1px solid var(--color-border-subtle);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  width: 286px;
  flex-shrink: 0;
  transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;

  &:hover {
    border-color: var(--color-border);
    box-shadow: var(--shadow-md);
    transform: translateY(-1px);
  }

  &__media {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    background: var(--color-surface-alt);
    overflow: hidden;

    &::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(to top, rgba(12, 29, 51, 0.24) 0%, transparent 45%);
      pointer-events: none;
    }

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.35s var(--ease-smooth-out, ease);
    }
  }

  &:hover &__media img {
    transform: scale(1.03);
  }

  &__body {
    flex: 1;
    padding: var(--space-4);
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  &__category {
    width: fit-content;
    font-size: var(--fs-xs);
    font-weight: var(--fw-bold);
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--color-info-fg);
    background: var(--color-info-bg);
    border-color: var(--color-info-border);
    padding: 2px 9px;
    border-radius: var(--radius-full);
  }

  &__title {
    margin: 0;
    font-size: 15px;
    font-weight: var(--fw-bold);
    color: var(--color-text-primary);
    line-height: 1.32;
    letter-spacing: -0.01em;
  }

  &__excerpt {
    margin: 0;
    font-size: var(--fs-base-sm);
    color: var(--color-text-secondary);
    line-height: 1.48;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  &__meta {
    margin-top: auto;
    padding-top: var(--space-2);
    display: flex;
    align-items: center;
    gap: var(--space-2);
    font-size: var(--fs-xs);
    font-weight: var(--fw-medium);
    color: var(--color-text-muted);
    font-variant-numeric: tabular-nums;
  }
}

@media (prefers-reduced-motion: reduce) {
  .news-card,
  .news-card__media img {
    transition: none;
    transform: none !important;
  }
}
</style>
