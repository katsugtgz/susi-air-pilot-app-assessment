<script setup lang="ts">
/**
 * Logbook page — summary strip + per-month sections of qualifying logbook
 * entries (schedules with count_logbooks > 0) plus any user-created entries
 * persisted in the logbook store. Each row shows date, duty-type badge tinted
 * from the legend colour, base, flight counts, and a verified / pending badge.
 */
import { useSchedulesStore } from '~/stores/schedules'
import { usePilotStore } from '~/stores/pilot'
import { useLogbookStore } from '~/stores/logbook'
import { roundHours } from '~/utils/format'
import { formatDateGB } from '~/utils/dates'
import { resolveDutyColor } from '~/utils/dutyColors'
import type { UserLogbookEntry } from '~/types'

definePageMeta({ layout: 'default' })

const schedulesStore = useSchedulesStore()
const pilotStore = usePilotStore()
const logbookStore = useLogbookStore()

const loading = useLoadingDelay(200)

const entrySheetOpen = ref(false)

const logbook = useLogbookEntries(
  () => schedulesStore.schedules,
  () => schedulesStore.legend,
  () => logbookStore.entries,
)

const totalFlightHours = computed(() =>
  roundHours(pilotStore.totalFlightHours + logbook.value.totals.hours),
)

function onSubmitEntry(payload: Omit<UserLogbookEntry, 'id'>): void {
  logbookStore.addEntry(payload)
  entrySheetOpen.value = false
}

const formattedDate = formatDateGB
const { theme } = useTheme()

function badgeStyle(color: string): Record<string, string> {
  return { '--duty-color': resolveDutyColor(color, theme.value === 'dark') ?? color }
}
</script>

<template>
  <div class="logbook-page">
    <header class="logbook-page__header">
      <div class="logbook-page__heading">
        <h1 class="logbook-page__title">Logbook</h1>
        <span class="logbook-page__subtitle">Flight sectors &amp; verification log</span>
      </div>
      <BaseButton variant="primary" size="sm" @click="entrySheetOpen = true">
        <template #icon><Icon name="plus" :size="15" decorative /></template>
        Log flight
      </BaseButton>
    </header>

    <div class="t-skel" :class="{ 'is-revealed': !loading }">
      <div class="t-skel-skeleton is-pulsing">
        <div class="logbook-page__skeleton-summary">
          <Skeleton variant="rect" :height="84" radius="16" />
        </div>
        <div class="logbook-page__skeleton-rows">
          <Skeleton v-for="i in 6" :key="i" variant="rect" :height="64" radius="12" />
        </div>
      </div>

      <div class="t-skel-content logbook-page__content">
        <section class="logbook-page__summary" aria-label="Logbook summary">
          <div class="logbook-page__summary-item">
            <span class="logbook-page__summary-value">{{ logbook.totals.entries }}</span>
            <span class="logbook-page__summary-label">Entries</span>
          </div>
          <div class="logbook-page__summary-divider" />
          <div class="logbook-page__summary-item">
            <span class="logbook-page__summary-value">{{ logbook.totals.verified }}</span>
            <span class="logbook-page__summary-label">Verified</span>
          </div>
          <div class="logbook-page__summary-divider" />
          <div class="logbook-page__summary-item">
            <span class="logbook-page__summary-value">
              {{ totalFlightHours.toLocaleString('en-US') }}<span class="logbook-page__summary-unit">h</span>
            </span>
            <span class="logbook-page__summary-label">Flight hours</span>
          </div>
        </section>

        <p v-if="logbook.groups.length === 0" class="logbook-page__empty">
          No logbook entries yet.
        </p>

        <section
          v-for="group in logbook.groups"
          :key="group.key"
          class="logbook-page__group"
          :aria-label="`Logbook entries for ${group.label}`"
        >
          <h2 class="logbook-page__group-title">{{ group.label }}</h2>
          <ul class="logbook-page__rows">
            <li
              v-for="(row, i) in group.rows"
              :key="`${group.key}-${i}`"
              class="logbook-page__row"
              :class="{ 'logbook-page__row--user': row.isUserEntry }"
            >
              <div class="logbook-page__row-main">
                <div class="logbook-page__row-head">
                  <span class="logbook-page__row-date">{{ formattedDate(row.dutyDate) }}</span>
                  <span
                    v-if="!row.isUserEntry && row.dutyLabel === 'On Duty'"
                    class="logbook-page__row-duty-quiet"
                    :style="badgeStyle(row.dutyColor)"
                  >{{ row.dutyLabel }}</span>
                  <span
                    v-else-if="!row.isUserEntry"
                    class="logbook-page__row-duty"
                    :style="badgeStyle(row.dutyColor)"
                  >{{ row.dutyLabel }}</span>
                </div>
                <template v-if="row.isUserEntry">
                  <span class="logbook-page__row-route">{{ row.route }}</span>
                  <span class="logbook-page__row-aircraft">{{ row.aircraft }}</span>
                </template>
                <span v-else class="logbook-page__row-base">Base · {{ row.baseName }}</span>
              </div>
              <div class="logbook-page__row-meta">
                <span v-if="row.isUserEntry" class="logbook-page__row-block">{{
                  row.blockTime
                }}</span>
                <span v-else class="logbook-page__row-counts">
                  {{ row.countLogbooks }}/{{ row.countSchedules }}
                  {{ row.countSchedules === 1 ? 'flight' : 'flights' }}
                </span>
                <span
                  class="logbook-page__row-status"
                  :class="row.verified ? 'logbook-page__row-status--verified' : 'logbook-page__row-status--pending'"
                >
                  <Icon v-if="row.verified" name="check-circle" :size="14" decorative />
                  <Icon v-else name="clock" :size="14" decorative />
                  <span class="logbook-page__row-status-text">
                    {{ row.verified ? 'Verified' : 'Pending' }}
                  </span>
                </span>
              </div>
            </li>
          </ul>
        </section>
      </div>
    </div>

    <LogbookEntrySheet
      :open="entrySheetOpen"
      :default-date="schedulesStore.today"
      @close="entrySheetOpen = false"
      @submit="onSubmitEntry"
    />
  </div>
</template>

<style scoped lang="scss">
.logbook-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: 0 var(--space-4) var(--space-4);
  width: 100%;

  @media (min-width: 768px) {
    max-width: 760px;
    margin: 0 auto;
  }

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    padding: var(--space-4) 0 var(--space-1);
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
  }

  &__content {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  &__summary {
    display: flex;
    align-items: stretch;
    gap: var(--space-2);
    padding: var(--space-4);
    background: var(--color-surface);
    border: 1px solid var(--color-border-subtle);
    border-radius: var(--radius-card);
    box-shadow: var(--shadow-sm);
  }

  &__summary-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    min-width: 0;
    text-align: center;
  }

  &__summary-divider {
    width: 1px;
    background: var(--color-border-subtle);
  }

  &__summary-value {
    font-size: var(--fs-xl);
    font-weight: var(--fw-extrabold);
    color: var(--color-text-primary);
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.02em;
    line-height: 1.1;
    white-space: nowrap;
  }

  &__summary-unit {
    font-size: var(--fs-sm);
    font-weight: var(--fw-semibold);
    color: var(--color-text-muted);
    margin-left: 1px;
  }

  &__summary-label {
    font-size: var(--fs-xs);
    font-weight: var(--fw-semibold);
    color: var(--color-text-muted);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    text-align: center;
  }

  &__empty {
    margin: var(--space-6) 0;
    text-align: center;
    color: var(--color-text-secondary);
    font-size: var(--fs-base);
  }

  &__group {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  &__group-title {
    margin: 0;
    padding: 0 var(--space-1);
    font-size: var(--fs-xs);
    font-weight: var(--fw-bold);
    color: var(--color-text-muted);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  &__rows {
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
  }

  &__row {
    display: flex;
    align-items: center;
    justify-content: space-between;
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
  }

  &__row-main {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  &__row-head {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  &__row-date {
    font-size: var(--fs-base);
    font-weight: var(--fw-bold);
    color: var(--color-text-primary);
    font-variant-numeric: tabular-nums;
  }

  &__row-duty-quiet {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: var(--fs-xs);
    font-weight: var(--fw-semibold);
    color: var(--color-text-secondary);

    &::before {
      content: '';
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--duty-color, var(--color-success));
      flex-shrink: 0;
    }
  }

  &__row-duty {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 2px var(--space-2);
    border-radius: var(--radius-full);
    font-size: var(--fs-xs);
    font-weight: var(--fw-bold);
    text-transform: uppercase;
    letter-spacing: 0.03em;
    color: var(--color-text-primary);
    background: color-mix(in srgb, var(--duty-color, var(--color-text-secondary)) 14%, var(--color-surface));
    border: 1px solid color-mix(in srgb, var(--duty-color, var(--color-text-secondary)) 35%, var(--color-border-subtle));

    &::before {
      content: '';
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--duty-color, var(--color-text-secondary));
      flex-shrink: 0;
    }
  }

  &__row-base {
    font-size: var(--fs-sm);
    color: var(--color-text-muted);
    font-weight: var(--fw-medium);
  }

  &__row--user {
    border-left: 3px solid var(--color-success);
    background: color-mix(in srgb, var(--color-success) 6%, var(--color-surface));
  }

  &__row-route {
    font-size: var(--fs-base-sm);
    font-weight: var(--fw-semibold);
    color: var(--color-text-primary);
  }

  &__row-aircraft {
    font-size: var(--fs-xs);
    color: var(--color-text-muted);
  }

  &__row-block {
    font-size: var(--fs-xs);
    color: var(--color-text-secondary);
    font-weight: var(--fw-bold);
    font-variant-numeric: tabular-nums;
  }

  &__row-meta {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 5px;
    flex-shrink: 0;
  }

  &__row-counts {
    font-size: var(--fs-sm);
    color: var(--color-text-primary);
    font-weight: var(--fw-semibold);
    font-variant-numeric: tabular-nums;
  }

  &__row-status {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 8px;
    border-radius: var(--radius-full);
    border: 1px solid transparent;
    font-size: var(--fs-xs);
    font-weight: var(--fw-semibold);

    &--verified {
      background: var(--color-safe-bg);
      border-color: var(--color-safe-border);
      color: var(--color-safe-fg);
    }

    &--pending {
      background: var(--color-soon-bg);
      border-color: var(--color-soon-border);
      color: var(--color-soon-fg);
    }
  }

  &__row-status-text {
    white-space: nowrap;
  }

  &__skeleton-summary {
    margin-bottom: var(--space-4);
  }

  &__skeleton-rows {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }
}
</style>
