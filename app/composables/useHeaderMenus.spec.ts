import { describe, it, expect, afterEach, vi } from 'vitest'
import { defineComponent, ref } from 'vue'
import { mount, type VueWrapper } from '@vue/test-utils'
import {
  NOTIFICATION_ICON_BY_VARIANT,
  formatNotificationAriaLabel,
  useHeaderMenus,
  type HeaderMenuKey,
} from './useHeaderMenus'

const wrappers: Array<VueWrapper<unknown>> = []
afterEach(() => {
  while (wrappers.length) {
    wrappers.pop()?.unmount()
  }
  vi.restoreAllMocks()
})

describe('formatNotificationAriaLabel', () => {
  it('includes title, body, time, and unread cue for unread notifications', () => {
    expect(
      formatNotificationAriaLabel({
        id: 'n1',
        title: 'Indonesian License expired',
        body: 'Expired 29 May 2026.',
        time: 'Document compliance',
        read: false,
      }),
    ).toBe('Indonesian License expired. Expired 29 May 2026. Document compliance (unread)')
  })

  it('omits unread cue when read and skips missing body/time fields', () => {
    expect(
      formatNotificationAriaLabel({
        id: 'n2',
        title: 'Flight log verified',
        read: true,
      }),
    ).toBe('Flight log verified')
  })
})

describe('NOTIFICATION_ICON_BY_VARIANT', () => {
  it('maps every notification variant to an icon name', () => {
    expect(NOTIFICATION_ICON_BY_VARIANT).toEqual({
      info: 'info',
      success: 'check-circle',
      warning: 'alert-triangle',
      danger: 'alert-octagon',
    })
  })
})

describe('useHeaderMenus', () => {
  it('toggles single active menu, closes on outside click, and restores focus on Escape', async () => {
    const onOpen = vi.fn<(which: HeaderMenuKey) => void>()

    const Host = defineComponent({
      setup() {
        const menus = useHeaderMenus({ onOpen })
        return { ...menus }
      },
      template: `
        <div ref="containerRef" class="host">
          <button ref="bellRef" class="bell" @click="toggleMenu('notifications')">Bell</button>
          <button ref="avatarRef" class="avatar" @click="toggleMenu('profile')">Avatar</button>
          <div v-if="activeMenu" class="panel">{{ activeMenu }}</div>
        </div>
      `,
    })

    const wrapper = mount(Host, { attachTo: document.body }) as VueWrapper<unknown>
    wrappers.push(wrapper)

    await wrapper.find('.bell').trigger('click')
    expect(wrapper.find('.panel').text()).toBe('notifications')
    expect(onOpen).toHaveBeenCalledWith('notifications')

    await wrapper.find('.avatar').trigger('click')
    expect(wrapper.find('.panel').text()).toBe('profile')
    expect(onOpen).toHaveBeenCalledWith('profile')

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.panel').exists()).toBe(false)
    expect(document.activeElement).toBe(wrapper.find('.avatar').element)

    await wrapper.find('.bell').trigger('click')
    expect(wrapper.find('.panel').exists()).toBe(true)

    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.panel').exists()).toBe(false)
  })

  it('closes open menu when closeOnMediaQuery matches and cleans up listener on unmount', async () => {
    const listeners = new Set<(event: MediaQueryListEvent) => void>()
    const removeSpy = vi.fn((_event: string, fn: (event: MediaQueryListEvent) => void) => {
      listeners.delete(fn)
    })

    vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: (_event: string, fn: (event: MediaQueryListEvent) => void) => {
        listeners.add(fn)
      },
      removeEventListener: removeSpy,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }) as unknown as MediaQueryList)

    const queryRef = ref<string | null>('(min-width: 768px)')

    const Host = defineComponent({
      setup() {
        const menus = useHeaderMenus({ closeOnMediaQuery: queryRef })
        return { ...menus }
      },
      template: `
        <div ref="containerRef">
          <button ref="bellRef" class="bell" @click="toggleMenu('notifications')">Bell</button>
          <div v-if="activeMenu" class="panel">{{ activeMenu }}</div>
        </div>
      `,
    })

    const wrapper = mount(Host) as VueWrapper<unknown>
    wrappers.push(wrapper)

    await wrapper.find('.bell').trigger('click')
    expect(wrapper.find('.panel').exists()).toBe(true)

    for (const listener of listeners) {
      listener({ matches: true, media: '(min-width: 768px)' } as MediaQueryListEvent)
    }
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.panel').exists()).toBe(false)

    wrapper.unmount()
    expect(removeSpy).toHaveBeenCalled()
  })
})
