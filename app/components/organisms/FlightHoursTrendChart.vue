<script setup lang="ts">
/**
 * FlightHoursTrendChart
 * Renders the rolling-sum line chart with a red dashed limit line.
 *
 * Tree-shaking: only register the chart.js bits we actually use. Importing
 * the full `chart.js/auto` would bundle ~150KB of unused controllers.
 */
import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  PointElement,
  LineElement,
  LinearScale,
  CategoryScale,
  Filler,
  type ChartData,
  type ChartOptions,
  type Plugin,
} from 'chart.js'

ChartJS.register(Title, Tooltip, PointElement, LineElement, LinearScale, CategoryScale, Filler)

interface SeriesPoint {
  date: string
  value: number
}

interface Props {
  series: SeriesPoint[]
  limit: number
  max: number
  unit?: string
  height?: number
}
const props = withDefaults(defineProps<Props>(), { unit: 'h', height: 180 })

const { theme } = useTheme()
const isDark = computed(() => theme.value === 'dark')

const labels = computed(() => props.series.map((p) => shortDate(p.date)))
const dataValues = computed(() => props.series.map((p) => p.value))
const todayIndex = computed(() =>
  props.series.length >= 3 ? Math.floor((props.series.length - 1) / 2) : -1,
)

const chartAriaLabel = computed(() => {
  if (props.series.length === 0) return 'Flight hours trend chart with no data'
  const idx = todayIndex.value >= 0 ? todayIndex.value : props.series.length - 1
  const current = props.series[idx]
  const currentStr = current ? `${current.value.toFixed(1)}${props.unit}` : '0'
  return `Rolling flight hours trend chart: ${currentStr} on ${shortDate(current?.date ?? '')} against ${props.limit}${props.unit} limit`
})

const todayMarkerPlugin: Plugin<'line'> = {
  id: 'todayMarker',
  afterDatasetsDraw(chart) {
    const idx = todayIndex.value
    if (idx < 0 || !chart.scales.x || !chart.chartArea) return
    const xPos = chart.scales.x.getPixelForValue(idx)
    if (!Number.isFinite(xPos)) return
    const { top, bottom } = chart.chartArea
    const ctx = chart.ctx
    ctx.save()
    ctx.strokeStyle = isDark.value ? 'rgba(148, 163, 184, 0.36)' : 'rgba(14, 33, 56, 0.22)'
    ctx.lineWidth = 1
    ctx.setLineDash([3, 3])
    ctx.beginPath()
    ctx.moveTo(xPos, top + 2)
    ctx.lineTo(xPos, bottom)
    ctx.stroke()
    ctx.setLineDash([])

    // Crisp snapshot-date pill floating cleanly above the top gridline / limit line
    const text = labels.value[idx] ?? 'Snapshot'
    ctx.font = '600 10px "Plus Jakarta Sans", system-ui, sans-serif'
    const tw = ctx.measureText(text).width
    const padX = 6
    const pillW = tw + padX * 2
    const pillH = 16
    const pillX = xPos - pillW / 2
    const pillY = Math.max(0, top - pillH - 2)
    ctx.fillStyle = isDark.value ? 'rgba(23, 42, 69, 0.96)' : 'rgba(14, 33, 56, 0.08)'
    ctx.strokeStyle = isDark.value ? 'rgba(148, 163, 184, 0.3)' : 'rgba(14, 33, 56, 0.16)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.roundRect(pillX, pillY, pillW, pillH, 8)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = isDark.value ? '#E2E8F0' : '#1E293B'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, xPos, pillY + pillH / 2 + 0.5)
    ctx.restore()
  },
}

// Respect prefers-reduced-motion: a 0-duration animation (none) when the user
// has asked for less motion. Guarded for SSR — window/matchMedia are absent on
// the server (chart.js is client-rendered anyway, but this computed may run
// during SSR setup), so we default to motion-enabled there.
const prefersReducedMotion = computed(() => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
})

const chartData = computed<ChartData<'line'>>(() => {
  const accent = isDark.value ? '#38D9F5' : '#173459'
  const projectedAccent = isDark.value ? 'rgba(56, 217, 245, 0.62)' : 'rgba(23, 52, 89, 0.62)'
  const fill = isDark.value ? 'rgba(56, 217, 245, 0.13)' : 'rgba(23, 52, 89, 0.09)'
  const limitColor = isDark.value ? '#FF6B81' : '#CC1A3A'
  const center = todayIndex.value
  return {
    labels: labels.value,
    datasets: [
      {
        label: `Flight hours (${props.unit})`,
        data: dataValues.value,
        borderColor: accent,
        backgroundColor: fill,
        borderWidth: 2.25,
        tension: 0.35,
        fill: true,
        pointRadius: (ctx) => (center >= 0 && ctx.dataIndex === center ? 4 : 0),
        pointBackgroundColor: accent,
        pointBorderColor: isDark.value ? '#112036' : '#FFFFFF',
        pointBorderWidth: 2,
        pointHoverRadius: 5,
        pointHoverBackgroundColor: accent,
        pointHoverBorderColor: isDark.value ? '#112036' : '#FFFFFF',
        pointHoverBorderWidth: 2,
        segment: {
          borderDash: (ctx) => (center >= 0 && ctx.p1DataIndex > center ? [4, 4] : undefined),
          borderColor: (ctx) => (center >= 0 && ctx.p1DataIndex > center ? projectedAccent : accent),
        },
      },
      {
        // Red dashed horizontal limit line. We draw it as a second dataset
        // with identical y values, which chart.js renders as a flat line.
        label: `Limit (${props.limit}${props.unit})`,
        data: props.series.map(() => props.limit),
        borderColor: limitColor,
        backgroundColor: 'transparent',
        borderWidth: 1.5,
        borderDash: [6, 4],
        pointRadius: 0,
        pointHoverRadius: 0,
        fill: false,
        tension: 0,
      },
    ],
  }
})

const chartOptions = computed<ChartOptions<'line'>>(() => {
  const tickColor = isDark.value ? '#94A3B8' : '#5C6B7E'
  const gridColor = isDark.value ? 'rgba(148, 163, 184, 0.12)' : 'rgba(12, 29, 51, 0.06)'
  return {
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: { top: 20 },
    },
    animation: {
      duration: prefersReducedMotion.value ? 0 : 400,
      easing: 'easeOutQuart',
    },
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: isDark.value ? '#172A45' : '#0C1D33',
        titleColor: '#F8FAFC',
        bodyColor: '#E2E8F0',
        borderColor: isDark.value ? '#2A4365' : 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        padding: 10,
        cornerRadius: 10,
        displayColors: true,
        callbacks: {
          label: (ctx) => {
            const value = typeof ctx.parsed.y === 'number' ? ctx.parsed.y : 0
            return `${ctx.dataset.label}: ${value.toFixed(1)}${props.unit}`
          },
        },
      },
    },
    scales: {
      x: {
        border: { display: false },
        grid: { display: false },
        ticks: {
          color: tickColor,
          font: { size: 11, family: 'Plus Jakarta Sans', weight: 500 },
          maxRotation: 0,
          autoSkip: true,
          maxTicksLimit: 5,
        },
      },
      y: {
        border: { display: false },
        beginAtZero: true,
        max: props.max,
        grid: { color: gridColor },
        afterBuildTicks: (axis) => {
          const ticks = axis.ticks
          if (ticks.length >= 3) {
            const last = ticks[ticks.length - 1]
            const prev = ticks[ticks.length - 2]
            const prevPrev = ticks[ticks.length - 3]
            if (last && prev && prevPrev) {
              const nominalStep = prev.value - prevPrev.value
              if (nominalStep > 0 && last.value - prev.value < nominalStep * 0.65) {
                axis.ticks = ticks.slice(0, -1)
              }
            }
          }
        },
        ticks: {
          color: tickColor,
          font: { size: 11, family: 'Plus Jakarta Sans', weight: 500 },
          maxTicksLimit: 5,
        },
      },
    },
  }
})

function shortDate(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
}

// Exposed for test consumers — reading the chart canvas pixels is brittle.
defineExpose({ chartData, chartOptions })

const chartReady = ref(false)
onMounted(() => {
  nextTick(() => {
    chartReady.value = true
  })
})
</script>

<template>
  <div
    class="flight-hours-trend-chart"
    role="img"
    :aria-label="chartAriaLabel"
    :style="{ height: `${height}px` }"
  >
    <Line :data="chartData" :options="chartOptions" :plugins="[todayMarkerPlugin]" />
    <Transition name="chart-skeleton-fade">
      <div v-if="!chartReady" class="flight-hours-trend-chart__loading">
        <Skeleton variant="rect" :height="height" />
      </div>
    </Transition>
  </div>
</template>

<style scoped lang="scss">
.flight-hours-trend-chart {
  width: 100%;
  position: relative;
}

.flight-hours-trend-chart__loading {
  position: absolute;
  inset: 0;
  z-index: 1;
}

.chart-skeleton-fade-leave-active {
  transition: opacity var(--reveal-dur) var(--reveal-ease);
}

.chart-skeleton-fade-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .chart-skeleton-fade-leave-active {
    transition: none;
  }
}
</style>
