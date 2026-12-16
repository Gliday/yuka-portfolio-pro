import { useEffect, useRef, useState } from 'react'

/* A small rotating "dotted sphere" globe.
   Idle: it just spins slowly. On hover it brightens, reveals the work-location
   pins, draws the East-Africa timezone meridian, and shows the live local time. */

const LOCS = [
  { name: 'Nairobi', lat: -1.286, lon: 36.817, main: true },
  { name: 'Tsavo', lat: -2.98, lon: 38.46, main: false },
  { name: 'Sydney', lat: -33.87, lon: 151.21, main: false },
  { name: 'Patiala', lat: 30.34, lon: 76.38, main: false },
]
const TZ_LON = 36.817

function project(latDeg: number, lonDeg: number, th: number) {
  const lat = (latDeg * Math.PI) / 180
  const lon = (lonDeg * Math.PI) / 180 + th
  const x = Math.cos(lat) * Math.sin(lon)
  const y = Math.sin(lat)
  const z = Math.cos(lat) * Math.cos(lon)
  return { x, y, z }
}

export default function Globe() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hoverRef = useRef(false)
  const [time, setTime] = useState('')
  const [ahead, setAhead] = useState('')

  // live Nairobi time + hours ahead of London
  useEffect(() => {
    const tick = () => {
      const now = new Date()
      setTime(now.toLocaleTimeString('en-GB', { timeZone: 'Africa/Nairobi', hour: '2-digit', minute: '2-digit' }))
      const nbo = Date.parse(now.toLocaleString('en-US', { timeZone: 'Africa/Nairobi' }))
      const ldn = Date.parse(now.toLocaleString('en-US', { timeZone: 'Europe/London' }))
      const diff = Math.round((nbo - ldn) / 3600000)
      setAhead(diff === 0 ? 'same as London' : `${Math.abs(diff)} hr${Math.abs(diff) === 1 ? '' : 's'} ${diff > 0 ? 'ahead of' : 'behind'} London`)
    }
    tick()
    const id = setInterval(tick, 10000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const SIZE = 132
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = SIZE * dpr; canvas.height = SIZE * dpr
    canvas.style.width = SIZE + 'px'; canvas.style.height = SIZE + 'px'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const cx = SIZE / 2, cy = SIZE / 2, r = SIZE * 0.42
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--signal-amber').trim() || '#E08A1E'
    const teal = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#25D6C4'
    let raf = 0, hoverAmt = 0, th = 0, last = 0

    function dot(x: number, y: number, rad: number, color: string, a: number) {
      ctx!.globalAlpha = a
      ctx!.fillStyle = color
      ctx!.beginPath(); ctx!.arc(cx + x * r, cy - y * r, rad, 0, Math.PI * 2); ctx!.fill()
    }

    function frame(t: number) {
      const dt = last ? t - last : 16; last = t
      th += (reduce ? 0 : 0.00028) * dt
      hoverAmt += ((hoverRef.current ? 1 : 0) - hoverAmt) * 0.12
      ctx!.clearRect(0, 0, SIZE, SIZE)

      // sphere edge
      ctx!.globalAlpha = 0.25 + 0.4 * hoverAmt
      ctx!.strokeStyle = teal
      ctx!.lineWidth = 1
      ctx!.beginPath(); ctx!.arc(cx, cy, r, 0, Math.PI * 2); ctx!.stroke()

      // grid dots (parallels + meridians)
      const gi = 0.12 + 0.5 * hoverAmt
      for (const lat of [-60, -30, 0, 30, 60]) {
        for (let lon = 0; lon < 360; lon += 7) {
          const p = project(lat, lon, th)
          if (p.z > 0) dot(p.x, p.y, 0.8, teal, gi * (0.35 + 0.65 * p.z))
        }
      }
      for (let lon = 0; lon < 360; lon += 30) {
        for (let lat = -78; lat <= 78; lat += 7) {
          const p = project(lat, lon, th)
          if (p.z > 0) dot(p.x, p.y, 0.8, teal, gi * (0.35 + 0.65 * p.z))
        }
      }

      // timezone meridian (hover)
      if (hoverAmt > 0.02) {
        ctx!.globalAlpha = hoverAmt * 0.9
        ctx!.strokeStyle = accent
        ctx!.lineWidth = 1.4
        ctx!.beginPath()
        let started = false
        for (let lat = -90; lat <= 90; lat += 3) {
          const p = project(lat, TZ_LON, th)
          if (p.z > 0) {
            const sx = cx + p.x * r, sy = cy - p.y * r
            if (!started) { ctx!.moveTo(sx, sy); started = true } else ctx!.lineTo(sx, sy)
          } else started = false
        }
        ctx!.stroke()
      }

      // pins (hover; main pin always faintly visible)
      for (const loc of LOCS) {
        const p = project(loc.lat, loc.lon, th)
        if (p.z <= 0) continue
        const vis = loc.main ? Math.max(0.35, hoverAmt) : hoverAmt
        if (vis < 0.03) continue
        dot(p.x, p.y, loc.main ? 2.6 : 1.8, accent, vis)
        if (loc.main) {
          ctx!.globalAlpha = vis * 0.5
          ctx!.strokeStyle = accent; ctx!.lineWidth = 1
          ctx!.beginPath(); ctx!.arc(cx + p.x * r, cy - p.y * r, 5 + 2 * hoverAmt, 0, Math.PI * 2); ctx!.stroke()
        }
      }
      ctx!.globalAlpha = 1
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div
      className="globe-widget"
      onMouseEnter={() => (hoverRef.current = true)}
      onMouseLeave={() => (hoverRef.current = false)}
    >
      <canvas ref={canvasRef} className="globe-canvas" aria-hidden="true" />
      <div className="globe-label">
        <span className="globe-loc">Nairobi <b>{time}</b></span>
        <span className="globe-sub">{ahead}</span>
      </div>
    </div>
  )
}
