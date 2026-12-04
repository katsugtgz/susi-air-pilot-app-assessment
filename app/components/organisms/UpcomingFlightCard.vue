<script setup lang="ts">
/**
 * UpcomingFlightCard
 * Signature aviation boarding-pass hero card surfacing the next duty on the
 * dashboard. Renders route + times + status + optional duty date/leg count.
 * No auth/store dependency — fully presentational.
 */
import { formatDateGB } from '~/utils/dates'
import type { Schedule } from '~/types'

interface Props {
  schedule: Schedule
  /** Optional ISO duty date override matching the duty supplying route data. */
  dutyDate?: string
  /** Departure + arrival ICAO/city context for the FlightRoute molecule. */
  departure?: { icao: string; city?: string }
  arrival?: { icao: string; city?: string }
  /** Optional formatted times to display under the route. */
  departureTime?: string
  arrivalTime?: string
  /** Optional flight number for the route header. */
  flightNumber?: string
  /** Optional aircraft registration / type (e.g. "PK-BVS · C208B Grand Caravan"). */
  aircraft?: string
  /** Optional leg count for the operational footer hint. */
  legCount?: number
  /** Makes the card a keyboard-accessible button that opens duty details. */
  actionable?: boolean
}
const props = withDefaults(defineProps<Props>(), {})

const emit = defineEmits<{ (e: 'select', payload: Schedule): void }>()

const statusVariant = computed<'safe' | 'neutral'>(() =>
  props.schedule.status === 2 ? 'safe' : 'neutral',
)
const statusLabel = computed(() => (props.schedule.status === 2 ? 'Verified' : 'Upcoming'))

const dutyDateText = computed(() => {
  const iso = props.dutyDate ?? props.schedule.duty_date
  return iso ? formatDateGB(iso) : ''
})

const legsSummary = computed(() => {
  const count = props.legCount ?? props.schedule.count_schedules
  if (!count || count <= 0) return ''
  return `${count} ${count === 1 ? 'leg' : 'legs'}`
})

const actionLabel = computed(() => {
  const from = props.departure?.icao ?? props.schedule.base_name
  const to = props.arrival?.icao ?? props.schedule.base_name
  return `Open next duty details, ${from} to ${to}`
})

function onSelect() {
  if (!props.actionable) return
  emit('select', props.schedule)
}
</script>

<template>
  <article
    class="upcoming-flight-card"
    :class="{ 'upcoming-flight-card--actionable': actionable }"
  >
    <button
      v-if="actionable"
      type="button"
      class="upcoming-flight-card__action"
      :aria-label="actionLabel"
      @click="onSelect"
    />

    <header class="upcoming-flight-card__header">
      <div class="upcoming-flight-card__heading">
        <span class="upcoming-flight-card__label">Next duty</span>
        <span v-if="dutyDateText" class="upcoming-flight-card__date">{{ dutyDateText }}</span>
      </div>
      <Badge :variant="statusVariant" :label="statusLabel" class="upcoming-flight-card__badge" />
    </header>

    <div class="upcoming-flight-card__route">
      <FlightRoute
        :departure="departure ?? { icao: schedule.base_name }"
        :arrival="arrival ?? { icao: schedule.base_name }"
        :flight-number="flightNumber"
      />
    </div>

    <div v-if="aircraft || schedule.base_name" class="upcoming-flight-card__meta">
      <span v-if="aircraft" class="upcoming-flight-card__meta-item">
        <span class="upcoming-flight-card__meta-label">Aircraft</span>
        <span class="upcoming-flight-card__meta-value">{{ aircraft }}</span>
      </span>
      <span
        v-if="schedule.base_name"
        class="upcoming-flight-card__meta-item"
        :class="{ 'upcoming-flight-card__meta-item--right': Boolean(aircraft) }"
      >
        <span class="upcoming-flight-card__meta-label">Base</span>
        <span class="upcoming-flight-card__meta-value">{{ schedule.base_name }}</span>
      </span>
    </div>

    <footer v-if="departureTime || arrivalTime" class="upcoming-flight-card__times">
      <div class="upcoming-flight-card__time">
        <span class="upcoming-flight-card__time-label">Dep</span>
        <span class="upcoming-flight-card__time-value">{{ departureTime ?? '—' }}</span>
      </div>
      <div v-if="legsSummary" class="upcoming-flight-card__legs">
        <span class="upcoming-flight-card__legs-pill">{{ legsSummary }}</span>
      </div>
      <div class="upcoming-flight-card__time upcoming-flight-card__time--arr">
        <span class="upcoming-flight-card__time-label">Arr</span>
        <span class="upcoming-flight-card__time-value">{{ arrivalTime ?? '—' }}</span>
      </div>
    </footer>

    <div v-if="actionable" class="upcoming-flight-card__cta" aria-hidden="true">
      <span>View duty briefing</span>
      <Icon name="arrow-right" :size="14" decorative />
    </div>
  </article>
</template>

<style scoped lang="scss">
.upcoming-flight-card {
  --route-fg: var(--color-hero-fg);
  --route-muted: var(--color-hero-muted);
  --route-badge-bg: rgba(255, 255, 255, 0.13);
  --route-line: rgba(255, 255, 255, 0.28);
  --route-dot: rgba(255, 255, 255, 0.5);
  --route-plane: #ff6b81;

  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  position: relative;
  overflow: hidden;
  background: var(--color-hero-bg);
  border: 1px solid var(--color-hero-border);
  border-radius: var(--radius-card);
  padding: var(--space-5);
  box-shadow: var(--shadow-md);
  color: var(--color-hero-fg);
  font: inherit;
  text-align: left;
  transition: box-shadow 0.2s ease, transform 0.15s ease, border-color 0.2s ease;

  // Signature Susi Air crimson horizon stripe along top edge
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: var(--gradient-brand-stripe, linear-gradient(90deg, #a6142e 0%, #cc1a3a 55%, #ff6b81 100%));
    pointer-events: none;
  }

  // Subtle ambient specular sheen in upper-right corner (pure navy/crimson brand kit)
  &::after {
    content: '';
    position: absolute;
    top: -48px;
    right: -48px;
    width: 180px;
    height: 180px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(255, 255, 255, 0.08) 0%, rgba(204, 26, 58, 0.06) 45%, transparent 72%);
    pointer-events: none;
  }

  &--actionable {
    cursor: pointer;

    &:hover {
      box-shadow: var(--shadow-lg);
      transform: translateY(-1px);
      border-color: rgba(255, 255, 255, 0.24);
    }
  }

  &:has(.upcoming-flight-card__action:active) {
    transform: translateY(0);
    box-shadow: var(--shadow-sm);
  }

  &:has(.upcoming-flight-card__action:focus-visible) {
    box-shadow: var(--shadow-focus), var(--shadow-md);
  }

  &__action {
    position: absolute;
    inset: 0;
    z-index: 2;
    border: 0;
    padding: 0;
    margin: 0;
    background: transparent;
    border-radius: inherit;
    cursor: pointer;

    &:focus-visible {
      outline: 2px solid transparent;
    }
  }

  &__header {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--space-2);
  }

  &__heading {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &__label {
    font-size: var(--fs-xs);
    font-weight: var(--fw-bold);
    color: var(--color-hero-muted);
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  &__date {
    font-size: var(--fs-base-sm);
    font-weight: var(--fw-semibold);
    color: var(--color-hero-fg);
    font-variant-numeric: tabular-nums;
  }

  &__badge {
    &:deep(.badge__dot) {
      opacity: 0.95;
    }

    &.badge--neutral {
      background: rgba(255, 255, 255, 0.14);
      border-color: rgba(255, 255, 255, 0.2);
      color: #f8fafc;
    }

    &.badge--safe {
      background: rgba(52, 211, 153, 0.2);
      border-color: rgba(52, 211, 153, 0.36);
      color: #6ee7b7;
    }
  }

  &__route {
    position: relative;
    z-index: 1;
    padding: var(--space-2) 0;
  }

  &__meta {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-md);
    background: rgba(255, 255, 255, 0.07);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  &__meta-item {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;

    &--right {
      text-align: right;
      align-items: flex-end;
      flex-shrink: 0;
    }
  }

  &__meta-label {
    font-size: var(--fs-xs);
    font-weight: var(--fw-bold);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--color-hero-muted);
  }

  &__meta-value {
    font-size: var(--fs-sm);
    font-weight: var(--fw-semibold);
    color: var(--color-hero-fg);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__times {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    padding-top: var(--space-3);
    border-top: 1px dashed rgba(255, 255, 255, 0.18);
  }

  &__time {
    display: flex;
    flex-direction: column;
    line-height: 1.15;

    &--arr {
      text-align: right;
      align-items: flex-end;
    }
  }

  &__time-label {
    font-size: var(--fs-xs);
    font-weight: var(--fw-semibold);
    color: var(--color-hero-muted);
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  &__time-value {
    font-size: var(--fs-lg);
    font-weight: var(--fw-extrabold);
    color: var(--color-hero-fg);
    font-variant-numeric: tabular-nums;
    margin-top: 2px;
  }

  &__legs {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__legs-pill {
    padding: 3px 10px;
    border-radius: var(--radius-full);
    background: var(--color-hero-subtle);
    border: 1px solid rgba(255, 255, 255, 0.14);
    font-size: var(--fs-xs);
    font-weight: var(--fw-semibold);
    color: var(--color-hero-muted);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  &__cta {
    position: relative;
    z-index: 1;
    margin-top: auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: var(--space-2);
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    font-size: var(--fs-sm);
    font-weight: var(--fw-semibold);
    color: rgba(255, 255, 255, 0.88);
    transition: color 0.15s ease;
  }

  &--actionable:hover &__cta {
    color: #ffffff;
  }
}

@media (prefers-reduced-motion: reduce) {
  .upcoming-flight-card {
    transition: none;
    transform: none !important;
  }
}
</style>
