import type { Directive } from 'vue'

const DURATION_MS = 600
const EASING = 'cubic-bezier(.2,.7,.2,1)'
const observers = new WeakMap<HTMLElement, IntersectionObserver>()

export const vReveal: Directive<HTMLElement, number | undefined> = {
  mounted(el, { value: delay = 0 }) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.style.opacity = '0'
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()
        el.style.opacity = ''
        el.animate(
          [
            { opacity: 0, transform: 'translateY(28px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: DURATION_MS, delay, easing: EASING, fill: 'backwards' },
        )
      },
      { threshold: 0.08 },
    )
    observer.observe(el)
    observers.set(el, observer)
  },
  unmounted: (el) => observers.get(el)?.disconnect(),
}
