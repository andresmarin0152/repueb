import type { Directive } from 'vue'

const PERSPECTIVE_PX = 900
const cleanups = new WeakMap<HTMLElement, () => void>()

export const vTilt: Directive<HTMLElement, number> = {
  mounted(el, { value: max }) {
    if (!matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return
    const move = (event: PointerEvent) => {
      const box = el.getBoundingClientRect()
      const x = (event.clientX - box.left) / box.width - 0.5
      const y = (event.clientY - box.top) / box.height - 0.5
      el.style.transform = `perspective(${PERSPECTIVE_PX}px) rotateX(${(-y * max * 2).toFixed(2)}deg) rotateY(${(x * max * 2).toFixed(2)}deg)`
    }
    const leave = () => {
      el.style.transform = ''
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    cleanups.set(el, () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    })
  },
  unmounted: (el) => cleanups.get(el)?.(),
}
