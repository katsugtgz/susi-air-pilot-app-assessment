<script setup lang="ts">
/**
 * FlightRoute
 * Departure → Arrival block: ICAO + city name on each side, plane icon between.
 */

interface Airport {
  icao: string
  city?: string
}
interface Props {
  departure: Airport
  arrival: Airport
  flightNumber?: string
}
defineProps<Props>()
</script>

<template>
  <div class="flight-route">
    <span v-if="flightNumber" class="flight-route__flightno">{{ flightNumber }}</span>
    <div class="flight-route__row">
      <div class="flight-route__airport flight-route__airport--dep">
        <span class="flight-route__icao">{{ departure.icao }}</span>
        <span v-if="departure.city" class="flight-route__city">{{ departure.city }}</span>
      </div>
      <span class="flight-route__connector" aria-hidden="true">
        <span class="flight-route__line" />
        <Icon name="plane" :size="16" class="flight-route__plane" />
        <span class="flight-route__line" />
      </span>
      <div class="flight-route__airport flight-route__airport--arr">
        <span class="flight-route__icao">{{ arrival.icao }}</span>
        <span v-if="arrival.city" class="flight-route__city">{{ arrival.city }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.flight-route {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);

  &__flightno {
    display: inline-flex;
    align-self: flex-start;
    padding: 2px 8px;
    border-radius: var(--radius-full);
    background: var(--route-badge-bg, var(--color-surface-alt));
    font-size: var(--fs-xs);
    font-weight: var(--fw-bold);
    color: var(--route-muted, var(--color-text-secondary));
    letter-spacing: 0.06em;
    text-transform: uppercase;
    font-variant-numeric: tabular-nums;
  }

  &__row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
  }

  &__airport {
    display: flex;
    flex-direction: column;
    line-height: 1.05;

    &--arr {
      text-align: right;
      align-items: flex-end;
    }
  }

  &__icao {
    font-size: var(--fs-2xl);
    font-weight: var(--fw-extrabold);
    color: var(--route-fg, var(--color-text-primary));
    letter-spacing: 0.03em;
    font-variant-numeric: tabular-nums;
  }

  &__city {
    font-size: var(--fs-sm);
    color: var(--route-muted, var(--color-text-secondary));
    margin-top: 3px;
  }

  &__connector {
    flex: 1;
    display: flex;
    align-items: center;
    gap: var(--space-2);
    color: var(--route-muted, var(--color-text-muted));

    &::before,
    &::after {
      content: '';
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--route-dot, var(--color-border));
      flex-shrink: 0;
    }
  }

  &__line {
    flex: 1;
    height: 1px;
    border-top: 1.5px dashed var(--route-line, var(--color-border));
    background: transparent;
  }

  &__plane {
    color: var(--route-plane, var(--color-red));
    transform: rotate(45deg);
  }
}
</style>
