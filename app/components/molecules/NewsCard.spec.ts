import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import NewsCard from './NewsCard.vue'
import { formatDateGB } from '~/utils/dates'

describe('NewsCard', () => {
  it('renders the title', () => {
    const wrapper = mount(NewsCard, { props: { title: 'Hello world' } })
    expect(wrapper.find('.news-card__title').text()).toBe('Hello world')
  })

  it('renders the category chip when provided', () => {
    const wrapper = mount(NewsCard, { props: { title: 't', category: 'Ops' } })
    expect(wrapper.find('.news-card__category').text()).toBe('Ops')
  })

  it('omits the chip when no category', () => {
    const wrapper = mount(NewsCard, { props: { title: 't' } })
    expect(wrapper.find('.news-card__category').exists()).toBe(false)
  })

  it('renders the excerpt', () => {
    const wrapper = mount(NewsCard, { props: { title: 't', excerpt: 'Body text' } })
    expect(wrapper.find('.news-card__excerpt').text()).toBe('Body text')
  })

  it('renders the media block when imageUrl is set', () => {
    const wrapper = mount(NewsCard, { props: { title: 't', imageUrl: 'a.jpg' } })
    expect(wrapper.find('.news-card__media').exists()).toBe(true)
    expect(wrapper.find('img').attributes('src')).toBe('a.jpg')
  })

  it('renders as static article content', () => {
    const wrapper = mount(NewsCard, { props: { title: 't' } })
    expect(wrapper.element.tagName).toBe('ARTICLE')
    expect(wrapper.attributes('tabindex')).toBeUndefined()
  })

  it('renders meta line when date or readTime given', () => {
    const wrapper = mount(NewsCard, {
      props: { title: 't', date: 'May 1', readTime: '2 min' },
    })
    expect(wrapper.find('.news-card__meta').text()).toContain('May 1')
    expect(wrapper.find('.news-card__meta').text()).toContain('2 min')
  })

  it('normalizes "Month D, YYYY" dates via shared formatDateGB', () => {
    const wrapper = mount(NewsCard, {
      props: { title: 't', date: 'May 28, 2026' },
    })
    expect(wrapper.find('.news-card__meta').text()).toBe('28 May 2026')
  })

  it('formats September dates consistently with shared formatDateGB', () => {
    const expected = formatDateGB('2026-09-05')
    for (const input of ['September 5, 2026', 'Sept 5, 2026', 'Sep 5, 2026']) {
      const wrapper = mount(NewsCard, {
        props: { title: 't', date: input },
      })
      expect(wrapper.find('.news-card__meta').text()).toBe(expected)
    }
  })

  it('formats ISO YYYY-MM-DD dates via shared formatDateGB', () => {
    const wrapper = mount(NewsCard, {
      props: { title: 't', date: '2026-05-28' },
    })
    expect(wrapper.find('.news-card__meta').text()).toBe('28 May 2026')
  })

  it('passes unparseable dates and unknown month names through unchanged', () => {
    for (const input of ['Foo 12, 2026', 'February 31, 2026', 'TBD']) {
      const wrapper = mount(NewsCard, {
        props: { title: 't', date: input },
      })
      expect(wrapper.find('.news-card__meta').text()).toBe(input)
    }
  })
})
