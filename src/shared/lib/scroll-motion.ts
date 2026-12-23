import { onBeforeUnmount, onMounted, type Directive, type Ref } from 'vue'

type Update = () => void
const updates = new Set<Update>()
let frame = 0

const run = () => {
  frame = 0
  updates.forEach((update) => update())
}
const schedule = () => {
  frame ||= requestAnimationFrame(run)
}
const prefersStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches

const track = (update: Update) => {
  if (!updates.size) {
    addEventListener('scroll', schedule, { passive: true })
    addEventListener('resize', schedule)
  }
  updates.add(update)
  update()
  return () => {
    updates.delete(update)
    if (!updates.size) {
      removeEventListener('scroll', schedule)
      removeEventListener('resize', schedule)
    }
  }
}

const stops = new WeakMap<HTMLElement, () => void>()

export const vParallax: Directive<HTMLElement, number, 'top'> = {
  mounted(el, { value: speed, modifiers }) {
    const parent = el.parentElement
    if (!parent || prefersStill()) return
    stops.set(
      el,
      track(() => {
        const box = parent.getBoundingClientRect()
        if (box.bottom < 0 || box.top > innerHeight) return
        const distance = modifiers.top ? scrollY : innerHeight / 2 - (box.top + box.height / 2)
        const spare = (el.offsetHeight - parent.offsetHeight) / 2
        const move = distance * speed
        el.style.translate = `0 ${(!modifiers.top && spare > 0 ? Math.max(-spare, Math.min(spare, move)) : move).toFixed(1)}px`
      }),
    )
  },
  unmounted: (el) => stops.get(el)?.(),
}

export const useScrollProgress = (section: Readonly<Ref<HTMLElement | null>>) => {
  let stop: (() => void) | undefined
  onMounted(() => {
    const el = section.value
    if (!el) return
    if (prefersStill()) {
      el.style.setProperty('--p', '1')
      return
    }
    stop = track(() => {
      const { top, height } = el.getBoundingClientRect()
      el.style.setProperty('--p', Math.min(1, Math.max(0, -top / (height - innerHeight))).toFixed(4))
    })
  })
  onBeforeUnmount(() => stop?.())
}

export const vSlide: Directive<HTMLElement, 1 | -1> = {
  mounted(el, { value: direction }) {
    const parent = el.parentElement
    if (!parent || prefersStill()) return
    stops.set(
      el,
      track(() => {
        const { top, height } = parent.getBoundingClientRect()
        const progress = Math.min(1, Math.max(0, (innerHeight - top) / (innerHeight + height)))
        const spare = Math.max(0, el.scrollWidth - parent.clientWidth)
        el.style.translate = `${(-spare * (direction === 1 ? progress : 1 - progress)).toFixed(1)}px 0`
      }),
    )
  },
  unmounted: (el) => stops.get(el)?.(),
}
