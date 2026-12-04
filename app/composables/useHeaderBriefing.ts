/**
 * useHeaderBriefing
 *
 * Shared store-wired ops briefing, notification read-state resolution,
 * mark-read/mark-all-read actions, and session sign-out used by both the
 * authenticated desktop shell (`default.vue`) and the Home page (`home.vue`).
 */
import { computed } from 'vue'
import { useSchedulesStore } from '~/stores/schedules'
import { useDocumentsStore } from '~/stores/documents'
import { useFlightLegsStore } from '~/stores/flightLegs'
import { useNotificationsStore } from '~/stores/notifications'
import { useSessionStore } from '~/stores/session'
import { useOpsBriefing } from '~/composables/useOpsBriefing'

export interface UseHeaderBriefingOptions {
  /** Invoked immediately after `sessionStore.signOut()` (e.g. navigate to `/`). */
  onSignedOut?: () => void
}

export function useHeaderBriefing(options: UseHeaderBriefingOptions = {}) {
  const schedulesStore = useSchedulesStore()
  const documentsStore = useDocumentsStore()
  const flightLegsStore = useFlightLegsStore()
  const notificationsStore = useNotificationsStore()
  const sessionStore = useSessionStore()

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

  const unreadCount = computed(() => notifications.value.filter((n) => !n.read).length)

  function markRead(id: string) {
    notificationsStore.markRead(id)
  }

  function markAllRead() {
    notificationsStore.markAllRead(notifications.value.map((n) => n.id))
  }

  function logout() {
    sessionStore.signOut()
    options.onSignedOut?.()
  }

  return {
    briefing,
    notifications,
    unreadCount,
    markRead,
    markAllRead,
    logout,
  }
}
