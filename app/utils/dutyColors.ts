/**
 * Theme-aware duty color resolution.
 *
 * `mock-schedules.json` defines hex swatches authored for light surfaces.
 * Several low-luminance colors (ULV #111827, FER #7C2D12, RLV #475569,
 * MED #7C3AED) drop below WCAG 1.4.11 3:1 contrast on dark navy cards (#112036),
 * and FER/TRX need distinct hues from TRD (#FBA577) in dark mode.
 * Mapping them here keeps every duty cell, legend dot, sheet chip, and logbook
 * indicator cleanly legible and visually distinct in dark mode without mutating
 * the canonical light-mode palette.
 */
const DARK_DUTY_COLOR_MAP: Record<string, string> = {
  '#111827': '#B5A08B', // ULV — warm taupe-slate (6.52:1 on #112036, distinct from ADM & RLV)
  '#7C2D12': '#F472B6', // FER — bright rose-magenta (6.18:1 on #112036, distinct from TRD & TRX)
  '#F59E0B': '#FACC15', // TRX — vivid gold-yellow (10.68:1 on #112036, cleanly separated from TRD peach)
  '#475569': '#6488B4', // RLV — cool aviation steel blue
  '#9CA3AF': '#CBD5E1', // ADM — crisp light silver
  '#7C3AED': '#A78BFA', // MED — luminous lavender (6.01:1 on #112036)
}

export function resolveDutyColor(color: string | undefined, isDark: boolean): string | undefined {
  if (!color) return undefined
  if (!isDark) return color
  return DARK_DUTY_COLOR_MAP[color.toUpperCase()] ?? color
}
