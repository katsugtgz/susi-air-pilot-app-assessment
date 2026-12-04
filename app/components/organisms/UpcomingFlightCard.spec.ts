import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import UpcomingFlightCard from './UpcomingFlightCard.vue'
import type { Schedule } from '~/types'

const baseSchedule: Schedule = {
  id: '1',
  duty_date: '2026-05-31',
  status: 1,
  base_name: 'MKW',
  base_color: '#10B981',
  duty_type: 'DTY',
  count_schedules: 2,
  count_logbooks: 0,
}

describe('UpcomingFlightCard', () => {
  it('renders the "Next duty" label', () => {
    const wrapper = mount(UpcomingFlightCard, {
      props: { schedule: baseSchedule, departure: { icao: 'PDG' }, arrival: { icao: 'MKW' } },
    })
    expect(wrapper.find('.upcoming-flight-card__label').text()).toBe('Next duty')
  })

  it('shows Upcoming badge when status=1', () => {
    const wrapper = mount(UpcomingFlightCard, {
      props: { schedule: baseSchedule, departure: { icao: 'PDG' }, arrival: { icao: 'MKW' } },
    })
    expect(wrapper.find('.badge--neutral').exists()).toBe(true)
    expect(wrapper.find('.badge__label').text()).toBe('Upcoming')
  })

  it('shows Verified badge when status=2', () => {
    const wrapper = mount(UpcomingFlightCard, {
      props: {
        schedule: { ...baseSchedule, status: 2 },
        departure: { icao: 'PDG' },
        arrival: { icao: 'MKW' },
      },
    })
    expect(wrapper.find('.badge--safe').exists()).toBe(true)
    expect(wrapper.find('.badge__label').text()).toBe('Verified')
  })

  it('renders the FlightRoute ICAOs', () => {
    const wrapper = mount(UpcomingFlightCard, {
      props: {
        schedule: baseSchedule,
        departure: { icao: 'PDG', city: 'Padang' },
        arrival: { icao: 'MKW', city: 'Mukomuko' },
      },
    })
    const codes = wrapper.findAll('.flight-route__icao').map((n) => n.text())
    expect(codes).toEqual(['PDG', 'MKW'])
  })

  it('renders the times row when at least one time is provided', () => {
    const wrapper = mount(UpcomingFlightCard, {
      props: {
        schedule: baseSchedule,
        departure: { icao: 'PDG' },
        arrival: { icao: 'MKW' },
        departureTime: '08:15',
        arrivalTime: '09:40',
      },
    })
    expect(wrapper.find('.upcoming-flight-card__times').exists()).toBe(true)
    expect(wrapper.find('.upcoming-flight-card__time-value').text()).toBe('08:15')
  })

  it('hides the times row when no times are provided', () => {
    const wrapper = mount(UpcomingFlightCard, {
      props: { schedule: baseSchedule, departure: { icao: 'PDG' }, arrival: { icao: 'MKW' } },
    })
    expect(wrapper.find('.upcoming-flight-card__times').exists()).toBe(false)
  })

  it('emits select when actionable card is clicked', async () => {
    const wrapper = mount(UpcomingFlightCard, {
      props: {
        schedule: baseSchedule,
        departure: { icao: 'MKW' },
        arrival: { icao: 'INX' },
        actionable: true,
      },
    })

    await wrapper.find('button.upcoming-flight-card__action').trigger('click')

    expect(wrapper.emitted('select')).toEqual([[baseSchedule]])
  })

  it('uses article semantics when the card is not actionable', () => {
    const wrapper = mount(UpcomingFlightCard, { props: { schedule: baseSchedule } })

    expect(wrapper.find('article.upcoming-flight-card').exists()).toBe(true)
    expect(wrapper.find('button.upcoming-flight-card').exists()).toBe(false)
  })

  it('falls back to schedule.base_name when departure/arrival not provided', () => {
    const wrapper = mount(UpcomingFlightCard, { props: { schedule: baseSchedule } })
    const codes = wrapper.findAll('.flight-route__icao').map((n) => n.text())
    expect(codes).toEqual(['MKW', 'MKW'])
  })

  it('formats and renders the duty date label from schedule.duty_date', () => {
    const wrapper = mount(UpcomingFlightCard, { props: { schedule: baseSchedule } })
    expect(wrapper.find('.upcoming-flight-card__date').text()).toBe('31 May 2026')
  })

  it('prefers route-matched dutyDate over schedule.duty_date when provided', () => {
    const wrapper = mount(UpcomingFlightCard, {
      props: {
        schedule: { ...baseSchedule, duty_date: '2026-05-16', base_name: 'MKW' },
        dutyDate: '2026-05-21',
        departure: { icao: 'CJN' },
        arrival: { icao: 'INX' },
      },
    })
    expect(wrapper.find('.upcoming-flight-card__date').text()).toBe('21 May 2026')
  })

  it('renders aircraft and base metadata when both are provided', () => {
    const wrapper = mount(UpcomingFlightCard, {
      props: {
        schedule: baseSchedule,
        aircraft: 'PK-BVS · C208B Grand Caravan',
      },
    })
    const meta = wrapper.find('.upcoming-flight-card__meta')
    expect(meta.exists()).toBe(true)
    const items = meta.findAll('.upcoming-flight-card__meta-item')
    expect(items).toHaveLength(2)
    expect(items[0]?.text()).toContain('Aircraft')
    expect(items[0]?.text()).toContain('PK-BVS · C208B Grand Caravan')
    expect(items[1]?.text()).toContain('Base')
    expect(items[1]?.text()).toContain('MKW')
  })

  it('shows base metadata even when aircraft is omitted and hides strip when neither is set', () => {
    const baseOnly = mount(UpcomingFlightCard, { props: { schedule: baseSchedule } })
    const items = baseOnly.findAll('.upcoming-flight-card__meta-item')
    expect(items).toHaveLength(1)
    expect(items[0]?.text()).toContain('Base')
    expect(items[0]?.text()).toContain('MKW')
    expect(baseOnly.text()).not.toContain('Aircraft')

    const neither = mount(UpcomingFlightCard, {
      props: { schedule: { ...baseSchedule, base_name: '' } },
    })
    expect(neither.find('.upcoming-flight-card__meta').exists()).toBe(false)
  })

  it('renders legs pill from schedule count, honors legCount override, and hides on zero count', () => {
    const fromSchedule = mount(UpcomingFlightCard, {
      props: {
        schedule: baseSchedule,
        departureTime: '06:45',
        arrivalTime: '07:42',
      },
    })
    expect(fromSchedule.find('.upcoming-flight-card__legs-pill').text()).toBe('2 legs')

    const singular = mount(UpcomingFlightCard, {
      props: {
        schedule: baseSchedule,
        departureTime: '06:45',
        arrivalTime: '07:42',
        legCount: 1,
      },
    })
    expect(singular.find('.upcoming-flight-card__legs-pill').text()).toBe('1 leg')

    const overridden = mount(UpcomingFlightCard, {
      props: {
        schedule: baseSchedule,
        departureTime: '06:45',
        arrivalTime: '07:42',
        legCount: 4,
      },
    })
    expect(overridden.find('.upcoming-flight-card__legs-pill').text()).toBe('4 legs')

    const zeroOverride = mount(UpcomingFlightCard, {
      props: {
        schedule: baseSchedule,
        departureTime: '06:45',
        arrivalTime: '07:42',
        legCount: 0,
      },
    })
    expect(zeroOverride.find('.upcoming-flight-card__legs').exists()).toBe(false)

    const zeroSchedule = mount(UpcomingFlightCard, {
      props: {
        schedule: { ...baseSchedule, count_schedules: 0 },
        departureTime: '06:45',
        arrivalTime: '07:42',
      },
    })
    expect(zeroSchedule.find('.upcoming-flight-card__legs').exists()).toBe(false)
  })
})
