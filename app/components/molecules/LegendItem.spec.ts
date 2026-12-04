import { describe, it, expect, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import LegendItem from './LegendItem.vue'
import { resolveDutyColor } from '~/utils/dutyColors'
import { useTheme } from '~/composables/useTheme'
import schedulesData from '~/assets/data/mock-schedules.json'

function contrastRatio(hexA: string, hexB: string): number {
  const lum = (hex: string) => {
    const [r, g, b] = hex
      .replace('#', '')
      .match(/.{2}/g)!
      .map((pair) => {
        const v = Number.parseInt(pair, 16) / 255
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
      })
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
  }
  const l1 = lum(hexA)
  const l2 = lum(hexB)
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}

afterEach(() => {
  useTheme().preference.value = 'light'
})

describe('LegendItem', () => {
  it('renders the code and label', () => {
    const wrapper = mount(LegendItem, { props: { color: '#10B981', code: 'DTY', label: 'On Duty' } })
    expect(wrapper.find('.legend-item__code').text()).toBe('DTY')
    expect(wrapper.find('.legend-item__label').text()).toBe('On Duty')
  })

  it('applies the color to the swatch via inline style', () => {
    const wrapper = mount(LegendItem, { props: { color: '#FBA577', code: 'TRD', label: 'Travel Day' } })
    expect(wrapper.find('.legend-item__swatch').attributes('style')).toContain('background: #FBA577')
  })

  it('marks the decorative swatch aria-hidden without an invalid aria-label on span', () => {
    const wrapper = mount(LegendItem, { props: { color: '#fff', code: 'X', label: 'Y' } })
    const swatch = wrapper.find('.legend-item__swatch')
    expect(swatch.attributes('aria-hidden')).toBe('true')
    expect(swatch.attributes('aria-label')).toBeUndefined()
  })

  it('uses distinct high-contrast dark-mode hues for FER, TRD, and TRX', () => {
    useTheme().preference.value = 'dark'

    const fer = mount(LegendItem, { props: { color: '#7C2D12', code: 'FER', label: 'Ferry' } })
    const trd = mount(LegendItem, { props: { color: '#FBA577', code: 'TRD', label: 'Travel Day' } })
    const trx = mount(LegendItem, { props: { color: '#F59E0B', code: 'TRX', label: 'Training' } })

    const ferColor = resolveDutyColor('#7C2D12', true)!
    const trdColor = resolveDutyColor('#FBA577', true)!
    const trxColor = resolveDutyColor('#F59E0B', true)!

    expect(fer.find('.legend-item__swatch').attributes('style')).toContain(ferColor)
    expect(trd.find('.legend-item__swatch').attributes('style')).toContain(trdColor)
    expect(trx.find('.legend-item__swatch').attributes('style')).toContain(trxColor)

    expect(new Set([ferColor, trdColor, trxColor]).size).toBe(3)
    expect(contrastRatio(ferColor, '#112036')).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(trdColor, '#112036')).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(trxColor, '#112036')).toBeGreaterThanOrEqual(4.5)
  })

  it('keeps all 10 dark-mode legend swatches unique while preserving canonical light colors', () => {
    const darkSwatches = schedulesData.legend.map((entry) => resolveDutyColor(entry.color, true))
    expect(new Set(darkSwatches).size).toBe(schedulesData.legend.length)

    for (const entry of schedulesData.legend) {
      expect(resolveDutyColor(entry.color, false)).toBe(entry.color)
    }
  })
})
