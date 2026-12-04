import { describe, it, expect, beforeEach, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useHeaderBriefing } from './useHeaderBriefing'
import { useSessionStore } from '~/stores/session'

describe('useHeaderBriefing', () => {
  beforeEach(() => {
    window.localStorage.clear()
    setActivePinia(createPinia())
  })

  it('derives briefing notifications and supports markRead / markAllRead', () => {
    const { notifications, unreadCount, markRead, markAllRead } = useHeaderBriefing()

    expect(notifications.value.length).toBeGreaterThan(0)
    const initialUnread = unreadCount.value
    expect(initialUnread).toBe(notifications.value.length)

    markRead(notifications.value[0]!.id)
    expect(unreadCount.value).toBe(initialUnread - 1)

    markAllRead()
    expect(unreadCount.value).toBe(0)
    expect(notifications.value.every((n) => n.read)).toBe(true)
  })

  it('signs out the session store and invokes onSignedOut callback', () => {
    const session = useSessionStore()
    session.signIn('PSA-1042')
    expect(session.isAuthenticated).toBe(true)

    const onSignedOut = vi.fn()
    const { logout } = useHeaderBriefing({ onSignedOut })
    logout()

    expect(session.isAuthenticated).toBe(false)
    expect(onSignedOut).toHaveBeenCalledTimes(1)
  })
})
