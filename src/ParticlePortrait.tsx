import { useEffect, useRef } from 'react'

/* Renders an image as a field of colored particles behind the hero.
   Particles assemble on load, drift gently, and scatter away from the cursor.
   Pure canvas — works on GitHub Pages, no WebGL. pointer-events:none so it
   never blocks the text above it. */

interface P {
  tx: number; ty: number   // target position (where the image pixel sits)
  x: number; y: number     // current position
  vx: number; vy: number
  col: string              // quantized colour (sorted to minimise fillStyle churn)
  sz: number
  ph: number               // drift phase
}

export default function ParticlePortrait({ src = `${import.meta.env.BASE_URL}hero-portrait.png` }: { src?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let raf = 0
    let particles: P[] = []
    let W = 0, H = 0, dpr = 1
    let t0 = 0
    const mouse = { x: -9999, y: -9999 }
    const img = new Image()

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
      build()
    }

    function build() {
      if (!img.complete || !img.naturalWidth) return
      const mobile = W < 760
      const ar = img.naturalWidth / img.naturalHeight

      // Display rectangle for the portrait
      let ph = H * (mobile ? 0.66 : 0.9)
      let pw = ph * ar
      const maxW = W * (mobile ? 0.92 : 0.6)
      if (pw > maxW) { pw = maxW; ph = pw / ar }
      const px = mobile ? (W - pw) / 2 : W - pw - Math.min(30, W * 0.03)
      const py = mobile ? H - ph : (H - ph) / 2 + H * 0.03

      // Sample a downscaled copy (higher res = finer facial detail)
      const sw = 250
      const sh = Math.max(1, Math.round(sw / ar))
      const oc = document.createElement('canvas')
      oc.width = sw; oc.height = sh
      const octx = oc.getContext('2d')
      if (!octx) return
      octx.drawImage(img, 0, 0, sw, sh)
      const data = octx.getImageData(0, 0, sw, sh).data

      // Count opaque pixels to pick a step that lands near the budget
      let opaque = 0
      for (let i = 3; i < data.length; i += 4) if (data[i] > 70) opaque++
      const budget = mobile ? 6000 : 14000
      const step = Math.max(1, Math.round(Math.sqrt(opaque / budget)))

      // Gently lift dark tones (so the portrait reads on the near-black bg) while
      // keeping fine tonal detail — finer quantisation (&0xF8 = 32 levels/channel).
      const boost = (v: number) => (Math.min(255, Math.max(v * 1.32, 36)) | 0) & 0xF8

      const arr: P[] = []
      for (let y = 0; y < sh; y += step) {
        for (let x = 0; x < sw; x += step) {
          const i = (y * sw + x) * 4
          if (data[i + 3] < 60) continue
          arr.push({
            tx: px + (x / sw) * pw,
            ty: py + (y / sh) * ph,
            x: reduce ? px + (x / sw) * pw : Math.random() * W,
            y: reduce ? py + (y / sh) * ph : Math.random() * H,
            vx: 0, vy: 0,
            col: `rgb(${boost(data[i])},${boost(data[i + 1])},${boost(data[i + 2])})`,
            sz: 1 + Math.random() * 0.8,
            ph: Math.random() * Math.PI * 2,
          })
        }
      }
      // Sort by colour so we change fillStyle rarely
      arr.sort((a, b) => (a.col < b.col ? -1 : a.col > b.col ? 1 : 0))
      particles = arr
      t0 = 0
    }

    function frame(t: number) {
      if (!t0) t0 = t
      const elapsed = (t - t0) / 1000
      const ease = 1 - Math.pow(1 - Math.min(elapsed / 1.5, 1), 3)
      ctx!.clearRect(0, 0, W, H)
      let cur = ''
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        const tx = p.tx + (reduce ? 0 : Math.sin(t * 0.001 + p.ph) * 0.4)
        const ty = p.ty + (reduce ? 0 : Math.cos(t * 0.0012 + p.ph) * 0.4)
        if (reduce) { p.x = tx; p.y = ty }
        else {
          const dx = p.x - mouse.x, dy = p.y - mouse.y
          const d2 = dx * dx + dy * dy
          if (d2 < 9000) { const d = Math.sqrt(d2) || 1; const f = (1 - d / 95) * 3; p.vx += (dx / d) * f; p.vy += (dy / d) * f }
          p.vx += (tx - p.x) * 0.075
          p.vy += (ty - p.y) * 0.075
          p.vx *= 0.84; p.vy *= 0.84
          p.x += p.vx; p.y += p.vy
        }
        if (p.col !== cur) { ctx!.fillStyle = p.col; cur = p.col }
        ctx!.globalAlpha = 0.96 * (0.25 + 0.75 * ease)
        ctx!.fillRect(p.x, p.y, p.sz, p.sz)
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
