/**
 * useHeaderMenus
 *
 * Shared UI state and keyboard/pointer/media-query coordination for the
 * notifications and profile dropdowns used by both the desktop app bar
 * (`default.vue`) and the mobile dashboard header (`DashboardHeader.vue`).
 *
 * Pure Vue composable (zero Pinia / `#app` imports) so dumb organisms like
 * `DashboardHeader` remain store-free and mountable in isolated unit specs.
 */
import { onBeforeUnmount, onMounted, ref, toValue, watch, type MaybeRefOrGetter } from 'vue'
import type { NotificationItem } from '~/types'

export type HeaderMenuKey = 'notifications' | 'profile'

export const NOTIFICATION_ICON_BY_VARIANT: Record<
  NonNullable<NotificationItem['variant']>,
  string
> = {
  info: 'info',
  success: 'check-circle',
  warning: 'alert-triangle',
  danger: 'alert-octagon',
}

/**
 * Build a complete screen-reader label for a notification row so assistive tech
 * hears the title, body, time/category, and unread state rather than title only.
 */
export function formatNotificationAriaLabel(item: NotificationItem): string {
  const parts = [item.title, item.body, item.time]
    .map((part) => part?.trim().replace(/\.+$/, '') ?? '')
    .filter((part) => part.length > 0)
  const label = parts.join('. ')
  return item.read ? label : `${label} (unread)`
}

export interface UseHeaderMenusOptions {
  /** Called whenever a menu transitions into the open state. */
  onOpen?: (which: HeaderMenuKey) => void
  /**
   * Optional media query string (or reactive getter/ref). Whenever this query
   * matches (initially after mount or on viewport resize), any open dropdown is
   * automatically closed so body-level scrims cannot linger over a hidden bar.
   */
  closeOnMediaQuery?: MaybeRefOrGetter<string | null | undefined>
}

export function useHeaderMenus(options: UseHeaderMenusOptions = {}) {
  const activeMenu = ref<HeaderMenuKey | null>(null)
  const containerRef = ref<HTMLElement | null>(null)
  const bellRef = ref<HTMLButtonElement | null>(null)
  const avatarRef = ref<HTMLButtonElement | null>(null)
  const isMounted = ref(false)

  // Captures the trigger that opened the active dropdown so Escape can restore
  // focus to it (WCAG 2.1 disclosure-pattern expectation).
  let lastTrigger: HTMLButtonElement | null = null
  let stopMediaListener: (() => void) | null = null

  function closeMenu() {
    activeMenu.value = null
  }

  function toggleMenu(which: HeaderMenuKey) {
    if (activeMenu.value === which) {
      closeMenu()
      return
    }
    lastTrigger = which === 'notifications' ? bellRef.value : avatarRef.value
    activeMenu.value = which
    options.onOpen?.(which)
  }

  function onDocumentClick(event: MouseEvent) {
    if (activeMenu.value === null) return
    if (containerRef.value && !containerRef.value.contains(event.target as Node)) {
      closeMenu()
    }
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && activeMenu.value !== null) {
      closeMenu()
      lastTrigger?.focus?.()
      lastTrigger = null
    }
  }

  function bindMediaQuery(query: string | null | undefined) {
    stopMediaListener?.()
    stopMediaListener = null

    if (!query || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return
    }

    const mql = window.matchMedia(query)
    if (mql.matches && activeMenu.value !== null) {
      closeMenu()
    }

    const onMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches && activeMenu.value !== null) {
        closeMenu()
      }
    }

    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', onMediaChange)
      stopMediaListener = () => mql.removeEventListener('change', onMediaChange)
    } else if (typeof mql.addListener === 'function') {
      mql.addListener(onMediaChange)
      stopMediaListener = () => mql.removeListener(onMediaChange)
    }
  }

  if (options.closeOnMediaQuery !== undefined) {
    watch(
      () => toValue(options.closeOnMediaQuery),
      (query) => {
        if (isMounted.value) bindMediaQuery(query)
      },
    )
  }

  onMounted(() => {
    isMounted.value = true
    document.addEventListener('click', onDocumentClick)
    document.addEventListener('keydown', onKeydown)
    if (options.closeOnMediaQuery !== undefined) {
      bindMediaQuery(toValue(options.closeOnMediaQuery))
    }
  })

  onBeforeUnmount(() => {
    document.removeEventListener('click', onDocumentClick)
    document.removeEventListener('keydown', onKeydown)
    stopMediaListener?.()
    stopMediaListener = null
  })

  return {
    activeMenu,
    containerRef,
    bellRef,
    avatarRef,
    isMounted,
    toggleMenu,
    closeMenu,
  }
}
