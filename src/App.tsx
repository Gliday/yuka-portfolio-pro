import { useEffect, useRef, useState } from 'react'
import {
  CASES, SKILLS, ABOUT_BIO, COPY, EXPERIENCE,
  AWARDS, CERTIFICATIONS, MEMBERSHIPS, ACTIVITIES, IMPACT, TOOLKIT,
  type CaseStudy,
} from './data'
import ParticlePortrait from './ParticlePortrait'
import Globe from './Globe'
import { Routes, Route, NavLink, useNavigate, useLocation } from 'react-router-dom'

/* ─── FORMSPREE: paste your endpoint here to enable real email sending.
   Create a free form at https://formspree.io → copy the URL (e.g.
   https://formspree.io/f/abcdwxyz) → paste below. Leave '' for demo mode. ─── */
const FORMSPREE_ENDPOINT = ''

/* Highlight [~placeholder] metrics in amber */
function renderPlaceholders(text: string) {
  const parts = text.split(/(\[[^\]]*~[^\]]*\])/g)
  return parts.map((p, i) =>
    /^\[.*~.*\]$/.test(p)
      ? <span key={i} className="placeholder-flag">{p}</span>
      : <span key={i}>{p}</span>
  )
}

function catClass(cat: string) {
  if (cat.includes('Bioinformatics')) return 'cat-lab'
  if (cat.includes('Training')) return 'cat-field'
  return 'cat-ai'
}

/* ════════════ NAV ════════════ */
const NAV_LINKS: [string, string][] = [
  ['/', 'Home'], ['/work', 'Work'], ['/experience', 'Experience'],
  ['/about', 'About'], ['/skills', 'Skills'], ['/writing', 'Writing'], ['/contact', 'Contact'],
]

function Navbar({ theme, toggleTheme }: { theme: string; toggleTheme: () => void }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav id="nav" className={scrolled || pathname !== '/' ? 'scrolled' : ''}>
      <div className="nav-inner">
        <NavLink to="/" className="nav-logo">Gliday <span>Yuka</span></NavLink>
        <div className={`nav-links${open ? ' open' : ''}`} onClick={() => setOpen(false)}>
          {NAV_LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>{label}</NavLink>
          ))}
          <span className="nav-divider" />
          <NavLink to="/contact" className="btn btn-primary" style={{ padding: '8px 16px' }}>Say hi ↗</NavLink>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme" title="Toggle theme">
            {theme === 'dark' ? '☾' : '☀'}
          </button>
          <button className="nav-toggle" onClick={() => setOpen(o => !o)} aria-label="Menu"><span /><span /><span /></button>
        </div>
      </div>
    </nav>
  )
}

/* ════════════ HERO ════════════ */
function Hero() {
  const navigate = useNavigate()
  return (
    <section id="hero">
      <svg className="hero-motif" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g fill="none" stroke="var(--motif)" strokeWidth="1.5">
          <path d="M1100,180 q120,-60 200,40 q60,90 -40,170 q-130,90 -250,10 q-90,-90 0,-180 q40,-40 90,-40Z" />
          <path d="M1080,200 q110,-50 180,40 q50,80 -40,150 q-120,80 -220,10 q-80,-80 0,-160 q40,-40 100,-30Z" />
          <path d="M1060,225 q95,-40 160,35 q45,70 -35,130 q-110,70 -190,10 q-70,-70 0,-140 q35,-35 100,-35Z" />
          <path d="M150,620 q120,-70 230,30 q70,100 -50,190 q-150,90 -270,-10 q-80,-90 10,-180 q40,-40 80,-30Z" />
          <path d="M170,640 q105,-55 200,30 q60,90 -45,165 q-130,80 -235,-10 q-70,-80 10,-160 q40,-35 75,-35Z" />
        </g>
        <g stroke="var(--motif)" strokeWidth="1.2" strokeDasharray="8 10">
          <line x1="-50" y1="120" x2="1490" y2="420" />
          <line x1="-50" y1="260" x2="1490" y2="560" />
          <line x1="-50" y1="400" x2="1490" y2="700" />
        </g>
        <g fill="var(--signal-amber)" opacity="0.5">
          <circle cx="320" cy="186" r="3.5" /><circle cx="760" cy="320" r="3.5" />
          <circle cx="1180" cy="452" r="3.5" /><circle cx="540" cy="430" r="3" />
        </g>
      </svg>

      <ParticlePortrait />

      <div className="wrap hero-content">
        <p className="hero-eyebrow">Conservation Technologist · Research Scientist</p>
        <h1>Bridging field ecology, biotechnology, and <span className="ink">AI-enabled data systems</span>.</h1>
        <p className="hero-secondary">For wildlife monitoring and molecular research impact — turning terabyte-scale field data into scalable, auditable, decision-ready systems across East Africa.</p>
        <p className="hero-intro">I lead aerial survey modernisation at Save the Elephants and build reproducible pipelines that connect lab science, field conservation, and machine-learning-assisted monitoring. Dual M.Sc. in Biotechnology &amp; Zoology — grounded in East African conservation, built for global research.</p>
        <div className="hero-availability"><span className="avail-dot" /> Open to PhD positions, research collaborations &amp; consulting</div>
        <div className="hero-cta">
          <a className="btn btn-primary" onClick={() => navigate('/work')} style={{ cursor: 'pointer' }}>See selected work →</a>
          <a className="btn btn-ghost" onClick={() => navigate('/contact')} style={{ cursor: 'pointer' }}>Reach out ↗</a>
        </div>
        <div className="hero-meta">
          <span><i className="wp" /> Save the Elephants — Lead, Aerial Survey Modernisation</span>
          <span><i className="wp" /> Nairobi / Tsavo, Kenya</span>
          <span><i className="wp" /> Dual M.Sc. · Biotechnology &amp; Zoology</span>
        </div>
      </div>

      <Globe />

      <div className="scroll-hint"><span>Scroll</span><span className="line" /></div>
    </section>
  )
}

/* ════════════ PROOF ════════════ */
function Proof() {
  const items: [string, string][] = [
    ['Lead', 'Aerial Survey Reform · STE'],
    ['2× M.Sc.', 'Biotechnology & Zoology'],
    ['TB-scale', 'Imagery Pipelines'],
    ['10+', 'Open Peer Reviews'],
  ]
  return (
    <div className="proof">
      <div className="wrap">
        <div className="proof-grid">
          {items.map(([n, l]) => (
            <div className="proof-item" key={l}><span className="proof-num">{n}</span><span className="proof-label">{l}</span></div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ════════════ WHAT I DO ════════════ */
function Services() {
  return (
    <section className="section" id="services">
      <div className="wrap">
        <span className="eyebrow"><span className="dot" />What I do</span>
        <h2 className="section-title">From <em>bench to field to pipeline</em></h2>
        <p className="section-intro">Four connected practices that trace one arc — lab science, field conservation, data systems, and the training that makes them stick.</p>
        <div className="do-grid">
          <article className="do-card">
            <svg className="do-icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2"><rect x="6" y="14" width="28" height="18" rx="3" /><circle cx="20" cy="23" r="6" /><path d="M6 14l-4-5M34 14l4-5M6 32l-4 5M34 32l4 5" /></svg>
            <h3>Wildlife Survey Technology</h3>
            <p>Camera-based oblique counts (OCC) and terabyte-scale imagery pipelines that replace manual census with standardised, QA/QC'd, reproducible data.</p>
          </article>
          <article className="do-card">
            <svg className="do-icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="14" r="4" /><circle cx="12" cy="34" r="4" /><circle cx="36" cy="24" r="4" /><path d="M16 14h8l8 8M16 34h8l8-8" /></svg>
            <h3>AI-Enabled Monitoring</h3>
            <p>Computer-vision detection, platform benchmarking, and human-in-the-loop annotation — field-tested against real constraints, not vendor demos.</p>
          </article>
          <article className="do-card">
            <svg className="do-icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 6c8 6 8 12 0 18s-8 12 0 18" /><path d="M32 6c-8 6-8 12 0 18s8 12 0 18" /><path d="M18 13h12M17 23h14M18 33h12" /></svg>
            <h3>Bioinformatics &amp; Molecular Research</h3>
            <p>RNA-seq / DESeq2, PCR, metabarcoding, and SNP genetics — reproducible, documented analysis that carries lab rigour from bench to pipeline.</p>
          </article>
          <article className="do-card">
            <svg className="do-icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="24" cy="14" r="6" /><path d="M12 38c0-7 5-12 12-12s12 5 12 12" /><path d="M8 30l-4 2M40 30l4 2" /></svg>
            <h3>Training, M&amp;E &amp; Impact</h3>
            <p>Trainer-of-Trainers for human–elephant coexistence with aligned M&amp;E and donor-ready reporting — capacity that holds across cohorts.</p>
          </article>
        </div>
      </div>
    </section>
  )
}

/* ════════════ IMPACT STRIP ════════════ */
function Impact() {
  return (
    <section className="section section-alt" id="impact">
      <div className="wrap">
        <span className="eyebrow"><span className="dot" />Impact</span>
        <h2 className="section-title">Evidence, not <em>adjectives</em></h2>
        <p className="section-intro">Real figures from the field — the numbers that moved decisions at Save the Elephants.</p>
        <div className="impact-grid">
          {IMPACT.map((m, i) => (
            <div className="impact-item" key={i}>
              <span className="impact-value">{m.value}</span>
              <span className="impact-label">{m.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ════════════ WORK ════════════ */
/* Detailed inline-SVG illustration per case study (self-contained, theme-aware).
   To use a real photo instead: add `image: '/your-photo.jpg'` to a case in data.ts. */
function caseArt(slug: string, accent: string) {
  const W = 'rgba(255,255,255,0.85)', Wm = 'rgba(255,255,255,0.5)', Wf = 'rgba(255,255,255,0.14)'
  switch (slug) {
    /* Aerial census: top-down imagery tile, animal blobs, AI detection boxes, drone, scan line */
    case 'aerial':
      return (
        <>
          <g stroke={Wf} strokeWidth="1">
            <line x1="0" y1="45" x2="400" y2="45" /><line x1="0" y1="90" x2="400" y2="90" />
            <line x1="0" y1="135" x2="400" y2="135" /><line x1="0" y1="180" x2="400" y2="180" />
            <line x1="100" y1="0" x2="100" y2="225" /><line x1="200" y1="0" x2="200" y2="225" /><line x1="300" y1="0" x2="300" y2="225" />
          </g>
          {/* elephant 1 (top-down) + detection box */}
          <g fill={W}>
            <ellipse cx="120" cy="120" rx="26" ry="15" /><ellipse cx="120" cy="103" rx="15" ry="11" />
            <path d="M108 100 q-12 -6 -16 4" stroke={W} strokeWidth="3" fill="none" />
            <ellipse cx="103" cy="112" rx="6" ry="9" /><ellipse cx="137" cy="112" rx="6" ry="9" />
          </g>
          <g stroke={accent} strokeWidth="2" fill="none"><rect x="86" y="86" width="70" height="54" rx="3" /></g>
          <rect x="86" y="76" width="42" height="12" rx="2" fill={accent} /><text x="90" y="85" fontSize="8" fontFamily="monospace" fill="#08110f">ELE 0.96</text>
          {/* elephant 2 smaller */}
          <g fill={W} opacity="0.9">
            <ellipse cx="278" cy="150" rx="20" ry="12" /><ellipse cx="278" cy="137" rx="11" ry="8" />
            <path d="M269 135 q-9 -5 -13 3" stroke={W} strokeWidth="2.5" fill="none" />
          </g>
          <g stroke={accent} strokeWidth="2" fill="none"><rect x="252" y="122" width="54" height="44" rx="3" /></g>
          <rect x="252" y="112" width="40" height="12" rx="2" fill={accent} /><text x="256" y="121" fontSize="8" fontFamily="monospace" fill="#08110f">ELE 0.91</text>
          {/* drone top-right */}
          <g transform="translate(330,26)" stroke={W} strokeWidth="2" fill="none">
            <rect x="-10" y="-6" width="20" height="12" rx="2" fill={W} /><circle cx="0" cy="0" r="3.5" fill={accent} />
            <line x1="-10" y1="-6" x2="-20" y2="-14" /><line x1="10" y1="-6" x2="20" y2="-14" />
            <line x1="-10" y1="6" x2="-20" y2="14" /><line x1="10" y1="6" x2="20" y2="14" />
            <circle cx="-20" cy="-14" r="3" fill={W} /><circle cx="20" cy="-14" r="3" fill={W} />
            <circle cx="-20" cy="14" r="3" fill={W} /><circle cx="20" cy="14" r="3" fill={W} />
          </g>
          {/* scan line */}
          <rect x="0" y="0" width="400" height="2.5" fill={accent} opacity="0.7">
            <animate attributeName="y" values="15;208;15" dur="4s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.75;0.25;0.75" dur="4s" repeatCount="indefinite" />
          </rect>
        </>
      )
    /* AI benchmarking: aerial tile with mixed detections (correct/flagged/missed) + platform bar chart */
    case 'aibench':
      return (
        <>
          <g stroke={Wf} strokeWidth="1">
            <line x1="0" y1="56" x2="260" y2="56" /><line x1="0" y1="112" x2="260" y2="112" /><line x1="0" y1="168" x2="260" y2="168" />
            <line x1="86" y1="0" x2="86" y2="225" /><line x1="172" y1="0" x2="172" y2="225" />
          </g>
          {/* detections */}
          <circle cx="55" cy="70" r="9" fill={W} /><rect x="40" y="55" width="30" height="30" rx="3" fill="none" stroke="#4ade80" strokeWidth="2" />
          <text x="40" y="52" fontSize="7" fontFamily="monospace" fill="#4ade80">✓ 0.94</text>
          <circle cx="140" cy="120" r="8" fill={W} /><rect x="125" y="105" width="30" height="30" rx="3" fill="none" stroke={accent} strokeWidth="2" />
          <text x="125" y="102" fontSize="7" fontFamily="monospace" fill={accent}>? 0.61</text>
          <circle cx="70" cy="165" r="7" fill={W} opacity="0.55" /><rect x="56" y="151" width="28" height="28" rx="3" fill="none" stroke="#f87171" strokeWidth="2" strokeDasharray="4 3" />
          <text x="56" y="148" fontSize="7" fontFamily="monospace" fill="#f87171">missed</text>
          {/* platform bar chart on right */}
          <g transform="translate(280,30)">
            <text x="0" y="0" fontSize="8" fontFamily="monospace" fill={Wm}>recall %</text>
            <line x1="0" y1="8" x2="0" y2="150" stroke={Wm} strokeWidth="1" /><line x1="0" y1="150" x2="95" y2="150" stroke={Wm} strokeWidth="1" />
            <rect x="12" y="70" width="16" height="80" fill={W} opacity="0.5" /><rect x="38" y="45" width="16" height="105" fill={accent} />
            <rect x="64" y="95" width="16" height="55" fill={W} opacity="0.5" />
            <text x="34" y="40" fontSize="7" fontFamily="monospace" fill={accent}>best</text>
          </g>
        </>
      )
    /* Trainer-of-Trainers: cascade from one trainer to trainees to community + elephant */
    case 'hecx': {
      const person = (x: number, y: number, r: number, o = 1) => (
        <g fill={W} opacity={o}><circle cx={x} cy={y} r={r} /><path d={`M${x - r * 1.7} ${y + r * 3.4} q${r * 1.7} -${r * 1.6} ${r * 3.4} 0 l0 ${r * 1.2} h-${r * 3.4} Z`} /></g>
      )
      return (
        <>
          <g stroke={accent} strokeWidth="1.5" opacity="0.6">
            <line x1="200" y1="70" x2="120" y2="110" /><line x1="200" y1="70" x2="280" y2="110" />
            <line x1="120" y1="128" x2="80" y2="158" /><line x1="120" y1="128" x2="150" y2="158" />
            <line x1="280" y1="128" x2="250" y2="158" /><line x1="280" y1="128" x2="320" y2="158" />
          </g>
          {person(200, 52, 12)}
          {person(120, 108, 9)}
          {person(280, 108, 9)}
          {person(70, 158, 6, 0.75)}{person(150, 158, 6, 0.75)}{person(250, 158, 6, 0.75)}{person(330, 158, 6, 0.75)}
          {/* elephant silhouette bottom-left */}
          <g fill={accent} opacity="0.5" transform="translate(24,178)">
            <ellipse cx="20" cy="14" rx="20" ry="12" /><path d="M2 14 q-10 -2 -12 6" stroke={accent} strokeWidth="3" fill="none" />
            <rect x="8" y="22" width="4" height="12" rx="1" /><rect x="18" y="22" width="4" height="12" rx="1" /><rect x="28" y="22" width="4" height="12" rx="1" />
          </g>
        </>
      )
    }
    /* RNA-seq: DNA helix + volcano plot */
    case 'rnaseq':
      return (
        <>
          {/* DNA helix left */}
          <g transform="translate(70,0)">
            <path d="M0 20 C40 45 -40 70 0 95 C40 120 -40 145 0 170 C40 195 -40 210 0 210" stroke={accent} strokeWidth="2.5" fill="none" />
            <path d="M40 20 C0 45 80 70 40 95 C0 120 80 145 40 170 C0 195 80 210 40 210" stroke={W} strokeWidth="2.5" fill="none" />
            <g stroke={Wm} strokeWidth="1.5">
              <line x1="6" y1="32" x2="34" y2="32" /><line x1="0" y1="58" x2="40" y2="58" /><line x1="6" y1="84" x2="34" y2="84" />
              <line x1="6" y1="120" x2="34" y2="120" /><line x1="0" y1="146" x2="40" y2="146" /><line x1="6" y1="172" x2="34" y2="172" />
            </g>
            <circle cx="20" cy="95" r="5" fill="#f87171" /><text x="30" y="93" fontSize="7" fontFamily="monospace" fill="#f87171">SNP</text>
          </g>
          {/* volcano plot right */}
          <g transform="translate(190,20)">
            <rect x="0" y="0" width="185" height="185" rx="4" fill="rgba(0,0,0,0.25)" />
            <line x1="20" y1="160" x2="170" y2="160" stroke={Wm} strokeWidth="1" /><line x1="20" y1="20" x2="20" y2="160" stroke={Wm} strokeWidth="1" />
            <line x1="95" y1="20" x2="95" y2="160" stroke={Wf} strokeWidth="1" strokeDasharray="3 3" /><line x1="20" y1="70" x2="170" y2="70" stroke={Wf} strokeWidth="1" strokeDasharray="3 3" />
            {/* grey non-sig */}
            <g fill="rgba(200,200,200,0.4)"><circle cx="80" cy="120" r="3" /><circle cx="100" cy="110" r="3" /><circle cx="92" cy="130" r="3" /><circle cx="105" cy="125" r="3" /><circle cx="86" cy="105" r="3" /></g>
            {/* up-regulated red */}
            <g fill="#f87171"><circle cx="150" cy="45" r="4" /><circle cx="140" cy="55" r="3.5" /><circle cx="158" cy="38" r="4" /><circle cx="145" cy="62" r="3" /></g>
            {/* down-regulated blue */}
            <g fill="#60a5fa"><circle cx="42" cy="45" r="4" /><circle cx="34" cy="55" r="3.5" /><circle cx="48" cy="60" r="3" /><circle cx="30" cy="40" r="4" /></g>
            <rect x="60" y="4" width="50" height="14" rx="3" fill={accent} /><text x="85" y="14" fontSize="8" fontFamily="monospace" textAnchor="middle" fill="#08110f">DESeq2</text>
          </g>
        </>
      )
    default:
      return <text x="200" y="125" fontSize="58" textAnchor="middle" dominantBaseline="central">◆</text>
  }
}

function CaseVisual({ c }: { c: CaseStudy }) {
  if (c.image) {
    return (
      <div className="case-visual">
        <img src={c.image} alt={c.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
    )
  }
  return (
    <div className="case-visual" style={{ background: `linear-gradient(140deg, ${c.color1}, #0c0c0c)` }}>
      <svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="6 8">
          <line x1="-20" y1="30" x2="420" y2="110" /><line x1="-20" y1="200" x2="420" y2="120" />
        </g>
        {caseArt(c.slug, c.color2)}
      </svg>
    </div>
  )
}

function Work({ onOpen }: { onOpen: (c: CaseStudy) => void }) {
  return (
    <section className="section section-alt" id="work">
      <div className="wrap">
        <span className="eyebrow"><span className="dot" />Selected work</span>
        <h2 className="section-title">Featured <em>case studies</em></h2>
        <p className="section-intro">From aerial survey modernisation at Save the Elephants to RNA-seq analysis and coexistence training — the thread is turning field realities into reproducible data and clear decisions.</p>
        <div className="work-grid">
          {CASES.map(c => (
            <button className="case-card" key={c.slug} onClick={() => onOpen(c)}>
              <CaseVisual c={c} />
              <div className="case-meta-strip">{c.meta}</div>
              <div className="case-body">
                <span className={`tag ${catClass(c.cat)}`} style={{ alignSelf: 'flex-start' }}>{c.cat}</span>
                <h3>{c.title}</h3>
                <p className="case-oneliner">{c.oneLiner}</p>
                <div className="tags">{c.tags.slice(0, 4).map(t => <span className="tag" key={t}>{t}</span>)}</div>
                <div className="case-footer"><span className="link-arrow">Read case study →</span></div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ════════════ CASE DETAIL ════════════ */
function CaseDetail({ c, onClose }: { c: CaseStudy; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => { ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, [c])
  return (
    <div className="case-detail" ref={ref}>
      <div className="wrap">
        <button className="cd-close" onClick={onClose}>✕ Close</button>
        <span className="cd-cat">{c.cat}</span>
        <h3 className="cd-title">{c.title}</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', maxWidth: '70ch' }}>{c.oneLiner}</p>
        <div className="tags" style={{ marginTop: 'var(--sp-4)' }}>{c.tags.map(t => <span className="tag" key={t}>{t}</span>)}</div>
        <div className="cd-block"><h4>Context</h4><p>{c.context}</p></div>
        <div className="cd-block"><h4>Role</h4><p>{c.role}</p></div>
        <div className="cd-block"><h4>Approach &amp; Methods</h4><ul>{c.approach.map((a, i) => <li key={i}>{a}</li>)}</ul></div>
        <div className="cd-block"><h4>Deliverables</h4><ul>{c.deliverables.map((d, i) => <li key={i}>{d}</li>)}</ul></div>
        <div className="cd-block"><h4>Results &amp; Impact</h4><ul className="cd-results">{c.results.map((r, i) => <li key={i}>{renderPlaceholders(r)}</li>)}</ul></div>
        <div className="cd-block"><h4>Challenges &amp; Learnings</h4><p>{c.challenges}</p></div>
        <div className="cd-block"><h4>Next Steps</h4><p>{c.nextSteps}</p></div>
      </div>
    </div>
  )
}

/* ════════════ EXPERIENCE ════════════ */
function Experience() {
  return (
    <section className="section section-alt" id="experience">
      <div className="wrap">
        <span className="eyebrow"><span className="dot" />Career</span>
        <h2 className="section-title">Full <em>experience</em></h2>
        <p className="section-intro">{COPY.experienceIntro}</p>
        <div className="timeline">
          {EXPERIENCE.map((r, i) => (
            <div className="tl-item" key={i}>
              <div className="tl-dot" />
              <div className="tl-card">
                <div className="tl-head">
                  <div>
                    <h3>{r.title}</h3>
                    <p className="tl-org">{r.org}</p>
                  </div>
                  <div className="tl-meta">
                    <span className="tl-dates">{r.dates}</span>
                    <span className="tl-loc">{r.location}</span>
                  </div>
                </div>
                <span className={`tag ${r.tag === 'Bioinformatics' || r.tag === 'Genomics' || r.tag === 'ML' ? 'cat-lab' : r.tag === 'Teaching' ? 'cat-field' : 'cat-ai'}`} style={{ alignSelf: 'flex-start' }}>{r.tag}</span>
                <p className="tl-note">{r.note}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ════════════ RECOGNITION ════════════ */
function Recognition() {
  const cols: [string, { title: string; detail: string }[]][] = [
    ['🏆 Awards', AWARDS],
    ['📜 Certifications', CERTIFICATIONS],
    ['🤝 Memberships', MEMBERSHIPS],
    ['🎤 Activities', ACTIVITIES],
  ]
  return (
    <section className="section section-alt" id="recognition">
      <div className="wrap">
        <span className="eyebrow"><span className="dot" />Recognition &amp; involvement</span>
        <h2 className="section-title">Awards, credentials &amp; <em>community</em></h2>
        <p className="section-intro">{COPY.recognitionIntro}</p>
        <div className="rec-grid">
          {cols.map(([heading, items]) => (
            <div className="rec-col" key={heading}>
              <h3>{heading}</h3>
              <ul>
                {items.map((it, i) => (
                  <li key={i}>
                    <strong>{it.title}</strong>
                    <span>{it.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ════════════ ABOUT ════════════ */
function About() {
  return (
    <section className="section" id="about">
      <div className="wrap">
        <span className="eyebrow"><span className="dot" />About</span>
        <h2 className="section-title">Field operations meet <em>data science</em></h2>
        <div className="about-grid">
          <div>
            {/* To use a real photo: drop headshot.jpg into /public, then swap the
                <div className="about-mono"> below for:
                <img className="about-photo" src="/headshot.jpg" alt="Gliday Yuka Luvonga" /> */}
            <div className="about-mono" aria-hidden="true">
              <span className="mono-initials">GYL</span>
              <span className="mono-name">Gliday Yuka Luvonga</span>
              <span className="mono-role">Conservation Technologist · Research Scientist</span>
            </div>
            <div className="about-bio">
              {ABOUT_BIO.map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </div>
          <div>
            <div className="edu-card">
              <h3>Education</h3>
              <div className="edu-list">
                <div><strong>M.Sc. Biotechnology (Hons)</strong> · First Class<br /><span className="sub">Punjabi University Patiala · 2021–2023 · ICCR Scholarship</span></div>
                <div><strong>M.Sc. Zoology (Hons)</strong> · First Class<br /><span className="sub">Guru Nanak Dev University · 2019–2021</span></div>
                <div><strong>B.Sc. Biology (Hons)</strong> · Second Class Upper<br /><span className="sub">Pwani University · 2014–2018 · Dean's Roll of Honour</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ════════════ SKILLS ════════════ */
function Skills() {
  return (
    <section className="section section-alt" id="skills">
      <div className="wrap">
        <span className="eyebrow"><span className="dot" />Skills &amp; tools</span>
        <h2 className="section-title">A <em>lab-to-field</em> toolkit</h2>
        <p className="section-intro">Practical capability deployed in real conservation and research programs.</p>
        <div className="skills-grid">
          {SKILLS.map(s => (
            <div className="skill-group" key={s.group}>
              <h3>{s.group}</h3>
              <div className="tags">{s.items.map(it => <span className="tag" key={it}>{it}</span>)}</div>
            </div>
          ))}
        </div>
        <div className="toolkit-row">
          <span className="toolkit-label">Technical toolkit</span>
          <div className="toolkit-chips">{TOOLKIT.map(t => <span className="toolkit-chip" key={t}>{t}</span>)}</div>
        </div>
      </div>
    </section>
  )
}

/* ════════════ WRITING ════════════ */
function Writing() {
  const pubs: [string, string, string, string][] = [
    ['Journal', 'Carotenoids and Human Health', 'International Journal of Novel Research and Development · Dec 2023 · DOI: 10.1729/Journal.37063', 'http://doi.one/10.1729/Journal.37063'],
    ['Conference', 'Bioactive Elements in Prosopis juliflora', 'Conference presentation · Mar 2023 · impacts on livestock & livelihoods', 'http://dx.doi.org/10.13140/RG.2.2.35970.96962'],
    ['Peer Review', '10+ Open Preprint Reviews', 'PreReview · neuroscience, immunology, cancer biology & microbiology', 'https://prereview.org/profiles/0000-0002-4784-4345'],
    ['Profile', 'ORCID & full record', '0000-0002-4784-4345 · complete and current publication record', 'https://orcid.org/0000-0002-4784-4345'],
  ]
  return (
    <section className="section" id="writing">
      <div className="wrap">
        <span className="eyebrow"><span className="dot" />Research &amp; writing</span>
        <h2 className="section-title">Published &amp; <em>reviewed</em> work</h2>
        <p className="section-intro">{COPY.writingIntro}</p>
        <div className="pub-list">
          {pubs.map(([type, title, desc, url]) => (
            <a className="pub-item" href={url} target="_blank" rel="noopener noreferrer" key={title}>
              <span className="pub-type">{type}</span>
              <div className="pub-content"><h3>{title}</h3><p>{desc}</p></div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ════════════ CONTACT ════════════ */
function Contact() {
  const [note, setNote] = useState('')
  const [sending, setSending] = useState(false)

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    setSending(true); setNote('')
    if (FORMSPREE_ENDPOINT) {
      try {
        const res = await fetch(FORMSPREE_ENDPOINT, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: new FormData(form),
        })
        if (res.ok) { setNote('✅ Thanks! Your message was sent.'); form.reset() }
        else setNote('⚠️ Something went wrong — please email glidayyuka@gmail.com directly.')
      } catch { setNote('⚠️ Network error — please email glidayyuka@gmail.com directly.') }
    } else {
      setTimeout(() => { setNote('✅ Demo mode. Add your Formspree endpoint in App.tsx to send for real.'); form.reset() }, 1000)
    }
    setSending(false)
  }

  return (
    <section className="section section-alt" id="contact">
      <div className="wrap">
        <span className="eyebrow"><span className="dot" />Contact</span>
        <h2 className="section-title">Let's <em>work together</em></h2>
        <p className="section-intro">{COPY.contactIntro}</p>
        <div className="contact-grid">
          <div>
            <div className="contact-detail"><span className="ci">✉</span><div><span className="cl">Email</span><br /><a href="mailto:glidayyuka@gmail.com">glidayyuka@gmail.com</a></div></div>
            <div className="contact-detail"><span className="ci">✆</span><div><span className="cl">Phone</span><br /><span className="cv">+254 718 660 277</span></div></div>
            <div className="contact-detail"><span className="ci">⚲</span><div><span className="cl">Location</span><br /><span className="cv">Nairobi / Tsavo, Kenya</span></div></div>
            <div className="contact-socials">
              <a className="social-link" href="https://www.linkedin.com/in/glidayyuka5a7a14169/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
              <a className="social-link" href="https://orcid.org/0000-0002-4784-4345" target="_blank" rel="noopener noreferrer">ORCID</a>
              <a className="social-link" href="https://prereview.org/profiles/0000-0002-4784-4345" target="_blank" rel="noopener noreferrer">PreReview</a>
            </div>
            <p className="ref-note">References available on request.</p>
          </div>
          <form onSubmit={onSubmit}>
            <div className="fg"><label htmlFor="name">Name</label><input type="text" id="name" name="name" required /></div>
            <div className="fg"><label htmlFor="email">Email</label><input type="email" id="email" name="email" required /></div>
            <div className="fg"><label htmlFor="subject">Subject</label><input type="text" id="subject" name="subject" /></div>
            <div className="fg"><label htmlFor="message">Message</label><textarea id="message" name="message" rows={5} required /></div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={sending}>
              {sending ? 'Sending…' : 'Send message →'}
            </button>
            <p className="form-note" style={{ color: 'var(--accent)' }}>{note}</p>
          </form>
        </div>
      </div>
    </section>
  )
}

/* ════════════ FOOTER ════════════ */
function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="footer-inner">
          <span className="footer-name">Gliday Yuka Luvonga</span>
          <div className="footer-status"><span className="pulse" /> Available for collaborations &amp; consulting</div>
        </div>
        <p className="footer-copy">© 2026 Gliday Yuka Luvonga · Wildlife Survey Technology &amp; Research · Built with field-science clarity.</p>
      </div>
    </footer>
  )
}

/* ════════════ PRELOADER ════════════ */
function Preloader({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(0)
  const [done, setDone] = useState(false)
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dur = reduce ? 200 : 1900
    let raf = 0, start = 0
    const tick = (t: number) => {
      if (!start) start = t
      const p = Math.min((t - start) / dur, 1)
      setN(Math.floor(p * 100))
      if (p < 1) raf = requestAnimationFrame(tick)
      else { setDone(true); setTimeout(onDone, 650) }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [onDone])
  return (
    <div className={`preloader${done ? ' done' : ''}`}>
      <div className="pre-top">Gliday Yuka Luvonga <b>· Conservation Technologist</b></div>
      <div className="pre-count">{String(n).padStart(3, '0')}<span>%</span></div>
      <div className="pre-bar"><i style={{ transform: `scaleX(${n / 100})` }} /></div>
    </div>
  )
}

/* ════════════ MARQUEE ════════════ */
function Marquee() {
  const items = ['Wildlife Survey Technology', 'AI-Enabled Monitoring', 'Bioinformatics', 'Conservation Data Systems', 'Training & M&E', 'Reproducible Science']
  const full = [...items, ...items]
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {full.map((t, i) => <span className="marquee-item" key={i}>{t}</span>)}
      </div>
    </div>
  )
}

/* ════════════ PAGES ════════════ */
function HomePage() {
  return (
    <>
      <Hero />
      <Proof />
      <Services />
      <Impact />
      <Marquee />
    </>
  )
}

function WorkPage() {
  const [activeCase, setActiveCase] = useState<CaseStudy | null>(null)
  return (
    <div className="subpage">
      <Work onOpen={setActiveCase} />
      {activeCase && <CaseDetail c={activeCase} onClose={() => setActiveCase(null)} />}
    </div>
  )
}

const ExperiencePage = () => <div className="subpage"><Experience /></div>
const AboutPage = () => <div className="subpage"><About /><Recognition /></div>
const SkillsPage = () => <div className="subpage"><Skills /></div>
const WritingPage = () => <div className="subpage"><Writing /></div>
const ContactPage = () => <div className="subpage"><Contact /></div>

/* Per-route effects: scroll to top + (re)wire the scroll-reveal animation. */
function RouteEffects() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
    const sel = '.section-title, .section-intro, .do-card, .case-card, .skill-group, .tl-item, .rec-col, .pub-item, .proof-item, .impact-item'
    const els = Array.from(document.querySelectorAll<HTMLElement>(sel))
    if (!els.length) return
    document.documentElement.classList.add('reveal-ready')
    els.forEach(el => {
      el.setAttribute('data-reveal', '')
      const parent = el.parentElement
      if (parent) {
        const idx = Array.from(parent.children).indexOf(el)
        el.style.transitionDelay = `${Math.min(idx, 6) * 70}ms`
      }
    })
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); obs.unobserve(e.target) }
      })
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' })
    els.forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [pathname])
  return null
}

/* ════════════ APP ════════════ */
export default function App() {
  const [theme, setTheme] = useState<string>(() => localStorage.getItem('theme') || 'dark')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  return (
    <>
      {loading && <Preloader onDone={() => setLoading(false)} />}
      <a href="#main" className="skip-link">Skip to content</a>
      <Navbar theme={theme} toggleTheme={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))} />
      <RouteEffects />
      <main id="main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/work" element={<WorkPage />} />
          <Route path="/experience" element={<ExperiencePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/skills" element={<SkillsPage />} />
          <Route path="/writing" element={<WritingPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
