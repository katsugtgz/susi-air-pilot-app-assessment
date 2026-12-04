<script setup lang="ts">
/**
 * Default layout — authenticated shell.
 *
 * Responsive navigation:
 * - Mobile (< 768px): opaque bottom tab bar with centered Copilot trigger so
 *   zero floating chrome occludes cards, charts, or list rows.
 * - Tablet / Desktop (>= 768px): persistent sticky top navigation bar across
 *   all authenticated routes (BrandLogo · Nav tabs · Copilot · Bell · Avatar),
 *   eliminating floating bottom docks over content.
 */
import { useRoute, useRouter } from 'vue-router'
import { navigateTo } from '#app'
import { usePilotStore } from '~/stores/pilot'
import { useCopilotChat } from '~/composables/useCopilotChat'
import {
  NOTIFICATION_ICON_BY_VARIANT,
  formatNotificationAriaLabel,
  useHeaderMenus,
} from '~/composables/useHeaderMenus'
import { useHeaderBriefing } from '~/composables/useHeaderBriefing'
import type { NavItem } from '~/types'

const route = useRoute()
const router = useRouter()

const pilotStore = usePilotStore()

// Map nested section routes (e.g. /documents) to their parent tab so
// wayfinding stays clear across both mobile and desktop navigation.
const activeRoute = computed(() => {
  if (route.path.startsWith('/documents')) return '/more'
  return route.path
})

const items: NavItem[] = [
  { label: 'Home', icon: 'home', to: '/home' },
  { label: 'Schedule', icon: 'calendar', to: '/schedule' },
  { label: 'Logbook', icon: 'book', to: '/logbook' },
  { label: 'More', icon: 'more-horizontal', to: '/more' },
]

function onNavigate(to: string) {
  closeDesktopMenu()
  if (to !== route.path) router.push(to)
}

// Desktop global top-bar notifications & profile dropdown state (shared composable)
const {
  activeMenu: desktopMenu,
  containerRef: desktopNavRef,
  bellRef: desktopBellRef,
  avatarRef: desktopAvatarRef,
  isMounted,
  toggleMenu: toggleDesktopMenu,
  closeMenu: closeDesktopMenu,
} = useHeaderMenus({
  closeOnMediaQuery: '(max-width: 767.98px)',
})

const {
  notifications,
  unreadCount,
  markRead: onMarkRead,
  markAllRead: onMarkAllRead,
  logout,
} = useHeaderBriefing({
  onSignedOut: () => navigateTo('/'),
})

// Gate localStorage-backed unread count behind client mount so SSR and initial
// hydration match cleanly across all authenticated routes.
const displayedUnreadCount = computed(() => (isMounted.value ? unreadCount.value : 0))

function onLogout() {
  closeDesktopMenu()
  logout()
}

// Shared AI Copilot sheet state (triggered from mobile nav center button or desktop top bar)
const copilotOpen = ref(false)
const { messages: copilotMessages, isStreaming: copilotStreaming, error: copilotError, send: sendCopilot } =
  useCopilotChat()

function openCopilot() {
  closeDesktopMenu()
  copilotOpen.value = true
}
</script>

<template>
  <div class="default-layout">
    <OfflineBanner />

    <!-- Persistent desktop top app bar (>= 768px) -->
    <header ref="desktopNavRef" class="desktop-bar" :class="{ 'desktop-bar--open': desktopMenu !== null }">
      <Teleport to="body">
        <div
          v-if="desktopMenu !== null"
          class="desktop-bar__scrim"
          aria-hidden="true"
          @click="closeDesktopMenu"
        />
      </Teleport>
      <div class="desktop-bar__inner">
        <button
          type="button"
          class="desktop-bar__brand"
          aria-label="Susi Air Home"
          @click="onNavigate('/home')"
        >
          <BrandLogo :height="26" />
        </button>

        <nav class="desktop-bar__nav" aria-label="Primary navigation">
          <button
            v-for="item in items"
            :key="item.to"
            type="button"
            class="desktop-bar__link"
            :class="{ 'desktop-bar__link--active': item.to === activeRoute }"
            :aria-current="item.to === activeRoute ? 'page' : undefined"
            @click="onNavigate(item.to)"
          >
            <Icon :name="item.icon" :size="17" decorative />
            <span>{{ item.label }}</span>
          </button>
        </nav>

        <div class="desktop-bar__actions">
          <button
            type="button"
            class="desktop-bar__copilot"
            aria-label="Open AI copilot"
            @click="openCopilot"
          >
            <Icon name="sparkles" :size="15" decorative />
            <span>Copilot</span>
          </button>

          <div class="desktop-bar__menu-wrap">
            <button
              ref="desktopBellRef"
              type="button"
              class="desktop-bar__icon-btn"
              :aria-label="`Notifications${displayedUnreadCount > 0 ? ` (${displayedUnreadCount} unread)` : ''}`"
              :aria-expanded="desktopMenu === 'notifications'"
              aria-haspopup="true"
              @click="toggleDesktopMenu('notifications')"
            >
              <Icon name="bell" :size="19" decorative />
              <span v-if="displayedUnreadCount > 0" class="desktop-bar__badge">{{ displayedUnreadCount }}</span>
            </button>

            <Transition name="dropdown">
              <div
                v-if="desktopMenu === 'notifications'"
                class="desktop-bar__dropdown desktop-bar__dropdown--notifs"
              >
                <div class="desktop-bar__dropdown-head desktop-bar__dropdown-head--row">
                  <p class="desktop-bar__dropdown-title">Notifications</p>
                  <span v-if="displayedUnreadCount > 0" class="desktop-bar__count-pill">{{ displayedUnreadCount }} new</span>
                </div>
                <div class="desktop-bar__divider" />
                <div class="desktop-bar__notif-list">
                  <p v-if="notifications.length === 0" class="desktop-bar__empty">
                    You're all caught up.
                  </p>
                  <ul v-else class="desktop-bar__notif-items" aria-label="Notifications">
                    <li v-for="n in notifications" :key="n.id" class="desktop-bar__notif-row-wrap">
                      <button
                        type="button"
                        class="desktop-bar__notif-row"
                        :class="{ 'desktop-bar__notif-row--unread': !n.read }"
                        :aria-label="formatNotificationAriaLabel(n)"
                        @click="onMarkRead(n.id)"
                      >
                        <span class="desktop-bar__notif-icon" :class="`desktop-bar__notif-icon--${n.variant ?? 'info'}`">
                          <Icon :name="NOTIFICATION_ICON_BY_VARIANT[n.variant ?? 'info']" :size="16" decorative />
                        </span>
                        <span class="desktop-bar__notif-copy">
                          <span class="desktop-bar__notif-title">{{ n.title }}</span>
                          <span v-if="n.body" class="desktop-bar__notif-body">{{ n.body }}</span>
                          <span v-if="n.time" class="desktop-bar__notif-tag">{{ n.time }}</span>
                        </span>
                        <span v-if="!n.read" class="desktop-bar__unread-dot" aria-hidden="true" />
                      </button>
                    </li>
                  </ul>
                </div>
                <template v-if="displayedUnreadCount > 0">
                  <div class="desktop-bar__divider" />
                  <button type="button" class="desktop-bar__mark-all" @click="onMarkAllRead">
                    <Icon name="check" :size="14" decorative />
                    <span>Mark all as read</span>
                  </button>
                </template>
              </div>
            </Transition>
          </div>

          <div class="desktop-bar__menu-wrap">
            <button
              ref="desktopAvatarRef"
              type="button"
              class="desktop-bar__avatar-btn"
              aria-label="Open profile menu"
              :aria-expanded="desktopMenu === 'profile'"
              aria-haspopup="true"
              @click="toggleDesktopMenu('profile')"
            >
              <Avatar :name="pilotStore.name" :initials="pilotStore.initials" size="sm" />
            </button>

            <Transition name="dropdown">
              <div
                v-if="desktopMenu === 'profile'"
                class="desktop-bar__dropdown"
                aria-label="Profile menu"
              >
                <div class="desktop-bar__dropdown-head">
                  <p class="desktop-bar__dropdown-title">{{ pilotStore.name }}</p>
                  <p class="desktop-bar__dropdown-sub">Pilot ID · {{ pilotStore.pilotId }}</p>
                </div>
                <div class="desktop-bar__divider" />
                <button type="button" class="desktop-bar__logout" @click="onLogout">
                  <Icon name="log-out" :size="16" decorative />
                  <span>Sign out</span>
                </button>
              </div>
            </Transition>
          </div>
        </div>
      </div>
    </header>

    <main class="default-layout__main">
      <slot />
    </main>

    <!-- Mobile-only bottom tab bar (< 768px) with centered Copilot action -->
    <div class="default-layout__mobile-nav">
      <BottomNavigation
        :items="items"
        :active-route="activeRoute"
        show-copilot-action
        @navigate="onNavigate"
        @open-copilot="openCopilot"
      />
    </div>

    <!-- AI Copilot sheet — lazy + client-only so it adds zero SSR / LCP cost. -->
    <ClientOnly>
      <LazyCopilotSheet
        :open="copilotOpen"
        :messages="copilotMessages"
        :is-streaming="copilotStreaming"
        :error="copilotError"
        @close="copilotOpen = false"
        @send="sendCopilot"
      />
    </ClientOnly>
  </div>
</template>

<style scoped lang="scss">
.default-layout {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  background: var(--color-bg);

  &__main {
    flex: 1;
    width: 100%;
    margin: 0 auto;
    // Clear the mobile bottom tab bar cleanly with zero floating FAB overlap.
    padding-bottom: calc(84px + env(safe-area-inset-bottom));
    max-width: 480px;

    @media (min-width: 640px) {
      max-width: 640px;
    }

    @media (min-width: 768px) {
      max-width: 820px;
      padding-bottom: var(--space-10);
    }

    @media (min-width: 1024px) {
      max-width: 1020px;
    }
  }

  &__mobile-nav {
    @media (min-width: 768px) {
      display: none;
    }
  }
}

.desktop-bar {
  display: none;

  @media (min-width: 768px) {
    display: block;
    position: sticky;
    top: 0;
    z-index: 45;
    width: 100%;
    background: var(--color-nav-bg);
    border-bottom: 1px solid var(--color-border);
    box-shadow: var(--shadow-xs);
  }

  &--open {
    z-index: 60;
  }

  &__inner {
    position: relative;
    z-index: 46;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
    height: 64px;
    width: 100%;
    max-width: 820px;
    margin: 0 auto;
    padding: 0 var(--space-4);

    @media (min-width: 1024px) {
      max-width: 1020px;
    }
  }

  &__brand {
    display: inline-flex;
    align-items: center;
    padding: 4px 2px;
    background: transparent;
    border: 0;
    border-radius: var(--radius-sm);
    cursor: pointer;

    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      box-shadow: var(--shadow-focus);
    }
  }

  &__nav {
    display: flex;
    align-items: center;
    gap: var(--space-1);
  }

  &__link {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    height: 40px;
    padding: 0 var(--space-3);
    border: 0;
    border-radius: var(--radius-pill);
    background: transparent;
    color: var(--color-text-secondary);
    font-family: inherit;
    font-size: var(--fs-base-sm);
    font-weight: var(--fw-semibold);
    white-space: nowrap;
    cursor: pointer;
    transition: background 0.15s ease, color 0.15s ease;

    &:hover:not(.desktop-bar__link--active) {
      background: var(--color-overlay);
      color: var(--color-text-primary);
    }

    &--active {
      background: var(--color-red-soft);
      color: var(--color-red);
      font-weight: var(--fw-bold);
    }

    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      box-shadow: var(--shadow-focus);
    }
  }

  &__actions {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  &__copilot {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 38px;
    padding: 0 var(--space-3);
    border-radius: var(--radius-pill);
    border: 1px solid var(--color-red-border);
    background: var(--color-accent-fill);
    color: var(--color-on-accent);
    font-family: inherit;
    font-size: var(--fs-sm);
    font-weight: var(--fw-bold);
    white-space: nowrap;
    cursor: pointer;
    box-shadow: 0 2px 8px rgba(204, 26, 58, 0.24);
    transition: background 0.15s ease, transform 0.1s ease, box-shadow 0.15s ease;

    &:hover {
      background: var(--color-accent-fill-hover);
      box-shadow: 0 4px 12px rgba(204, 26, 58, 0.3);
    }

    &:active {
      transform: scale(0.97);
    }

    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      box-shadow: var(--shadow-focus);
    }
  }

  &__menu-wrap {
    position: relative;
  }

  &__icon-btn {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: var(--radius-full);
    background: var(--color-surface-alt);
    border: 1px solid var(--color-border-subtle);
    color: var(--color-text-secondary);
    cursor: pointer;
    transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;

    &:hover {
      background: var(--color-surface);
      border-color: var(--color-border);
      color: var(--color-text-primary);
    }

    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      box-shadow: var(--shadow-focus);
    }
  }

  &__badge {
    position: absolute;
    top: -2px;
    right: -2px;
    min-width: 18px;
    height: 18px;
    padding: 0 4px;
    border-radius: var(--radius-full);
    background: var(--color-accent-fill);
    color: var(--color-on-accent);
    border: 2px solid var(--color-surface);
    font-size: 10px;
    font-weight: var(--fw-bold);
    font-variant-numeric: tabular-nums;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
  }

  &__avatar-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    padding: 0;
    background: transparent;
    border: 0;
    border-radius: 50%;
    cursor: pointer;

    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      box-shadow: var(--shadow-focus);
    }
  }

  &__dropdown {
    position: absolute;
    top: calc(100% + var(--space-2));
    right: 0;
    min-width: 240px;
    background: var(--color-surface-elevated);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-card);
    box-shadow: var(--shadow-lg);
    overflow: hidden;
    z-index: 50;

    &--notifs {
      width: 360px;
    }
  }

  &__dropdown-head {
    padding: var(--space-3) var(--space-4);
    display: flex;
    flex-direction: column;
    gap: 2px;

    &--row {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }
  }

  &__dropdown-title {
    margin: 0;
    font-size: var(--fs-md);
    font-weight: var(--fw-bold);
    color: var(--color-text-primary);
  }

  &__dropdown-sub {
    margin: 0;
    font-size: var(--fs-base-sm);
    color: var(--color-text-secondary);
  }

  &__count-pill {
    font-size: var(--fs-xs);
    font-weight: var(--fw-semibold);
    color: var(--color-text-secondary);
    padding: 2px 8px;
    border-radius: var(--radius-full);
    background: var(--color-surface-alt);
    border: 1px solid var(--color-border-subtle);
  }

  &__divider {
    height: 1px;
    background: var(--color-border-subtle);
  }

  &__notif-list {
    max-height: 360px;
    overflow-y: auto;
  }

  &__empty {
    margin: 0;
    padding: var(--space-4);
    text-align: center;
    font-size: var(--fs-base-sm);
    color: var(--color-text-muted);
  }

  &__notif-items {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  &__notif-row-wrap {
    border-bottom: 1px solid var(--color-border-subtle);
    &:last-child { border-bottom: 0; }
  }

  &__notif-row {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: start;
    gap: var(--space-3);
    width: 100%;
    padding: var(--space-3) var(--space-4);
    border: 0;
    background: transparent;
    text-align: left;
    font-family: inherit;
    cursor: pointer;
    transition: background 0.12s ease;

    &:hover { background: var(--color-surface-alt); }
    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: -2px;
      box-shadow: inset 0 0 0 2px var(--color-red);
    }
    &--unread { background: var(--color-overlay); }
  }

  &__notif-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: var(--radius-md);

    &--info { color: var(--color-info-fg); background: var(--color-info-bg); }
    &--success { color: var(--color-safe-fg); background: var(--color-safe-bg); }
    &--warning { color: var(--color-soon-fg); background: var(--color-soon-bg); }
    &--danger { color: var(--color-expired-fg); background: var(--color-expired-bg); }
  }

  &__notif-copy {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  &__notif-title {
    font-size: var(--fs-base-sm);
    font-weight: var(--fw-semibold);
    color: var(--color-text-primary);
    line-height: 1.3;
  }

  &__notif-body {
    font-size: var(--fs-sm);
    color: var(--color-text-secondary);
    line-height: 1.35;
  }

  &__notif-tag {
    margin-top: 2px;
    font-size: var(--fs-xs);
    color: var(--color-text-muted);
  }

  &__unread-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--color-red);
    margin-top: 6px;
  }

  &__mark-all {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    width: 100%;
    padding: var(--space-3);
    border: 0;
    background: transparent;
    color: var(--color-text-secondary);
    font-family: inherit;
    font-size: var(--fs-base-sm);
    font-weight: var(--fw-semibold);
    cursor: pointer;

    &:hover { background: var(--color-surface-alt); }
    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: -2px;
      box-shadow: inset 0 0 0 2px var(--color-red);
    }
  }

  &__logout {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    width: 100%;
    padding: var(--space-3) var(--space-4);
    border: 0;
    background: transparent;
    color: var(--color-red);
    font-family: inherit;
    font-size: var(--fs-base);
    font-weight: var(--fw-semibold);
    cursor: pointer;
    text-align: left;

    &:hover { background: var(--color-expired-bg); }
    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: -2px;
      box-shadow: inset 0 0 0 2px var(--color-red);
    }
  }
}

.dropdown-enter-active,
.dropdown-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>

<style lang="scss">
.desktop-bar__scrim {
  position: fixed;
  inset: 0;
  background: rgba(8, 18, 31, 0.34);
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
  z-index: 55;

  @media (max-width: 767.98px) {
    display: none;
  }
}
</style>
