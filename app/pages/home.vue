<script setup lang="ts">
/**
 * Dashboard (Home) — composes dashboard organisms with Pinia stores and
 * derives next-duty route, action items, and notifications via useOpsBriefing.
 */
import { usePilotStore } from '~/stores/pilot'
import { useSchedulesStore } from '~/stores/schedules'
import { navigateTo } from '#app'
import { useFlightHoursStore } from '~/stores/flightHours'
import { useDocumentsStore } from '~/stores/documents'
import { useNewsStore } from '~/stores/news'
import { useFlightLegsStore } from '~/stores/flightLegs'
import { useNotificationsStore } from '~/stores/notifications'
import { formatDateGB } from '~/utils/dates'
import type { ActionItem } from '~/composables/useOpsBriefing'
import type { Schedule } from '~/types'

definePageMeta({ layout: 'default' })

const pilotStore = usePilotStore()
const schedulesStore = useSchedulesStore()
const flightHoursStore = useFlightHoursStore()
const documentsStore = useDocumentsStore()
const newsStore = useNewsStore()
const flightLegsStore = useFlightLegsStore()
const notificationsStore = useNotificationsStore()

function onLogout() {
  useSessionStore().signOut()
  navigateTo('/')
}

const loading = useLoadingDelay(200)

// Per brief §3.2, the chart's dev "today" is 2026-05-31.
const FLIGHT_HOURS_TODAY = '2026-05-31'

const briefing = useOpsBriefing(() => ({
  schedules: schedulesStore.schedules,
  legsByDate: flightLegsStore.legsByDate,
  documents: documentsStore.documents,
  scheduleToday: schedulesStore.today,
  documentsToday: documentsStore.today,
  documentWarningDays: documentsStore.warningDays,
}))

const notifications = computed(() =>
  notificationsStore.resolveNotifications(briefing.value.notifications),
)

function onMarkAllRead() {
  notificationsStore.markAllRead(notifications.value.map((n) => n.id))
}

const selectedSchedule = ref<Schedule | null>(null)
const detailOpen = computed(() => selectedSchedule.value !== null)

function onFlightSelect(schedule: Schedule) {
  selectedSchedule.value = schedule
}
function onDetailClose() {
  selectedSchedule.value = null
}

const flightData = computed(() => {
  const duty = briefing.value.nextDuty
  if (duty.kind !== 'ready') {
    return { departure: '—', arrival: schedulesStore.nextUpcomingSchedule?.base_name ?? '—' }
  }
  const firstLeg = flightLegsStore.legsByDate[duty.dutyDate]?.[0]
  return {
    departure: duty.departureCode,
    arrival: duty.arrivalCode,
    flightNumber: duty.flightNumber,
    std: duty.std,
    sta: duty.sta,
    legCount: duty.legCount,
    aircraft: firstLeg?.aircraft,
  }
})

function cleanDocumentTitle(label: string): string {
  return label
    .replace(/\s+Exp\.\s*Date$/i, '')
    .replace(/\s+Date$/i, '')
    .trim()
}

// Sort Home documents by compliance urgency (expired -> soon -> safe) and
// normalize titles for clean single-line scannability while keeping
// MyDocumentsList itself order- and label-preserving for unit specs.
const URGENCY_RANK: Record<'expired' | 'soon' | 'safe', number> = {
  expired: 0,
  soon: 1,
  safe: 2,
}
const sortedDocuments = computed(() =>
  [...documentsStore.documents]
    .sort((a, b) => {
      const aStatus = computeDocumentExpiry({
        expiryDate: a.expiryDate,
        today: documentsStore.today,
        warningDays: documentsStore.warningDays,
      }).status
      const bStatus = computeDocumentExpiry({
        expiryDate: b.expiryDate,
        today: documentsStore.today,
        warningDays: documentsStore.warningDays,
      }).status
      return URGENCY_RANK[aStatus] - URGENCY_RANK[bStatus] || a.expiryDate.localeCompare(b.expiryDate)
    })
    .map((doc) => ({ ...doc, label: cleanDocumentTitle(doc.label) })),
)

const scheduleSnapshotShort = computed(() => {
  const formatted = formatDateGB(schedulesStore.today)
  return formatted.replace(/\s+\d{4}$/, '')
})
const docsSnapshotFormatted = computed(() => formatDateGB(FLIGHT_HOURS_TODAY))

function onActionNavigate(payload: { item: ActionItem; to: string }) {
  if (payload.item.kind === 'next-duty') {
    const target =
      schedulesStore.scheduleByDate.get(payload.item.date) ?? schedulesStore.nextUpcomingSchedule
    if (target) {
      selectedSchedule.value = target
      return
    }
  }
  navigateTo(payload.to)
}
</script>

<template>
  <div class="home-page">
    <DashboardHeader
      :pilot-name="pilotStore.name"
      :initials="pilotStore.initials"
      :pilot-id="pilotStore.pilotId"
      :total-flight-hours="pilotStore.totalFlightHours"
      :notifications="notifications"
      hide-top-bar-on-desktop
      @mark-read="notificationsStore.markRead"
      @mark-all-read="onMarkAllRead"
      @logout="onLogout"
    />

    <div class="home-page__snapshot-bar">
      <p class="home-page__snapshot" role="status">
        <span class="home-page__snapshot-dot" aria-hidden="true" />
        <span class="home-page__snapshot-text">
          Snapshot · Roster <span class="home-page__snapshot-date">{{ scheduleSnapshotShort }}</span> · FDTL &amp; Docs <span class="home-page__snapshot-date">{{ docsSnapshotFormatted }}</span>
        </span>
      </p>
    </div>

    <section class="home-page__operations">
      <div class="t-skel home-page__duty-wrap" :class="{ 'is-revealed': !loading }">
        <div class="t-skel-skeleton is-pulsing" :aria-hidden="!loading ? 'true' : undefined">
          <div class="home-page__skeleton-card">
            <Skeleton variant="rect" :height="240" />
          </div>
        </div>
        <div class="t-skel-content">
          <UpcomingFlightCard
            v-if="schedulesStore.nextUpcomingSchedule"
            :schedule="schedulesStore.nextUpcomingSchedule"
            :departure="{ icao: flightData.departure }"
            :arrival="{ icao: flightData.arrival }"
            :departure-time="flightData.std"
            :arrival-time="flightData.sta"
            :flight-number="flightData.flightNumber"
            :aircraft="flightData.aircraft"
            :leg-count="flightData.legCount"
            actionable
            @select="onFlightSelect"
          />
        </div>
      </div>

      <ActionCenter :items="briefing.items" @navigate="onActionNavigate" />
    </section>

    <section class="home-page__section">
      <div class="t-skel" :class="{ 'is-revealed': !loading }">
        <div class="t-skel-skeleton is-pulsing" :aria-hidden="!loading ? 'true' : undefined">
          <HoursSkeleton />
        </div>
        <div class="t-skel-content">
          <HoursToLimitSection
            :flight-hours="flightHoursStore.flightHours"
            :limits="flightHoursStore.limits"
            :chart-bounds="flightHoursStore.chartBounds"
            :today="FLIGHT_HOURS_TODAY"
          />
        </div>
      </div>
    </section>

    <section class="home-page__section">
      <MyDocumentsList
        :documents="sortedDocuments"
        :today="documentsStore.today"
        :warning-days="documentsStore.warningDays"
      >
        <template #action>
          <NuxtLink to="/documents" class="home-page__view-all">
            <span>View all</span>
            <Icon name="arrow-right" :size="14" decorative />
          </NuxtLink>
        </template>
      </MyDocumentsList>
    </section>

    <section class="home-page__section">
      <div class="t-skel" :class="{ 'is-revealed': !loading }">
        <div class="t-skel-skeleton is-pulsing" :aria-hidden="!loading ? 'true' : undefined">
          <div class="home-page__skeleton-title"><Skeleton variant="text" :width="120" :height="18" /></div>
          <div class="home-page__skeleton-news">
            <Skeleton variant="rect" :height="220" radius="16" />
            <Skeleton variant="rect" :height="220" radius="16" />
          </div>
        </div>
        <div class="t-skel-content">
          <LatestNewsCarousel :items="newsStore.items" />
        </div>
      </div>
    </section>

    <DutyDetailSheet
      :open="detailOpen"
      :schedule="selectedSchedule"
      :legend="schedulesStore.legend"
      :legs-by-date="flightLegsStore.legsByDate"
      @close="onDetailClose"
    />
  </div>
</template>

<style scoped lang="scss">
.home-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding: 0 var(--space-4);

  &__snapshot-bar {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    margin-top: calc(-1 * var(--space-2));
  }

  &__snapshot {
    margin: 0;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 11px;
    border-radius: var(--radius-full);
    background: var(--color-surface);
    border: 1px solid var(--color-border-subtle);
    font-size: var(--fs-xs);
    font-weight: var(--fw-medium);
    line-height: 1.35;
    color: var(--color-text-muted);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__view-all {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: 44px;
    margin: -10px -8px;
    font-size: var(--fs-sm);
    font-weight: var(--fw-semibold);
    color: var(--color-red);
    text-decoration: none;
    padding: 4px 8px;
    border-radius: var(--radius-sm);
    transition: background 0.15s ease;

    &:hover {
      background: var(--color-red-soft);
    }

    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      box-shadow: var(--shadow-focus);
    }
  }

  &__snapshot-date {
    white-space: nowrap;
    font-weight: var(--fw-semibold);
    color: var(--color-text-secondary);
  }

  &__snapshot-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--color-text-muted);
    flex-shrink: 0;
  }

  &__operations {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-4);
  }

  &__duty-wrap {
    .t-skel-content {
      display: flex;
      flex-direction: column;
    }
  }

  &__section {
    width: 100%;
  }

  &__skeleton-card {
    background: var(--color-surface);
    border-radius: var(--radius-card);
    overflow: hidden;
    padding: var(--space-4);
  }

  &__skeleton-title {
    margin: 0 0 var(--space-3);
  }

  &__skeleton-news {
    display: flex;
    gap: var(--space-3);
    overflow: hidden;
  }
}

@media (min-width: 768px) {
  .home-page__operations {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.18fr);
    align-items: start;
    gap: var(--space-5);
  }
}
</style>
