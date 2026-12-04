<script setup lang="ts">
/**
 * DashboardHeader
 * Sticky app-bar for the dashboard. Per brief: brand logo + welcome message
 * with pilot name + total flight hours + avatar + notification bell.
 *
 * The bell is always visible; its unread badge is hidden when there are no
 * unread notifications. Both the bell and the avatar open their own dropdown
 * panels — opening one closes the other (single activeDropdown).
 * Dropdowns close on outside click, Escape (which also restores focus to the
 * trigger), or option-specific action.
 *
 * Dumb organism: receives notifications via props (an item is unread when
 * `read !== true`) and emits `mark-read` / `mark-all-read`. Read-state
 * persistence lives in the notifications store.
 *
 * a11y: dropdowns are labelled groups of buttons (NOT role=menu/menuitem —
 * those roles imply arrow-key navigation and a strict widget pattern this UI
 * doesn't implement). Escape closes and returns focus to the trigger.
 *
 * Scroll-elevation: header is flat (no shadow) when the page is at the top
 * and gains var(--shadow-sm) once the user scrolls, communicating that the
 * sticky bar is overlaying content.
 */
import type { NotificationItem } from '~/types'

interface Props {
  pilotName?: string
  pilotId?: string
  /** Avatar fallback initials — caller supplies (pilot store computes + tests). */
  initials?: string
  pilotAvatar?: string
  /** Total accumulated flight hours — surfaced as a glanceable stat. */
  totalFlightHours?: number
  /** Bell dropdown entries. Unread when `read` is falsy — the notifications
   *  store resolves legacy persisted read ids into `read: true`. */
  notifications?: NotificationItem[]
  /** When true, hides the top brand/bell/avatar row at >=768px because the
   *  authenticated desktop shell provides a persistent global top bar. */
  hideTopBarOnDesktop?: boolean
}
const props = withDefaults(defineProps<Props>(), {
  notifications: () => [],
  hideTopBarOnDesktop: false,
})

const emit = defineEmits<{
  (e: 'tap-notifications' | 'tap-avatar' | 'logout' | 'mark-all-read'): void
  (e: 'mark-read', id: string): void
}>()

const initials = computed(() => props.initials ?? '?')

const formattedHours = computed(() => {
  if (typeof props.totalFlightHours !== 'number') return ''
  const rounded = Math.round(props.totalFlightHours * 10) / 10
  const isWhole = Number.isInteger(rounded)
  const str = isWhole
    ? rounded.toLocaleString('en-US')
    : rounded.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  return `${str}h`
})

// Dumb organism: an item is unread when its `read` prop flag is falsy. The
// parent resolves legacy persisted read state via the notifications store.
const unreadItems = computed(() => props.notifications.filter((n) => !n.read))
const unreadCount = computed(() => unreadItems.value.length)

type DropdownKey = 'profile' | 'notifications'
const activeDropdown = ref<DropdownKey | null>(null)
const headerRef = ref<HTMLElement | null>(null)
const bellRef = ref<HTMLButtonElement | null>(null)
const avatarRef = ref<HTMLButtonElement | null>(null)

// Tracks the element that opened the active dropdown so Escape can return
// focus to it (WCAG 2.1 disclosure-pattern expectation).
let lastTrigger: HTMLButtonElement | null = null

function toggleDropdown(which: DropdownKey) {
  if (activeDropdown.value === which) {
    closeDropdown()
    return
  }
  lastTrigger =
    which === 'notifications' ? bellRef.value : avatarRef.value
  activeDropdown.value = which
  if (which === 'profile') emit('tap-avatar')
  else emit('tap-notifications')
}

function closeDropdown() {
  activeDropdown.value = null
}

function onLogout() {
  closeDropdown()
  emit('logout')
}

function markAllRead() {
  emit('mark-all-read')
}

function onNotificationClick(item: NotificationItem) {
  emit('mark-read', item.id)
}

function onDocumentClick(event: MouseEvent) {
  if (activeDropdown.value === null) return
  if (!headerRef.value) return
  if (!headerRef.value.contains(event.target as Node)) {
    closeDropdown()
  }
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && activeDropdown.value !== null) {
    closeDropdown()
    // Restore focus to whichever trigger opened the dropdown. `lastTrigger`
    // is captured at open time so it survives the dropdown closing.
    lastTrigger?.focus?.()
    lastTrigger = null
  }
}

// Scroll-elevation: flat at the top, var(--shadow-sm) once scrolled.
const scrolled = ref(false)
function onScroll() {
  if (typeof window === 'undefined') return
  scrolled.value = window.scrollY > 4
}

const ICON_BY_VARIANT: Record<NonNullable<NotificationItem['variant']>, string> = {
  info: 'info',
  success: 'check-circle',
  warning: 'alert-triangle',
  danger: 'alert-octagon',
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onKeydown)
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onUnmounted(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onKeydown)
  if (typeof window !== 'undefined') {
    window.removeEventListener('scroll', onScroll)
  }
})

const headerClass = computed(() => ({
  'dashboard-header--scrolled': scrolled.value,
  'dashboard-header--desktop-integrated': props.hideTopBarOnDesktop,
  'dashboard-header--dropdown-open': activeDropdown.value !== null,
}))
</script>

<template>
  <header ref="headerRef" class="dashboard-header" :class="headerClass">
    <Teleport to="body">
      <div
        v-if="activeDropdown !== null"
        class="dashboard-header__scrim"
        aria-hidden="true"
        @click="closeDropdown"
      />
    </Teleport>
    <div
      class="dashboard-header__top"
      :class="{
        'dashboard-header__top--scrolled': scrolled,
        'dashboard-header__top--open': activeDropdown !== null,
      }"
    >
      <div class="dashboard-header__brand">
        <BrandLogo :height="26" />
      </div>

      <!-- Bell — always visible. Badge hides when no unread notifications. -->
      <div class="dashboard-header__notif-wrap">
        <button
          ref="bellRef"
          type="button"
          class="dashboard-header__notif"
          :aria-label="`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`"
          :aria-expanded="activeDropdown === 'notifications'"
          aria-haspopup="true"
          @click="toggleDropdown('notifications')"
        >
          <Icon name="bell" :size="22" />
          <span
            v-if="unreadCount > 0"
            class="dashboard-header__notif-badge t-badge"
            data-open="true"
          >{{ unreadCount }}</span>
        </button>

        <Transition name="dropdown">
          <div
            v-if="activeDropdown === 'notifications'"
            class="dashboard-header__dropdown dashboard-header__notif-dropdown"
          >
            <div class="dashboard-header__dropdown-header dashboard-header__notif-header">
              <p class="dashboard-header__notif-title">Notifications</p>
              <span v-if="unreadCount > 0" class="dashboard-header__notif-count">{{ unreadCount }} new</span>
            </div>
            <div class="dashboard-header__dropdown-divider" />
            <div class="dashboard-header__notif-list">
              <p v-if="notifications.length === 0" class="dashboard-header__notif-empty">
                You're all caught up.
              </p>
              <ul v-else class="dashboard-header__notif-items" aria-label="Notifications">
                <li
                  v-for="item in notifications"
                  :key="item.id"
                  class="dashboard-header__notif-item-wrap"
                >
                  <button
                    type="button"
                    class="dashboard-header__notif-item"
                    :class="{
                      'dashboard-header__notif-item--unread': !item.read,
                    }"
                    :aria-label="`${item.title}${!item.read ? ' (unread)' : ''}`"
                    @click="onNotificationClick(item)"
                  >
                    <span class="dashboard-header__notif-icon" :class="`dashboard-header__notif-icon--${item.variant ?? 'info'}`">
                      <Icon :name="ICON_BY_VARIANT[item.variant ?? 'info']" :size="16" />
                    </span>
                    <span class="dashboard-header__notif-content">
                      <span class="dashboard-header__notif-item-title">{{ item.title }}</span>
                      <span v-if="item.body" class="dashboard-header__notif-item-body">{{ item.body }}</span>
                      <span v-if="item.time" class="dashboard-header__notif-item-time">{{ item.time }}</span>
                    </span>
                    <span
                      v-if="!item.read"
                      class="dashboard-header__notif-dot"
                      aria-hidden="true"
                    />
                  </button>
                </li>
              </ul>
            </div>
            <div v-if="unreadCount > 0" class="dashboard-header__dropdown-divider" />
            <button
              v-if="unreadCount > 0"
              type="button"
              class="dashboard-header__mark-all"
              @click="markAllRead"
            >
              <Icon name="check" :size="14" decorative />
              <span>Mark all as read</span>
            </button>
          </div>
        </Transition>
      </div>

      <!-- Avatar trigger + profile dropdown -->
      <div class="dashboard-header__avatar-wrap">
        <button
          ref="avatarRef"
          type="button"
          class="dashboard-header__avatar-btn"
          aria-label="Open profile menu"
          :aria-expanded="activeDropdown === 'profile'"
          aria-haspopup="true"
          @click="toggleDropdown('profile')"
        >
          <Avatar :src="pilotAvatar" :name="pilotName" :initials="initials" size="md" />
        </button>

        <Transition name="dropdown">
          <div
            v-if="activeDropdown === 'profile'"
            class="dashboard-header__dropdown"
            aria-label="Profile menu"
          >
            <div class="dashboard-header__dropdown-header">
              <p v-if="pilotName" class="dashboard-header__dropdown-name">{{ pilotName }}</p>
              <p v-if="pilotId" class="dashboard-header__dropdown-id">Pilot ID · {{ pilotId }}</p>
            </div>
            <div class="dashboard-header__dropdown-divider" />
            <button type="button" class="dashboard-header__logout" @click="onLogout">
              <Icon name="log-out" :size="16" />
              <span>Sign out</span>
            </button>
          </div>
        </Transition>
      </div>
    </div>

    <div v-if="pilotName" class="dashboard-header__welcome">
      <div class="dashboard-header__identity">
        <p class="dashboard-header__greeting">Welcome back,</p>
        <h1 class="dashboard-header__name">{{ pilotName }}</h1>
      </div>
      <p v-if="formattedHours" class="dashboard-header__hours">
        <Icon name="clock" :size="14" decorative />
        <span>{{ formattedHours }} total flight time</span>
      </p>
    </div>
  </header>
</template>

<style scoped lang="scss">
@keyframes t-badge-slide-in {
  from { transform: translate(var(--badge-offset-x), var(--badge-offset-y)); }
  to   { transform: translate(0, 0); }
}

.t-badge {
  position: absolute;
  top: -6px;
  right: -8px;
  pointer-events: none;
  will-change: transform;
}
.t-badge[data-open="true"] {
  animation: t-badge-slide-in var(--badge-slide-dur) var(--badge-slide-ease);
}

.t-badge-dot {
  display: block;
  transform-origin: center;
  transform: scale(1);
  opacity: 1;
  filter: blur(0);
  transition:
    transform var(--badge-pop-dur)  var(--badge-pop-ease),
    opacity   var(--badge-fade-dur) var(--badge-pop-ease),
    filter    var(--badge-pop-dur)  var(--badge-pop-ease);
  will-change: transform, opacity, filter;
}
.t-badge[data-open="false"] .t-badge-dot {
  transform: scale(0);
  opacity: 0;
  filter: blur(var(--badge-blur));
  transition:
    transform var(--badge-pop-close-dur)  var(--badge-close-ease),
    opacity   var(--badge-fade-close-dur) var(--badge-close-ease),
    filter    var(--badge-pop-close-dur)  var(--badge-close-ease);
}

@media (prefers-reduced-motion: reduce) {
  .t-badge, .t-badge-dot { animation: none !important; transition: none !important; }
}

.dashboard-header {
  // Transparent layout participation lets __top stick across the entire page
  // scroll on mobile while __welcome scrolls naturally out of view.
  display: contents;

  &--desktop-integrated {
    @media (min-width: 768px) {
      .dashboard-header__top {
        display: none;
      }

      .dashboard-header__welcome {
        padding-top: var(--space-5);
      }
    }
  }

  &__top {
    position: sticky;
    top: 0;
    z-index: 30;
    display: flex;
    align-items: center;
    gap: var(--space-2);
    height: 60px;
    padding: 0 var(--space-4);
    margin: 0 calc(-1 * var(--space-4));
    background: var(--color-nav-bg);
    border-bottom: 1px solid var(--color-border-subtle);
    transition: box-shadow 0.2s ease, border-color 0.2s ease;

    @media (min-width: 768px) {
      margin: 0;
      border-radius: 0 0 var(--radius-card) var(--radius-card);
      border-left: 1px solid var(--color-border-subtle);
      border-right: 1px solid var(--color-border-subtle);
      padding: 0 var(--space-5);
    }

    &--scrolled {
      box-shadow: var(--shadow-sm);
      border-bottom-color: var(--color-border);
    }

    &--open {
      z-index: 60;
    }
  }

  &__brand {
    flex: 1;
    display: flex;
    align-items: center;
  }

  &__notif-wrap {
    position: relative;
  }

  &__notif {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    background: var(--color-surface-alt);
    border: 1px solid var(--color-border-subtle);
    border-radius: var(--radius-full);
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

  &__notif-badge {
    position: absolute;
    top: 0;
    right: 0;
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

  &__avatar-wrap {
    position: relative;
  }

  &__avatar-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    min-height: 44px;
    padding: 0;
    background: transparent;
    border: 0;
    cursor: pointer;
    border-radius: 50%;

    &:hover :deep(.avatar) {
      border-color: var(--color-text-muted);
    }

    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      box-shadow: var(--shadow-focus);
    }
  }

  &__welcome {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--space-2) var(--space-4);
    padding: 0;
  }

  &__identity {
    display: flex;
    flex-direction: column;
    gap: 1px;
  }

  &__greeting {
    margin: 0;
    font-size: var(--fs-sm);
    font-weight: var(--fw-medium);
    color: var(--color-text-secondary);
  }

  &__name {
    margin: 0;
    font-size: var(--fs-xl);
    font-weight: var(--fw-extrabold);
    color: var(--color-text-primary);
    letter-spacing: -0.02em;
    line-height: 1.15;
  }

  &__hours {
    margin: 0;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px;
    border-radius: var(--radius-full);
    background: var(--color-surface-alt);
    border: 1px solid var(--color-border-subtle);
    font-size: var(--fs-sm);
    color: var(--color-text-secondary);
    font-variant-numeric: tabular-nums;

    :deep(span) {
      font-weight: var(--fw-semibold);
      color: var(--color-text-primary);
    }
  }

  &__dropdown {
    position: absolute;
    top: calc(100% + var(--space-2));
    right: 0;
    min-width: 232px;
    background: var(--color-surface-elevated);
    border-radius: var(--radius-card);
    box-shadow: var(--shadow-lg);
    border: 1px solid var(--color-border);
    overflow: hidden;
    z-index: 40;
  }

  &__notif-dropdown {
    width: min(360px, calc(100vw - var(--space-4) * 2));
    min-width: 0;
    right: 0;

    @media (max-width: 639px) {
      position: fixed;
      top: 68px;
      left: var(--space-4);
      right: var(--space-4);
      width: auto;
    }
  }

  &__notif-title {
    margin: 0;
    font-size: var(--fs-md);
    font-weight: var(--fw-bold);
    color: var(--color-text-primary);
  }

  &__notif-count {
    font-size: var(--fs-xs);
    color: var(--color-text-secondary);
    font-weight: var(--fw-semibold);
    padding: 2px 8px;
    border-radius: var(--radius-full);
    background: var(--color-surface-alt);
    border: 1px solid var(--color-border-subtle);
  }

  &__notif-list {
    max-height: min(380px, 55vh);
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  &__notif-items {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  &__notif-empty {
    margin: 0;
    padding: var(--space-4) var(--space-3);
    text-align: center;
    font-size: var(--fs-base-sm);
    color: var(--color-text-muted);
  }

  &__notif-item-wrap {
    border-bottom: 1px solid var(--color-border-subtle);

    &:last-child {
      border-bottom: 0;
    }
  }

  &__notif-item {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: start;
    gap: var(--space-3);
    padding: var(--space-3) var(--space-4);
    width: 100%;
    border: 0;
    background: transparent;
    text-align: left;
    cursor: pointer;
    transition: background 0.12s ease;
    font-family: inherit;

    &:hover {
      background: var(--color-surface-alt);
    }

    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: -2px;
      box-shadow: inset 0 0 0 2px var(--color-red);
    }

    &--unread {
      background: var(--color-overlay);
    }
  }

  &__notif-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: var(--radius-md);
    flex-shrink: 0;

    &--info {
      color: var(--color-info-fg);
      background: var(--color-info-bg);
    }
    &--success {
      color: var(--color-safe-fg);
      background: var(--color-safe-bg);
    }
    &--warning {
      color: var(--color-soon-fg);
      background: var(--color-soon-bg);
    }
    &--danger {
      color: var(--color-expired-fg);
      background: var(--color-expired-bg);
    }
  }

  &__notif-content {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  &__notif-item-title {
    font-size: var(--fs-base);
    font-weight: var(--fw-semibold);
    color: var(--color-text-primary);
    line-height: 1.3;
  }

  &__notif-item-body {
    font-size: var(--fs-base-sm);
    color: var(--color-text-secondary);
    line-height: 1.35;
  }

  &__notif-item-time {
    margin-top: 2px;
    font-size: var(--fs-xs);
    color: var(--color-text-muted);
  }

  &__notif-dot {
    width: 8px;
    height: 8px;
    border-radius: var(--radius-full);
    background: var(--color-red);
    margin-top: 6px;
    flex-shrink: 0;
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
    transition: background 0.15s ease;

    &:hover {
      background: var(--color-surface-alt);
    }

    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: -2px;
      box-shadow: inset 0 0 0 2px var(--color-red);
    }
  }

  &__dropdown-header {
    padding: var(--space-3) var(--space-4);
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &__notif-header {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  &__dropdown-name {
    margin: 0;
    font-size: var(--fs-md);
    font-weight: var(--fw-bold);
    color: var(--color-text-primary);
  }

  &__dropdown-id {
    margin: 0;
    font-size: var(--fs-base-sm);
    color: var(--color-text-secondary);
  }

  &__dropdown-divider {
    height: 1px;
    background: var(--color-border);
  }

  &__logout {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    width: 100%;
    padding: var(--space-3) var(--space-4);
    background: transparent;
    border: 0;
    color: var(--color-red);
    font-size: var(--fs-base);
    font-weight: var(--fw-semibold);
    cursor: pointer;
    text-align: left;
    transition: background 0.15s ease;

    &:hover {
      background: var(--color-expired-bg);
    }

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
.dashboard-header__scrim {
  position: fixed;
  inset: 0;
  background: rgba(8, 18, 31, 0.42);
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
  z-index: 55;
}
</style>
