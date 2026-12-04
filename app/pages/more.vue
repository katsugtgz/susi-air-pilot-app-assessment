<script setup lang="ts">
/**
 * More page — crew credential profile hero card + grouped settings menu.
 */
import { navigateTo } from '#app'
import { usePilotStore } from '~/stores/pilot'
import { useDocumentsStore } from '~/stores/documents'
import { useSchedulesStore } from '~/stores/schedules'
import { useFlightLegsStore } from '~/stores/flightLegs'
import { useNotificationsStore } from '~/stores/notifications'

definePageMeta({ layout: 'default' })

const pilotStore = usePilotStore()
const documentsStore = useDocumentsStore()
const schedulesStore = useSchedulesStore()
const flightLegsStore = useFlightLegsStore()
const notificationsStore = useNotificationsStore()
const { preference, theme } = useTheme()

const briefing = useOpsBriefing(() => ({
  schedules: schedulesStore.schedules,
  legsByDate: flightLegsStore.legsByDate,
  documents: documentsStore.documents,
  scheduleToday: schedulesStore.today,
  documentsToday: documentsStore.today,
  documentWarningDays: documentsStore.warningDays,
}))

const unreadNotifCount = computed(
  () => notificationsStore.resolveNotifications(briefing.value.notifications).filter((n) => !n.read).length,
)

const expiredDocCount = computed(
  () => documentsStore.documentsWithExpiry.filter((d) => d.status === 'expired').length,
)

const appearanceLabel = computed(() => {
  if (preference.value === 'system') return 'System'
  return theme.value === 'dark' ? 'Dark' : 'Light'
})

const appearanceIcon = computed(() => (theme.value === 'dark' ? 'moon' : 'sun'))

function onSignOut() {
  useSessionStore().signOut()
  navigateTo('/')
}

const notifOpen = ref(false)
const appearanceOpen = ref(false)
const licensesOpen = ref(false)

function openDocuments() {
  navigateTo('/documents')
}
</script>

<template>
  <div class="more-page">
    <header class="more-page__app-header">
      <h1 class="more-page__app-title">More</h1>
    </header>

    <section class="more-page__profile" aria-label="Pilot profile">
      <Avatar :name="pilotStore.name" :initials="pilotStore.initials" size="lg" class="more-page__avatar" />
      <div class="more-page__profile-meta">
        <span class="more-page__profile-role">Flight Crew</span>
        <span class="more-page__profile-name">{{ pilotStore.name }}</span>
        <div class="more-page__profile-chips">
          <span class="more-page__profile-id">{{ pilotStore.pilotId }}</span>
          <span class="more-page__profile-hours">
            <Icon name="clock" :size="12" decorative />
            {{ pilotStore.totalFlightHours.toLocaleString('en-US') }}h total
          </span>
        </div>
      </div>
    </section>

    <section class="more-page__group" aria-label="Account settings">
      <h2 class="more-page__group-title">Account</h2>
      <div class="more-page__group-list">
        <SettingsListItem
          label="Notifications"
          icon="bell"
          :value="unreadNotifCount > 0 ? `${unreadNotifCount} unread` : 'All read'"
          trailing="chevron"
          @click="notifOpen = true"
        />
        <SettingsListItem
          label="Documents"
          icon="file-text"
          :value="expiredDocCount > 0 ? `${expiredDocCount} expired` : `${documentsStore.documents.length} total`"
          trailing="chevron"
          @click="openDocuments"
        />
      </div>
    </section>

    <section class="more-page__group" aria-label="Preferences">
      <h2 class="more-page__group-title">Preferences</h2>
      <div class="more-page__group-list">
        <SettingsListItem
          label="Appearance"
          :icon="appearanceIcon"
          :value="appearanceLabel"
          trailing="chevron"
          @click="appearanceOpen = true"
        />
      </div>
    </section>

    <section class="more-page__group" aria-label="About">
      <h2 class="more-page__group-title">About</h2>
      <div class="more-page__group-list">
        <SettingsListItem
          label="App version"
          icon="info"
          as="static"
          trailing="badge"
          badge-label="v1.0.0"
          badge-variant="neutral"
          :badge-dot="false"
        />
        <SettingsListItem
          label="Licenses"
          icon="shield"
          trailing="chevron"
          @click="licensesOpen = true"
        />
      </div>
    </section>

    <section class="more-page__group" aria-label="Session">
      <div class="more-page__group-list">
        <SettingsListItem label="Sign out" icon="log-out" danger @click="onSignOut" />
      </div>
    </section>

    <NotificationPrefsSheet :open="notifOpen" @close="notifOpen = false" />
    <AppearanceSheet :open="appearanceOpen" @close="appearanceOpen = false" />
    <LicensesSheet :open="licensesOpen" @close="licensesOpen = false" />
  </div>
</template>

<style scoped lang="scss">
.more-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding: 0 var(--space-4) var(--space-4);
  width: 100%;

  @media (min-width: 768px) {
    max-width: 760px;
    margin: 0 auto;
  }

  &__app-header {
    padding: var(--space-4) 0 var(--space-1);
  }

  &__app-title {
    margin: 0;
    font-size: var(--fs-2xl);
    font-weight: var(--fw-extrabold);
    letter-spacing: -0.02em;
    color: var(--color-text-primary);
  }

  &__profile {
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    gap: var(--space-4);
    padding: var(--space-5);
    background: var(--color-hero-bg);
    border: 1px solid var(--color-hero-border);
    border-radius: var(--radius-card);
    box-shadow: var(--shadow-md);
    color: var(--color-hero-fg);

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg, #a6142e 0%, #cc1a3a 48%, #ff6b81 100%);
    }
  }

  &__avatar {
    background: rgba(255, 255, 255, 0.16);
    border: 2px solid rgba(255, 255, 255, 0.45);
    color: #ffffff;
  }

  &__profile-meta {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  &__profile-role {
    font-size: var(--fs-xs);
    font-weight: var(--fw-bold);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--color-hero-muted);
  }

  &__profile-name {
    font-size: var(--fs-xl);
    font-weight: var(--fw-extrabold);
    letter-spacing: -0.015em;
    color: var(--color-hero-fg);
    line-height: 1.2;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__profile-chips {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin-top: 2px;
  }

  &__profile-id {
    display: inline-flex;
    align-items: center;
    padding: 2px 8px;
    border-radius: var(--radius-full);
    background: rgba(255, 255, 255, 0.14);
    border: 1px solid rgba(255, 255, 255, 0.18);
    font-size: var(--fs-xs);
    font-weight: var(--fw-bold);
    letter-spacing: 0.04em;
    color: var(--color-hero-fg);
    font-variant-numeric: tabular-nums;
  }

  &__profile-hours {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: var(--fs-xs);
    font-weight: var(--fw-semibold);
    color: var(--color-hero-muted);
    font-variant-numeric: tabular-nums;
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

  &__group-list {
    display: flex;
    flex-direction: column;
    background: var(--color-surface);
    border: 1px solid var(--color-border-subtle);
    border-radius: var(--radius-card);
    box-shadow: var(--shadow-sm);
    padding: var(--space-1);

    :deep(.settings-list-item + .settings-list-item) {
      border-top: 1px solid var(--color-border-subtle);
      border-top-left-radius: 0;
      border-top-right-radius: 0;
    }
  }
}
</style>
