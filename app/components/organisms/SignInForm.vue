<script setup lang="ts">
/**
 * SignInForm
 * Pilot ID + Password form. Emits `submit` with the entered credentials; the
 * parent page (index.vue) persists the session and navigates. While `loading`
 * is true the submit button swaps to a "Signing in…" affordance (BaseButton's
 * spinner + disabled state) so the round-trip feels real.
 *
 * MUST include the "Need help? Contact CRD" helper link below the form —
 * easy to treat as decorative and skip.
 */

interface Props {
  loading?: boolean
  error?: string
}
const props = withDefaults(defineProps<Props>(), { loading: false, error: '' })

const emit = defineEmits<{
  (e: 'submit', payload: { pilotId: string; password: string }): void
  (e: 'contact-crd'): void
}>()

const pilotId = ref('')
const password = ref('')

const submitLabel = computed(() => (props.loading ? 'Signing in…' : 'Sign In'))

// Demo-only: auth accepts any input, so this just saves typing for reviewers.
function fillDemo() {
  pilotId.value = 'PSA-1042'
  password.value = 'demo-password'
}

function onSubmit() {
  emit('submit', { pilotId: pilotId.value, password: password.value })
}
</script>

<template>
  <form class="sign-in-form" @submit.prevent="onSubmit">
    <header class="sign-in-form__header">
      <h1 class="sign-in-form__title">Welcome back</h1>
      <p class="sign-in-form__subtitle">Sign in to your pilot dashboard</p>
    </header>

    <FormField
      v-model="pilotId"
      label="Pilot ID"
      name="pilotId"
      placeholder="PSA-1042"
      autocomplete="username"
      required
    />
    <FormField
      v-model="password"
      label="Password"
      type="password"
      name="password"
      placeholder="••••••••"
      autocomplete="current-password"
      required
    />

    <p v-if="error" class="sign-in-form__error" role="alert">{{ error }}</p>

    <BaseButton type="submit" variant="primary" size="lg" full-width :loading="loading">
      {{ submitLabel }}
    </BaseButton>

    <!-- Demo shortcut — auth accepts any input; this just saves typing. -->
    <button type="button" class="sign-in-form__demo-fill" @click="fillDemo">
      Fill demo credentials
    </button>

    <!-- CRD helper link — REQUIRED per brief §5. NOT decorative. -->
    <p class="sign-in-form__help">
      Need help?
      <button type="button" class="sign-in-form__help-link" @click="$emit('contact-crd')">
        Contact CRD
      </button>
    </p>
  </form>
</template>

<style scoped lang="scss">
.sign-in-form {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  width: 100%;
  max-width: 400px;
  margin: 0 auto;
  padding: var(--space-6) var(--space-5);
  background: var(--color-surface);
  border: 1px solid var(--color-border-subtle);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-md);

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, #a6142e 0%, #cc1a3a 48%, #ff6b81 100%);
  }

  &__header {
    text-align: center;
    margin-bottom: var(--space-1);
  }

  &__title {
    margin: 0;
    font-size: var(--fs-2xl);
    font-weight: var(--fw-extrabold);
    letter-spacing: -0.02em;
    color: var(--color-text-primary);
  }

  &__subtitle {
    margin: var(--space-1) 0 0;
    font-size: var(--fs-base);
    color: var(--color-text-secondary);
  }

  &__error {
    margin: 0;
    padding: var(--space-2) var(--space-3);
    background: var(--color-expired-bg);
    border: 1px solid var(--color-expired-border);
    color: var(--color-expired-fg);
    font-size: var(--fs-base-sm);
    font-weight: var(--fw-medium);
    border-radius: var(--radius-sm);
  }

  &__demo-fill {
    margin: var(--space-1) auto 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    background: var(--color-surface-alt);
    border: 1px solid var(--color-control-border);
    padding: 8px var(--space-4);
    border-radius: var(--radius-pill);
    color: var(--color-text-secondary);
    font-family: inherit;
    font-size: var(--fs-sm);
    font-weight: var(--fw-semibold);
    cursor: pointer;
    transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;

    &:hover {
      background: var(--color-overlay);
      border-color: var(--color-text-secondary);
      color: var(--color-text-primary);
    }

    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      box-shadow: var(--shadow-focus);
    }
  }

  &__help {
    margin: var(--space-1) 0 0;
    padding-top: var(--space-3);
    border-top: 1px solid var(--color-border-subtle);
    text-align: center;
    font-size: var(--fs-base-sm);
    color: var(--color-text-secondary);
  }

  &__help-link {
    background: transparent;
    border: 0;
    padding: 8px var(--space-2);
    margin: -6px 0;
    border-radius: var(--radius-sm);
    color: var(--color-red);
    font-weight: var(--fw-semibold);
    cursor: pointer;
    text-decoration: underline;
    text-underline-offset: 2px;

    &:hover {
      color: var(--color-red-dark);
    }

    &:focus-visible {
      outline: 2px solid transparent;
      outline-offset: 2px;
      box-shadow: var(--shadow-focus);
    }
  }
}
</style>
