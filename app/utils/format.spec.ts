import { describe, it, expect } from 'vitest'
import { roundHours, formatHours, formatHoursOrMinutes } from './format'

describe('roundHours', () => {
  it('rounds IEEE-754 noise to 1 decimal place by default', () => {
    expect(roundHours(24.599999999999998)).toBe(24.6)
    expect(roundHours(8.04)).toBe(8)
  })

  it('respects a custom decimal precision', () => {
    expect(roundHours(1.236, 2)).toBe(1.24)
  })
})

describe('formatHours', () => {
  it('trims trailing .0 on whole hours and keeps fractional tenths', () => {
    expect(formatHours(8)).toBe('8h')
    expect(formatHours(24.6)).toBe('24.6h')
    expect(formatHours(24.599999999999998)).toBe('24.6h')
  })

  it('adds thousands separators for values >= 1,000', () => {
    expect(formatHours(1000)).toBe('1,000h')
    expect(formatHours(1200)).toBe('1,200h')
    expect(formatHours(1234.5)).toBe('1,234.5h')
  })

  it('supports custom units including an empty unit string', () => {
    expect(formatHours(1200, '')).toBe('1,200')
    expect(formatHours(40, ' hrs')).toBe('40 hrs')
  })

  it('normalizes negative zero to "0"', () => {
    expect(formatHours(-0.01)).toBe('0h')
  })
})

describe('formatHoursOrMinutes', () => {
  it('formats zero and negative values as "0h"', () => {
    expect(formatHoursOrMinutes(0)).toBe('0h')
    expect(formatHoursOrMinutes(-3)).toBe('0h')
  })

  it('switches to minutes when strictly under 1 hour', () => {
    expect(formatHoursOrMinutes(0.7)).toBe('42m')
    expect(formatHoursOrMinutes(0.5)).toBe('30m')
  })

  it('delegates values >= 1 hour to formatHours including thousands grouping', () => {
    expect(formatHoursOrMinutes(1)).toBe('1h')
    expect(formatHoursOrMinutes(1200)).toBe('1,200h')
    expect(formatHoursOrMinutes(1125.5)).toBe('1,125.5h')
  })
})
