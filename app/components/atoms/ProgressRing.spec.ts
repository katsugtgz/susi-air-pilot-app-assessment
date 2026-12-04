import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ProgressRing from './ProgressRing.vue'

describe('ProgressRing', () => {
  it('renders two circles (track + value)', () => {
    const wrapper = mount(ProgressRing, { props: { value: 4, max: 8 } })
    expect(wrapper.findAll('circle')).toHaveLength(2)
  })

  it('clamps negative and overflowing values into 0..max for arc and aria-valuenow', () => {
    const over = mount(ProgressRing, { props: { value: 12, max: 8 } })
    const under = mount(ProgressRing, { props: { value: -3, max: 8 } })
    // dashoffset for clamped=8 (max) → ratio=1 → offset = circumference * 0
    expect(over.find('.progress-ring__value').attributes('stroke-dashoffset')).toBe('0')
    expect(over.attributes('aria-valuenow')).toBe('8')
    // clamped=0 → ratio=0 → offset = circumference (full gap)
    const neg = under.find('.progress-ring__value').attributes('stroke-dashoffset')
    expect(Number(neg)).toBeGreaterThan(0)
    expect(under.attributes('aria-valuenow')).toBe('0')
  })

  it('applies safe state when value < 80%', () => {
    const wrapper = mount(ProgressRing, { props: { value: 4, max: 8 } })
    // 4/8 = 0.5 → safe
    expect(wrapper.classes()).toContain('progress-ring--safe')
  })

  it('applies warning state at >= 80%', () => {
    const wrapper = mount(ProgressRing, { props: { value: 7, max: 8 } })
    expect(wrapper.classes()).toContain('progress-ring--warning')
  })

  it('applies danger state at >= 100%', () => {
    const wrapper = mount(ProgressRing, { props: { value: 8, max: 8 } })
    expect(wrapper.classes()).toContain('progress-ring--danger')
  })

  it('shows the value and unit in the center', () => {
    const wrapper = mount(ProgressRing, { props: { value: 4, max: 8, unit: 'h', label: 'Daily' } })
    expect(wrapper.find('.progress-ring__value-text').text()).toContain('4')
    expect(wrapper.find('.progress-ring__unit').text()).toBe('h')
    expect(wrapper.find('.progress-ring__label').text()).toBe('Daily')
  })

  it('honours custom thresholds', () => {
    const wrapper = mount(ProgressRing, {
      props: { value: 50, max: 100, warningThreshold: 0.5, dangerThreshold: 0.9 },
    })
    expect(wrapper.classes()).toContain('progress-ring--warning')
  })

  it('exposes concise non-duplicated progressbar ARIA semantics', () => {
    const named = mount(ProgressRing, { props: { value: 99.3, max: 100, unit: 'h', label: 'Monthly' } })
    expect(named.attributes('role')).toBe('progressbar')
    expect(named.attributes('aria-valuenow')).toBe('99.3')
    expect(named.attributes('aria-valuemax')).toBe('100')
    expect(named.attributes('aria-label')).toBe('Monthly')
    expect(named.attributes('aria-valuetext')).toBe('99.3h of 100h')

    const unnamed = mount(ProgressRing, { props: { value: 4, max: 8, unit: 'h' } })
    expect(unnamed.attributes('aria-label')).toBe('Progress')
    expect(unnamed.attributes('aria-valuetext')).toBe('4h of 8h')
  })

  it('distinguishes 97% from 99.3% while preserving a visible gap below 100%', () => {
    const at97 = mount(ProgressRing, { props: { value: 97, max: 100 } })
    const at993 = mount(ProgressRing, { props: { value: 99.3, max: 100 } })
    const at100 = mount(ProgressRing, { props: { value: 100, max: 100 } })

    const offset97 = Number(at97.find('.progress-ring__value').attributes('stroke-dashoffset'))
    const offset993 = Number(at993.find('.progress-ring__value').attributes('stroke-dashoffset'))
    const offset100 = Number(at100.find('.progress-ring__value').attributes('stroke-dashoffset'))

    // 99.3% renders a noticeably longer arc (smaller dashoffset) than 97%,
    // yet stays strictly above the 7px round-cap stroke clearance until 100%.
    expect(offset993).toBeLessThan(offset97)
    expect(offset993).toBeGreaterThan(7)
    expect(offset100).toBe(0)
  })
})
