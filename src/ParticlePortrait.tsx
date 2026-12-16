import { useEffect, useRef } from 'react'

/* Image rendered as a field of colour particles, with an HD "spotlight":
   move the cursor over it and the sharp underlying photo resolves in a soft
   circle that follows the mouse. Pure canvas — GitHub Pages friendly. */

interface P {
  tx: number; ty: number
  x: number; y: number
  vx: number; vy: number
  col: string
  sz: number
  ph: number
}

export default function ParticlePortrait({ src = `${import.meta.env.BASE_URL}hero-portrait.png` }: { src?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#25D6C4'

    let raf = 0
    let particles: P[] = []
    let W = 0, H = 0, dpr = 1
    let t0 = 0
    let revealR = 0                 // current reveal radius (eases toward target)
    const rect = { px: 0, py: 0, pw: 0, ph: 0 }
    const mouse = { x: -9999, y: -9999 }
    const img = new Image()

    // Offscreen tile for the soft HD spotlight (fixed size, reused each frame)
    const MAXD = 300
    const rc = document.createElement('canvas')
    const rctx = rc.getContext('2d')

    function layout() {
      const parent = canvas!.parentElement
      if (!parent) return
      W = parent.clientWidth
      H = parent.clientHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas!.width = Math.floor(W * dpr)
      canvas!.height = Math.floor(H * dpr)
      canvas!.style.width = W + 'px'
      canvas!.style.height = H + 'px'
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      rc.width = Math.floor(MAXD * dpr); rc.height = rc.width
      if (rctx) rctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      build()
    }

    function build() {
      if (!img.complete || !img.naturalWidth) return
      const mobile = W < 760
      const ar = img.naturalWidth / img.naturalHeight

      // Centred portrait (reference-style)
      let ph = H * (mobile ? 0.62 : 0.86)
      let pw = ph * ar
      const maxW = W * (mobile ? 0.9 : 0.46)
      if (pw > maxW) { pw = maxW; ph = pw / ar }
      rect.pw = pw; rect.ph = ph
      rect.px = (W - pw) / 2
      rect.py = (H - ph) / 2 + H * 0.02

      const sw = 250
      const sh = Math.max(1, Math.round(sw / ar))
      const oc = document.createElement('canvas')
      oc.width = sw; oc.height = sh
      const octx = oc.getContext('2d')
      if (!octx) return
      octx.drawImage(img, 0, 0, sw, sh)
      const data = octx.getImageData(0, 0, sw, sh).data

      let opaque = 0
      for (let i = 3; i < data.length; i += 4) if (data[i] > 70) opaque++
      const budget = mobile ? 7000 : 16000
      const step = Math.max(1, Math.round(Math.sqrt(opaque / budget)))
      // White/grey stipple: particle lightness tracks the photo's luminance so the
      // figure reads clearly on black (reference look). True colour returns in the HD spotlight.
      const tone = (r: number, g: number, b: number) => {
        const lum = 0.299 * r + 0.587 * g + 0.114 * b
        const L = (Math.min(255, Math.max(90, lum * 0.55 + 90)) | 0) & 0xF8
        return `rgb(${L},${L},${Math.max(0, L - 6)})`
      }

      const arr: P[] = []
      for (let y = 0; y < sh; y += step) {
        for (let x = 0; x < sw; x += step) {
          const i = (y * sw + x) * 4
          if (data[i + 3] < 60) continue
          arr.push({
            tx: rect.px + (x / sw) * pw,
            ty: rect.py + (y / sh) * ph,
            x: reduce ? rect.px + (x / sw) * pw : Math.random() * W,
            y: reduce ? rect.py + (y / sh) * ph : Math.random() * H,
            vx: 0, vy: 0,
            col: tone(data[i], data[i + 1], data[i + 2]),
            sz: 1.2 + Math.random() * 0.9,
            ph: Math.random() * Math.PI * 2,
          })
        }
      }
      arr.sort((a, b) => (a.col < b.col ? -1 : a.col > b.col ? 1 : 0))
      particles = arr
      t0 = 0
    }

    function frame(t: number) {
      if (!t0) t0 = t
      const elapsed = (t - t0) / 1000
      const ease = 1 - Math.pow(1 - Math.min(elapsed / 1.5, 1), 3)
      ctx!.clearRect(0, 0, W, H)

      // revealR = current spotlight radius (eases toward a target while hovering the portrait)
      const over = !reduce && mouse.x > rect.px - 8 && mouse.x < rect.px + rect.pw + 8 &&
                   mouse.y > rect.py - 8 && mouse.y < rect.py + rect.ph + 8
      revealR += ((over ? 120 : 0) - revealR) * 0.16
      const pAlpha = 0.96 * (0.25 + 0.75 * ease)

      let cur = ''
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        const tx = p.tx + (reduce ? 0 : Math.sin(t * 0.001 + p.ph) * 0.4)
        const ty = p.ty + (reduce ? 0 : Math.cos(t * 0.0012 + p.ph) * 0.4)
        if (reduce) { p.x = tx; p.y = ty }
        else {
          // particles flow away from the cursor (reference-style), clearing a space
          const dx = p.x - mouse.x, dy = p.y - mouse.y
          const d2 = dx * dx + dy * dy
          if (d2 < 16000) { const d = Math.sqrt(d2) || 1; const f = (1 - d / 126) * 3.4; p.vx += (dx / d) * f; p.vy += (dy / d) * f }
          p.vx += (tx - p.x) * 0.062
          p.vy += (ty - p.y) * 0.062
          p.vx *= 0.85; p.vy *= 0.85
          p.x += p.vx; p.y += p.vy
        }
        if (p.col !== cur) { ctx!.fillStyle = p.col; cur = p.col }
        ctx!.globalAlpha = pAlpha
        ctx!.fillRect(p.x, p.y, p.sz, p.sz)
      }
      // Soft HD spotlight: only the circle under the cursor resolves to the sharp photo
      if (revealR > 2 && rctx) {
        const c = MAXD / 2
        rctx.clearRect(0, 0, MAXD, MAXD)
        rctx.globalCompositeOperation = 'source-over'
        rctx.drawImage(img, rect.px - (mouse.x - c), rect.py - (mouse.y - c), rect.pw, rect.ph)
        rctx.globalCompositeOperation = 'destination-in'
        const g = rctx.createRadialGradient(c, c, revealR * 0.72, c, c, revealR)
        g.addColorStop(0, 'rgba(0,0,0,1)')
        g.addColorStop(1, 'rgba(0,0,0,0)')
        rctx.fillStyle = g
        rctx.fillRect(0, 0, MAXD, MAXD)
        rctx.globalCompositeOperation = 'source-over'
        ctx!.globalAlpha = 1
        ctx!.drawImage(rc, mouse.x - c, mouse.y - c, MAXD, MAXD)
        // lens ring so the HD "window" is clearly visible
        ctx!.globalAlpha = Math.min(1, revealR / 110) * 0.45
        ctx!.strokeStyle = accentColor
        ctx!.lineWidth = 1.5
        ctx!.beginPath(); ctx!.arc(mouse.x, mouse.y, revealR * 0.9, 0, Math.PI * 2); ctx!.stroke()
      }
      ctx!.globalAlpha = 1
      if (!reduce) raf = requestAnimationFrame(frame)
    }

    img.onload = () => {
      layout()
      if (reduce) frame(0)
      else raf = requestAnimationFrame(frame)
    }
    img.src = src

    const onResize = () => layout()
    const onMove = (e: MouseEvent) => {
      const r = canvas!.getBoundingClientRect()
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top
    }
    const onLeave = () => { mouse.x = -9999; mouse.y = -9999 }
    window.addEventListener('resize', onResize)
    window.addEventListener('mousemove', onMove)
    window.addEventListener('blur', onLeave)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('blur', onLeave)
    }
  }, [src])

  return <canvas ref={canvasRef} className="hero-particles" aria-hidden="true" />
}
