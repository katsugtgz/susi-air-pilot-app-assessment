<script setup lang="ts">
/**
 * BaseInput
 * Label + text/password/email input with error state and password reveal toggle.
 * v-model compatibility via modelValue/modelModifiers (Vue 3 default).
 */
interface Props {
  modelValue?: string
  type?: 'text' | 'email' | 'password' | 'tel' | 'number'
  placeholder?: string
  label?: string
  error?: string
  hint?: string
  disabled?: boolean
  autocomplete?: string
  name?: string
  id?: string
  required?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  disabled: false,
  required: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'blur' | 'focus', payload: FocusEvent): void
}>()

const showPassword = ref(false)
const inputType = computed(() => {
  if (props.type !== 'password') return props.type
  return showPassword.value ? 'text' : 'password'
})

// SSR-safe stable id (server and client agree, so no hydration mismatch and
// the label→input association survives). Explicit `id`/`name` still win.
const generatedId = useId()
const inputId = computed(() => props.id ?? props.name ?? generatedId)
const describedBy = computed(() => {
  if (props.error) return `${inputId.value}-error`
  if (props.hint) return `${inputId.value}-hint`
  return undefined
})

function onInput(event: Event) {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <div class="base-input" :class="{ 'base-input--error': !!error, 'base-input--disabled': disabled }">
    <label v-if="label" :for="inputId" class="base-input__label">{{ label }}</label>
    <div class="base-input__field">
      <input
        :id="inputId"
        :name="name"
        :type="inputType"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :required="required"
        :autocomplete="autocomplete"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="describedBy"
        class="base-input__control"
        @input="onInput"
        @blur="(p) => emit('blur', p)"
        @focus="(p) => emit('focus', p)"
      />
      <button
        v-if="type === 'password'"
        type="button"
        class="base-input__reveal"
        :aria-label="showPassword ? 'Hide password' : 'Show password'"
        :tabindex="disabled ? -1 : 0"
        @click="showPassword = !showPassword"
      >
        {{ showPassword ? 'Hide' : 'Show' }}
      </button>
    </div>
    <p v-if="error" :id="`${inputId}-error`" class="base-input__error" role="alert">{{ error }}</p>
    <p v-else-if="hint" :id="`${inputId}-hint`" class="base-input__hint">{{ hint }}</p>
  </div>
</template>

<style scoped lang="scss">
.base-input {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);

  &__label {
    font-size: var(--fs-base-sm);
    font-weight: var(--fw-semibold);
    color: var(--color-text-primary);
  }

  &__field {
    position: relative;
    display: flex;
    align-items: center;
    background: var(--color-surface);
    border: 1px solid var(--color-control-border);
    border-radius: var(--radius-md);
    transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
  }

  &:not(.base-input--disabled):not(.base-input--error):not(:focus-within) &__field:hover {
    border-color: var(--color-text-secondary);
  }

  &__control {
    flex: 1;
    height: 44px;
    padding: 0 var(--space-4);
    background: transparent;
    border: 0;
    outline: 2px solid transparent;
    color: var(--color-text-primary);
    font-family: var(--font-sans);
    font-size: var(--fs-base);

    &::placeholder {
      color: var(--color-text-muted);
    }

    &:disabled {
      cursor: not-allowed;
      opacity: 0.6;
    }
  }

  &__reveal {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    min-height: 44px;
    background: transparent;
    border: 0;
    padding: 0 var(--space-3);
    border-radius: var(--radius-sm);
    color: var(--color-text-secondary);
    font-size: var(--fs-base-sm);
    font-weight: var(--fw-semibold);
    cursor: pointer;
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

  &:focus-within &__field {
    border-color: var(--color-red);
    box-shadow: var(--shadow-focus);
  }

  &--error &__field {
    border-color: var(--color-danger);
    box-shadow: var(--shadow-focus);
  }

  &--error &__label {
    color: var(--color-danger);
  }

  &__error {
    margin: 0;
    font-size: var(--fs-sm);
    color: var(--color-danger);
  }

  &__hint {
    margin: 0;
    font-size: var(--fs-sm);
    color: var(--color-text-secondary);
  }

  &--disabled {
    opacity: 0.7;
  }
}
</style>
