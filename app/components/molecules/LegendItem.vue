<script setup lang="ts">
/**
 * LegendItem
 * Color swatch + label for the schedule legend.
 */
import { resolveDutyColor } from '~/utils/dutyColors'

interface Props {
  color: string
  code: string
  label: string
}
const props = defineProps<Props>()

const { theme } = useTheme()
const swatchColor = computed(() => resolveDutyColor(props.color, theme.value === 'dark') ?? props.color)
</script>

<template>
  <li class="legend-item">
    <span class="legend-item__swatch" :style="{ background: swatchColor }" :aria-label="`Duty color for ${code}`" />
    <span class="legend-item__code">{{ code }}</span>
    <span class="legend-item__label">{{ label }}</span>
  </li>
</template>

<style scoped lang="scss">
.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: var(--fs-sm);
  color: var(--color-text-secondary);
  min-width: 0;

  &__swatch {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    flex-shrink: 0;
    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.25),
      0 0 0 1px var(--color-border);
  }

  &__code {
    font-weight: var(--fw-bold);
    color: var(--color-text-primary);
    letter-spacing: 0.02em;
    flex-shrink: 0;
  }

  &__label {
    color: var(--color-text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}
</style>
