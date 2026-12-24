import '@testing-library/jest-dom/vitest'

import { cleanup, configure } from '@testing-library/react'
import { afterEach } from 'vitest'

import { setAccessToken } from '../services/apiClient'

// The first Ant Design render in a file can take over the default second.
configure({ asyncUtilTimeout: 5000 })

// jsdom does not implement these browser APIs, which Ant Design and the router use.
window.matchMedia ??= (query) => ({
  matches: false,
  media: query,
  addListener() {},
  removeListener() {},
  addEventListener() {},
  removeEventListener() {},
})
window.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
window.scrollTo = () => {}
/*
 * jsdom needs about 50 ms to compute one Ant Design button's style, and a role query asks
 * for hundreds. Inline styles are enough here: these tests check behaviour, not styling.
 * Elements hidden by a stylesheet, such as the desktop sidebar, therefore count as visible.
 */
window.getComputedStyle = (element) => element.style

afterEach(() => {
  cleanup()
  setAccessToken(null)
})
