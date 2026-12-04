<script setup lang="ts">
import type { NewsItem } from '~/types'

interface Props {
  items: NewsItem[]
  title?: string
}
const props = withDefaults(defineProps<Props>(), { title: 'Latest News' })

const scrollRef = ref<HTMLElement | null>(null)
const activeIndex = ref(0)

function onScroll() {
  const el = scrollRef.value
  if (!el || props.items.length === 0) return
  const cardWidth = el.scrollWidth / props.items.length
  activeIndex.value = Math.min(props.items.length - 1, Math.max(0, Math.round(el.scrollLeft / cardWidth)))
}
</script>

<template>
  <section class="latest-news-carousel">
    <header class="latest-news-carousel__header">
      <h2 class="latest-news-carousel__title">{{ title }}</h2>
    </header>
    <div class="latest-news-carousel__viewport">
      <div
        ref="scrollRef"
        class="latest-news-carousel__scroll"
        role="region"
        :aria-label="title"
        tabindex="0"
        @scroll.passive="onScroll"
      >
        <NewsCard
          v-for="(item, index) in items"
          :id="item.id"
          :key="item.id"
          :category="item.category"
          :title="item.title"
          :excerpt="item.excerpt"
          :image-url="item.imageUrl"
          :date="item.date"
          :read-time="item.readTime"
          :eager="index === 0"
        />
      </div>
    </div>
    <div v-if="items.length > 1" class="latest-news-carousel__dots" aria-hidden="true">
      <span
        v-for="(item, index) in items"
        :key="item.id"
        class="latest-news-carousel__dot"
        :class="{ 'latest-news-carousel__dot--active': index === activeIndex }"
      />
    </div>
    <span
      v-if="items.length > 1"
      class="latest-news-carousel__sr-only"
      role="status"
      aria-live="polite"
    >
      {{ activeIndex + 1 }} of {{ items.length }}
    </span>
  </section>
</template>

<style scoped lang="scss">
.latest-news-carousel {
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

  &__viewport {
    position: relative;
  }

  &__scroll {
    display: flex;
    align-items: stretch;
    gap: var(--space-3);
    overflow-x: auto;
    overflow-y: hidden;
    padding: 4px var(--space-4) var(--space-2);
    margin: -4px calc(-1 * var(--space-4)) calc(-1 * var(--space-2));
    scroll-padding-inline: var(--space-4);
    scroll-snap-type: x mandatory;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }

    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      box-shadow: var(--shadow-focus);
      border-radius: var(--radius-md);
    }

    :deep(.news-card) {
      scroll-snap-align: start;
      flex-shrink: 0;
    }

    @media (min-width: 768px) {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--space-4);
      overflow: visible;
      padding: 0;
      margin: 0;

      :deep(.news-card) {
        width: auto;
        min-width: 0;
      }
    }

    @media (min-width: 1024px) {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }

  &__dots {
    display: flex;
    justify-content: center;
    gap: 6px;
    padding-top: var(--space-1);

    @media (min-width: 768px) {
      display: none;
    }
  }

  &__dot {
    width: 6px;
    height: 6px;
    border-radius: var(--radius-full);
    background: var(--color-dot-inactive);
    transition:
      background var(--duration-quick) var(--ease-smooth-out),
      width var(--duration-quick) var(--ease-smooth-out);

    &--active {
      background: var(--color-accent-fill);
      width: 18px;
    }
  }

  &__sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;

    @media (min-width: 768px) {
      display: none;
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .latest-news-carousel__dot {
    transition: none;
  }
}
</style>
