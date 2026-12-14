import { useEffect, useRef } from 'react'
import selSrc from '../assets/hero/sel.webp'

/**
 * Latar tetap untuk area petugas: gradasi marun + gugus sel darah yang melayang pelan
 * dan bergeser mengikuti kursor (pola yang sama dengan halaman Masuk).
 * Dipasang di AdminLayout; berada di belakang semua konten (-z-10).
 */

// pos = posisi (persen layar), depth = seberapa jauh bergeser mengikuti kursor
const SEL = [
  { pos: 'right-[-20%] top-[-10%] w-[60%]', depth: 6, opacity: 0.1, blur: 2.5, rot: 14, amp: '10px', dur: '11s', delay: '-3s' },
  { pos: 'left-[-12%] top-[35%] w-[50%]', depth: 12, opacity: 0.13, blur: 0, rot: -28, amp: '14px', dur: '9s', delay: '-6s' },
  { pos: 'right-[-10%] top-[62%] w-[50%]', depth: 18, opacity: 0.16, blur: 0, rot: 200, amp: '18px', dur: '8s', delay: '-1s' },
  { pos: 'left-[-10%] top-[-14%] w-[40%]', depth: 24, opacity: 0.18, blur: 0, rot: -70, amp: '16px', dur: '7s', delay: '-4s' },
]

const BLOB = 'M40 110C20 50 90 10 150 35C200 55 230 20 280 10C340 0 390 40 385 95C382 140 395 175 345 210C300 240 250 250 215 225C180 200 150 240 100 235C40 228 55 160 40 110Z'

export default function LatarSel() {
  const ref = useRef(null)

  useEffect(() => {
    const root = ref.current
    if (!root) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const berdepth = [...root.querySelectorAll('[data-depth]')]
    const target = { x: 0, y: 0 }
    const cur = { x: 0, y: 0 }
    let raf = 0

    function tick() {
      raf = 0
      cur.x += (target.x - cur.x) * 0.085
      cur.y += (target.y - cur.y) * 0.085
      for (const el of berdepth) {
        const d = Number(el.dataset.depth)
        el.style.transform = `translate3d(${cur.x * d}px, ${cur.y * d * 0.8}px, 0)`
      }
      if (Math.abs(target.x - cur.x) > 0.001 || Math.abs(target.y - cur.y) > 0.001) raf = requestAnimationFrame(tick)
    }
    const bangun = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }

    function onMove(e) {
      target.x = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth) * 2 - 1))
      target.y = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight) * 2 - 1))
      bangun()
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[linear-gradient(180deg,#6a1816_0%,#5a1210_55%,#431009_100%)]"
    >
      {SEL.map((c, i) => (
        <div key={i} data-depth={c.depth} className={`absolute ${c.pos}`} style={{ opacity: c.opacity }}>
          <img
            src={selSrc}
            alt=""
            className="melayang w-full"
            style={{ filter: c.blur ? `blur(${c.blur}px)` : undefined, rotate: `${c.rot}deg`, '--amp': c.amp, animationDuration: c.dur, animationDelay: c.delay }}
          />
        </div>
      ))}

      <div data-depth="14" className="absolute -top-10 -left-24 w-[55%] max-w-[720px]">
        <svg viewBox="0 0 420 260" className="melayang w-full" style={{ '--amp': '14px', animationDuration: '10s' }}>
          <path d={BLOB} fill="#9a2a28" opacity="0.45" />
        </svg>
      </div>
      <div data-depth="22" className="absolute -right-24 bottom-[-6%] w-[45%] max-w-[640px]">
        <svg viewBox="0 0 420 260" className="melayang w-full" style={{ '--amp': '16px', animationDuration: '12s', animationDelay: '-5s', rotate: '165deg' }}>
          <path d={BLOB} fill="#9a2a28" opacity="0.3" />
        </svg>
      </div>
    </div>
  )
}
