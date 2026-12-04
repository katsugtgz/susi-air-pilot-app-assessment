import type { Preview } from '@storybook/vue3'
import '../app/assets/scss/tokens.scss'
import '../app/assets/css/transitions-root.css'

const DARK_BG_VALUE = '#08121F'

function resolvePreviewTheme(globals: Record<string, unknown>): 'light' | 'dark' {
  if (globals.theme === 'dark') return 'dark'
  const bg = globals.backgrounds as { value?: string } | string | undefined
  const bgValue = typeof bg === 'string' ? bg : bg?.value
  if (
    bgValue === 'dark' ||
    (typeof bgValue === 'string' && bgValue.toUpperCase() === DARK_BG_VALUE)
  ) {
    return 'dark'
  }
  return 'light'
}

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Color theme (sets data-theme on <html>)',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'light',
  },
  decorators: [
    (story, context) => {
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-theme', resolvePreviewTheme(context.globals))
      }
      return story()
    },
  ],
  parameters: {
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
    layout: 'centered',
    viewport: {
      defaultViewport: 'mobile1',
      viewports: {
        mobile1: { name: 'Mobile 390', styles: { width: '390px', height: '844px' } },
        tablet: { name: 'Tablet 768', styles: { width: '768px', height: '1024px' } },
        desktop: { name: 'Desktop 1280', styles: { width: '1280px', height: '800px' } },
      },
    },
    backgrounds: {
      options: {
        app: { name: 'App', value: '#F1F4F8' },
        dark: { name: 'Dark', value: '#08121F' },
      },
    },
  },
}

export default preview
