<script setup lang="ts">
/**
 * CopilotSheet
 * Bottom-sheet chat dialog for the AI Copilot, built on BottomSheet (which
 * owns the dialog contract: teleport, backdrop, Esc/Tab keydown, focus
 * move/restore, scroll lock, transitions). This component only owns the chat
 * surface: scrollable message list (user right / assistant left via
 * ChatMessage), template prompt chips when the conversation is empty, a live
 * typing indicator while the assistant streams, and the input form.
 *
 * The composable is injected via props (messages/isStreaming/error/send) so
 * the component stays Storybook-friendly and unit-testable without touching
 * `fetch`. The bubble that owns the composable passes it down.
 */
import type { CopilotMessage } from '~/composables/useCopilotChat'

interface Props {
  open: boolean
  messages: CopilotMessage[]
  isStreaming: boolean
  error: string | null
  /** Template chips shown when messages is empty. */
  prompts?: string[]
}
const props = withDefaults(defineProps<Props>(), {
  prompts: () => [
    'When is my next flight?',
    'Which documents expire soon?',
    'How many hours left this month?',
    'Summarize the latest crew news',
  ],
})

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'send', text: string): void
}>()

const draft = ref('')
const listRef = ref<HTMLElement | null>(null)

const isEmpty = computed(() => props.messages.length === 0)

function close() {
  emit('close')
}

function onSubmit() {
  const text = draft.value.trim()
  if (!text || props.isStreaming) return
  emit('send', text)
  draft.value = ''
}

function onChip(prompt: string) {
  if (props.isStreaming) return
  emit('send', prompt)
}

// Auto-scroll to the newest message as it streams in. The scroll container is
// BottomSheet's __body (the ul itself does not scroll).
watch(
  () => props.messages.map((m) => m.text).join('|'),
  () => {
    const el = listRef.value
    const scroller = el?.closest('.bottom-sheet__body')
    if (scroller) scroller.scrollTop = scroller.scrollHeight
  },
)
</script>

<template>
  <BottomSheet
    :open="open"
    aria-label="AI Copilot"
    class="copilot-sheet"
    height="min(78dvh, 600px)"
    hide-handle
    unpadded
    @close="close"
  >
    <template #header>
      <h2 class="copilot-sheet__title">
        <Icon name="sparkles" :size="16" decorative /> Copilot
      </h2>
      <button
        type="button"
        class="copilot-sheet__close"
        aria-label="Close copilot"
        @click="close"
      >
        <Icon name="x" :size="18" decorative />
      </button>
    </template>

    <div v-if="isEmpty" class="copilot-sheet__empty">
      <div class="copilot-sheet__intro">
        <span class="copilot-sheet__emblem" aria-hidden="true">
          <Icon name="sparkles" :size="22" decorative />
        </span>
        <p class="copilot-sheet__empty-title">Ask me anything about your pilot data.</p>
        <p class="copilot-sheet__empty-hint">Schedules, flight-hour limits, documents &amp; crew news</p>
      </div>
      <div class="copilot-sheet__prompts">
        <button
          v-for="prompt in prompts"
          :key="prompt"
          type="button"
          class="copilot-sheet__prompt"
          :disabled="isStreaming"
          @click="onChip(prompt)"
        >
          <span>{{ prompt }}</span>
          <Icon name="arrow-right" :size="14" decorative class="copilot-sheet__prompt-arrow" />
        </button>
      </div>
    </div>

    <ul v-else ref="listRef" class="copilot-sheet__messages">
      <ChatMessage
        v-for="msg in messages"
        :key="msg.id"
        :role="msg.role"
        :text="msg.text"
      />
      <li v-if="isStreaming" class="copilot-sheet__typing">
        <span class="copilot-sheet__typing-dot" />
        <span class="copilot-sheet__typing-dot" />
        <span class="copilot-sheet__typing-dot" />
      </li>
    </ul>

    <template #footer>
      <p v-if="error" class="copilot-sheet__error" role="alert">{{ error }}</p>
      <form class="copilot-sheet__form" @submit.prevent="onSubmit">
        <input
          v-model="draft"
          type="text"
          class="copilot-sheet__input"
          placeholder="Ask the copilot…"
          autocomplete="off"
          :disabled="isStreaming"
          data-autofocus
        >
        <button
          type="submit"
          class="copilot-sheet__send"
          aria-label="Send message"
          :disabled="!draft.trim() || isStreaming"
        >
          <Icon name="send" :size="16" decorative />
        </button>
      </form>
    </template>
  </BottomSheet>
</template>

<style scoped lang="scss">
// Dialog contract (backdrop, transitions, panel chrome) lives in BottomSheet.
// Only chat-surface styling lives here.
.copilot-sheet {
  &__title {
    margin: 0;
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    font-size: var(--fs-md);
    font-weight: var(--fw-bold);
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

  &__empty {
    min-height: 100%;
    padding: var(--space-5) var(--space-4);
    display: flex;
    flex-direction: column;
    justify-content: safe center;
    gap: var(--space-5);
    align-items: stretch;
  }

  &__intro {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-2);
    text-align: center;
  }

  &__emblem {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    border-radius: var(--radius-card);
    background: var(--color-red-soft);
    border: 1px solid var(--color-red-border);
    color: var(--color-red);
  }

  &__empty-title {
    margin: 0;
    color: var(--color-text-primary);
    font-size: var(--fs-md);
    font-weight: var(--fw-bold);
    letter-spacing: -0.01em;
  }

  &__empty-hint {
    margin: 0;
    color: var(--color-text-muted);
    font-size: var(--fs-sm);
  }

  &__prompts {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  &__prompt {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    width: 100%;
    text-align: left;
    padding: var(--space-3) var(--space-4);
    background: var(--color-surface);
    border: 1px solid var(--color-border-subtle);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-xs);
    color: var(--color-text-primary);
    font-family: inherit;
    font-size: var(--fs-base-sm);
    font-weight: var(--fw-semibold);
    cursor: pointer;
    transition: background 0.15s ease, border-color 0.15s ease, transform 0.12s ease;

    &:hover:not(:disabled) {
      background: var(--color-surface-alt);
      border-color: var(--color-border);
      transform: translateY(-1px);
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      box-shadow: var(--shadow-focus);
    }
  }

  &__prompt-arrow {
    color: var(--color-text-muted);
    flex-shrink: 0;
  }

  &__messages {
    height: 100%;
    list-style: none;
    margin: 0;
    padding: var(--space-3) var(--space-4);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  &__typing {
    align-self: flex-start;
    display: inline-flex;
    gap: 4px;
    padding: var(--space-2) var(--space-3);
    background: var(--color-surface);
    border: 1px solid var(--color-border-subtle);
    border-radius: var(--radius-lg);
    border-bottom-left-radius: var(--space-1);
  }

  &__typing-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--color-text-secondary);
    animation: copilot-typing 1.2s ease-in-out infinite;

    &:nth-child(2) { animation-delay: 0.15s; }
    &:nth-child(3) { animation-delay: 0.3s; }
  }

  &__error {
    margin: 0 0 var(--space-2);
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-sm);
    font-size: var(--fs-sm);
    color: var(--color-expired-fg);
    background: var(--color-expired-bg);
    border: 1px solid var(--color-expired-border);
  }

  &__form {
    display: flex;
    gap: var(--space-2);
    padding: 0;
  }

  &__input {
    flex: 1;
    height: 44px;
    padding: 0 var(--space-4);
    background: var(--color-surface-alt);
    border: 1px solid var(--color-control-border);
    border-radius: var(--radius-pill);
    color: var(--color-text-primary);
    font-family: inherit;
    font-size: var(--fs-base);
    transition: border-color 0.15s ease, box-shadow 0.15s ease;

    &:focus {
      outline: 2px solid transparent;
      border-color: var(--color-copilot-focus-border);
      box-shadow: var(--shadow-focus-neutral);
    }

    &:focus-visible {
      outline: 2px solid transparent;
      border-color: var(--color-copilot-focus-border);
      box-shadow: var(--shadow-focus-neutral);
    }

    &:disabled {
      opacity: 0.6;
    }

    &::placeholder {
      color: var(--color-text-muted);
    }
  }

  &__send {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    background: var(--color-accent-fill);
    border: 1px solid transparent;
    border-radius: 50%;
    color: var(--color-on-accent);
    cursor: pointer;
    flex-shrink: 0;
    transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;

    &:hover:not(:disabled) {
      background: var(--color-accent-fill-hover);
    }

    &:disabled {
      background: var(--color-surface-alt);
      border-color: var(--color-border);
      color: var(--color-text-muted);
      cursor: not-allowed;
    }

    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      box-shadow: var(--shadow-focus);
    }
  }
}

@keyframes copilot-typing {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
  30% { transform: translateY(-3px); opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .copilot-sheet__typing-dot {
    animation: none !important;
  }

  .copilot-sheet__prompt {
    transition: none;

    &:hover:not(:disabled) {
      transform: none;
    }
  }
}
</style>
