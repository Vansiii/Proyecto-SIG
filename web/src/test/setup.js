import { configure } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'

// La primera carga de un chunk lazy (Radix, motion) es lenta en CI frío
configure({ asyncUtilTimeout: 10000 })

// jsdom no trae ResizeObserver (lo usa Radix)
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.matchMedia ??= (q) => ({
  matches: false,
  media: q,
  addEventListener() {},
  removeEventListener() {},
})

// jsdom no trae IntersectionObserver (motion: whileInView / useInView): todo cuenta como visible
globalThis.IntersectionObserver ??= class {
  constructor(cb) {
    this.cb = cb
  }
  observe(el) {
    this.cb([{ isIntersecting: true, intersectionRatio: 1, target: el }], this)
  }
  unobserve() {}
  disconnect() {}
}

// jsdom no implementa scrollIntoView (cmdk lo usa al seleccionar)
Element.prototype.scrollIntoView ??= () => {}
