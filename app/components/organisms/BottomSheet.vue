<script setup lang="ts">
/**
 * BottomSheet
 *
 * Generic mobile bottom-sheet dialog. Teleports to <body>, locks body scroll
 * while open, traps Tab within itself, restores focus on close, and emits
 * `close` on backdrop click or Escape. Body via default slot, optional
 * footer via named slot.
 *
 * Focus management follows the WCAG 2.1 dialog pattern (same approach as
 * CopilotSheet, generalised for arbitrary slotted content).
 *
 * The header is either the built-in `title` header (with close button) or
 * arbitrary markup via the `header` slot. Because the root is a Teleport,
 * fallthrough attrs (e.g. `class`) are forwarded manually onto the dialog
 * element — Vue cannot inherit them through a Teleport root.
 */
interface Props {
  open: boolean
  title?: string
  ariaLabel?: string
  /** Fixed sheet height (any CSS height value). Default: content-driven. */
  height?: string
  /** Drops body padding for sheets that manage their own spacing. */
  unpadded?: boolean
  /** Hides the drag handle bar. */
  hideHandle?: boolean
}
defineOptions({ inheritAttrs: false })
const props = defineProps<Props>()
const slots = useSlots()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const dialogRef = ref<HTMLElement | null>(null)
let previouslyFocused: HTMLElement | null = null
let savedBodyOverflow = ''

function close() {
  emit('close')
}

function isFocusable(el: Element): el is HTMLElement {
  return (
    el instanceof HTMLElement &&
    !el.hasAttribute('disabled') &&
    el.getAttribute('aria-hidden') !== 'true' &&
    el.tabIndex >= 0 &&
    el.offsetParent !== null
  )
}

function getFocusable(container: HTMLElement): HTMLElement[] {
  const selector =
    'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(isFocusable)
}

function focusIn() {
  const dlg = dialogRef.value
  if (!dlg) return
  // Caller may mark a preferred target (e.g. a chat input); else first
  // focusable child; else the dialog itself so Tab has a start point.
  const preferred = dlg.querySelector<HTMLElement>('[data-autofocus]')
  if (preferred) {
    preferred.focus()
    return
  }
  const focusable = getFocusable(dlg)
  if (focusable.length > 0) {
    focusable[0]?.focus()
  } else {
    dlg.focus()
  }
}

function onKeydown(event: KeyboardEvent) {
  if (!props.open) return
  if (event.key === 'Escape') {
    event.stopPropagation()
    close()
    return
  }
  if (event.key !== 'Tab') return

  const dlg = dialogRef.value
  if (!dlg) return
  const focusable = getFocusable(dlg)
  if (focusable.length === 0) {
    event.preventDefault()
    dlg.focus()
    return
  }

  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  const active = document.activeElement as HTMLElement | null

  if (event.shiftKey) {
    if (active === first || !dlg.contains(active)) {
      event.preventDefault()
      last?.focus()
    }
  } else if (active === last || !dlg.contains(active)) {
    event.preventDefault()
    first?.focus()
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (typeof window === 'undefined') return
    if (isOpen) {
      previouslyFocused = (document.activeElement as HTMLElement) ?? null
      savedBodyOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      document.addEventListener('keydown', onKeydown, true)
      // Move focus in on the next paint (after the dialog mounts).
      setTimeout(focusIn, 0)
    } else {
      document.removeEventListener('keydown', onKeydown, true)
      document.body.style.overflow = savedBodyOverflow
      savedBodyOverflow = ''
      previouslyFocused?.focus?.()
      previouslyFocused = null
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown, true)
  if (typeof window !== 'undefined' && document.body.style.overflow === 'hidden') {
    document.body.style.overflow = savedBodyOverflow
  }
})

// Only point at the built-in h2 when it actually renders — a #header slot
// replaces it (title + slot together would dangle the reference).
const labelledBy = computed(() =>
  props.title && !slots.header ? 'bottom-sheet-title' : undefined,
)
const dialogAriaLabel = computed(() => props.title ?? props.ariaLabel)
</script>

<template>
  <Teleport to="body">
    <Transition name="bottom-sheet">
      <div
        v-if="open"
        class="bottom-sheet__backdrop"
        @click.self="close"
      >
        <section
          ref="dialogRef"
          v-bind="$attrs"
          class="bottom-sheet"
          role="dialog"
          aria-modal="true"
          :aria-label="dialogAriaLabel"
          :aria-labelledby="labelledBy"
          tabindex="-1"
          :style="height ? { height } : undefined"
        >
          <div v-if="!hideHandle || title || $slots.header" class="bottom-sheet__top">
            <span v-if="!hideHandle" class="bottom-sheet__handle" aria-hidden="true" />

            <header v-if="title || $slots.header" class="bottom-sheet__header">
              <slot name="header">
                <h2 id="bottom-sheet-title" class="bottom-sheet__title">{{ title }}</h2>
                <button
                  type="button"
                  class="bottom-sheet__close"
                  aria-label="Close"
                  @click="close"
                >
                  <Icon name="x" :size="18" decorative />
                </button>
              </slot>
            </header>
          </div>

          <div class="bottom-sheet__body" :class="{ 'bottom-sheet__body--unpadded': unpadded }">
            <slot />
          </div>

          <footer v-if="$slots.footer" class="bottom-sheet__footer">
            <slot name="footer" />
          </footer>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="scss">
.bottom-sheet {
  &__backdrop {
    position: fixed;
    inset: 0;
    background: var(--color-backdrop);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
    display: flex;
    align-items: flex-end;
    justify-content: center;
    z-index: 200;
    padding: var(--space-3) 0 0;

    @media (min-width: 640px) {
      align-items: center;
      padding: var(--space-6);
    }
  }

  width: 100%;
  max-width: 540px;
  max-height: 88dvh;
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
  border-inline: 0;
  border-bottom: 0;
  border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  outline: none;

  @media (min-width: 640px) {
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    max-height: 84dvh;
  }

  &:focus-visible {
    outline: 2px solid transparent;
    box-shadow: var(--shadow-focus);
  }

  &__top {
    background: var(--color-sheet-chrome);
    border-bottom: 1px solid var(--color-border-subtle);
    flex-shrink: 0;
  }

  &__handle {
    display: block;
    width: 36px;
    height: 4px;
    margin: var(--space-2) auto 0;
    background: var(--color-control-border);
    opacity: 0.55;
    border-radius: var(--radius-full);
    flex-shrink: 0;

    @media (min-width: 640px) {
      display: none;
    }
  }

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    padding: var(--space-3) var(--space-4);
    background: transparent;
    flex-shrink: 0;
  }

  &__title {
    margin: 0;
    font-size: var(--fs-md);
    font-weight: var(--fw-bold);
    letter-spacing: -0.01em;
    color: var(--color-text-primary);
  }

  &__close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    margin: -4px -6px -4px 0;
    background: var(--color-surface-alt);
    border: 1px solid var(--color-border-subtle);
    border-radius: 50%;
    color: var(--color-text-secondary);
    cursor: pointer;
    flex-shrink: 0;
    transition: background 0.15s ease, color 0.15s ease;

    &:hover {
      background: var(--color-overlay);
      color: var(--color-text-primary);
    }

    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      box-shadow: var(--shadow-focus);
    }
  }

  &__body {
    flex: 1;
    overflow-y: auto;
    padding: var(--space-4);
    background: var(--color-sheet-body);
    -webkit-overflow-scrolling: touch;

    &:last-child {
      padding-bottom: calc(var(--space-4) + env(safe-area-inset-bottom, 0px));
    }

    &--unpadded {
      padding: 0;

      &:last-child {
        padding-bottom: env(safe-area-inset-bottom, 0px);
      }
    }

    @media (min-width: 640px) {
      &:last-child {
        padding-bottom: var(--space-4);
      }

      &--unpadded:last-child {
        padding-bottom: 0;
      }
    }
  }

  &__footer {
    flex-shrink: 0;
    padding: var(--space-3) var(--space-4);
    padding-bottom: calc(var(--space-3) + env(safe-area-inset-bottom, 0px));
    background: var(--color-sheet-chrome);
    border-top: 1px solid var(--color-border);

    @media (min-width: 640px) {
      padding-bottom: var(--space-3);
    }
  }
}

.bottom-sheet-enter-active {
  transition: opacity var(--modal-open-dur, 200ms) ease;
}
.bottom-sheet-leave-active {
  transition: opacity var(--modal-close-dur, 150ms) ease;
}
.bottom-sheet-enter-active .bottom-sheet {
  transition:
    transform var(--modal-open-dur, 200ms) ease,
    opacity var(--modal-open-dur, 200ms) ease;
}
.bottom-sheet-leave-active .bottom-sheet {
  transition:
    transform var(--modal-close-dur, 150ms) ease,
    opacity var(--modal-close-dur, 150ms) ease;
}
.bottom-sheet-enter-from,
.bottom-sheet-leave-to {
  opacity: 0;
}
.bottom-sheet-enter-from .bottom-sheet,
.bottom-sheet-leave-to .bottom-sheet {
  transform: translateY(20%);
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .bottom-sheet-enter-active,
  .bottom-sheet-leave-active,
  .bottom-sheet-enter-active .bottom-sheet,
  .bottom-sheet-leave-active .bottom-sheet {
    transition: none !important;
  }
}
</style>
