// Builds the backdrop SVG for a given share of the 5-hour limit (0 to 100).
// Earth sits lower-left; the comet comes in from the upper-right.
// Below 100 the comet closes in; at 100 Earth is shattered.

const W = 1600
const H = 900
const EARTH = { x: 280, y: 680, r: 175 }
const START = { x: 1390, y: 150 }

// Unit vector from Earth back toward where the comet starts.
const DX = START.x - EARTH.x
const DY = START.y - EARTH.y
const LEN = Math.hypot(DX, DY)
const UX = DX / LEN
const UY = DY / LEN
const IMPACT = { x: EARTH.x + UX * (EARTH.r - 6), y: EARTH.y + UY * (EARTH.r - 6) }
const TAIL_ANGLE = (Math.atan2(UY, UX) * 180) / Math.PI

import { COSMOS_CSS, COSMOS_DEFS, COSMOS_FAR, COSMOS_NEAR, VIGNETTE, satellite } from './cosmos'

const f = (n: number) => n.toFixed(1)

// Seeded random so nothing jumps between redraws.
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

// A star layer drawn twice side by side so it can scroll forever.
function starLayer(seed: number, count: number, size: [number, number], cls: string): string {
  const r = rng(seed)
  const dots: string[] = []
  for (let i = 0; i < count; i++) {
    const x = r() * W
    const y = r() * H
    const s = size[0] + r() * (size[1] - size[0])
    const tw = i % 6 === 0 ? ` class="tw tw${i % 3}"` : ''
    dots.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(s)}" opacity="${(0.35 + r() * 0.6).toFixed(2)}"${tw}/>`)
  }
  const one = dots.join('')
  return `<g class="${cls}" fill="#e8eeff">${one}<g transform="translate(${-W} 0)">${one}</g><g transform="translate(0 ${H})">${one}</g><g transform="translate(${-W} ${H})">${one}</g></g>`
}

const STARS = starLayer(7, 55, [0.5, 0.9], 'par1') + starLayer(19, 28, [1, 1.6], 'par2') + starLayer(31, 10, [1.8, 2.4], 'par3')

// Land masses, drawn on a 2r-wide strip that scrolls across the globe.
const LAND = `
<path d="M-60 -95 C-20 -125 40 -115 62 -72 C82 -40 52 -10 22 0 C2 12 -10 42 -42 52 C-72 58 -92 22 -88 -20 C-84 -52 -82 -78 -60 -95Z"/>
<path d="M72 22 C102 12 142 32 152 72 C162 112 122 142 92 132 C62 122 52 82 72 22Z"/>
<path d="M-145 30 C-124 20 -104 42 -108 72 C-112 98 -138 102 -153 82 C-164 62 -159 40 -145 30Z"/>
<path d="M-22 -165 C10 -175 52 -165 62 -150 C42 -142 0 -144 -22 -165Z"/>
<path d="M120 -120 C140 -128 160 -112 150 -96 C140 -84 118 -96 120 -120Z"/>`

const CLOUDS = `
<path d="M-150 -48 C-120 -58 -90 -50 -60 -58"/>
<path d="M-20 -66 C10 -74 40 -62 70 -70"/>
<path d="M100 -60 C120 -66 140 -60 160 -66"/>
<path d="M-160 56 C-130 48 -100 62 -70 56"/>
<path d="M-30 64 C0 56 30 70 60 62"/>
<path d="M95 70 C115 64 135 74 155 68"/>
<path d="M-100 118 C-75 112 -50 122 -25 116"/>
<path d="M-50 -122 C-25 -130 10 -124 40 -130"/>
<path d="M-120 -5 C-105 -10 -90 -4 -75 -8"/>
<path d="M30 10 C50 4 70 12 90 6"/>`

// City lights for the night side.
const CITIES = (() => {
  const r = rng(53)
  const out: string[] = []
  for (let i = 0; i < 24; i++) {
    out.push(`<circle cx="${f(-170 + r() * 340)}" cy="${f(-140 + r() * 280)}" r="${f(0.8 + r() * 1.4)}"/>`)
  }
  return out.join('')
})()

function defs(): string {
  return `<defs>
  <radialGradient id="neb1" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#5b2a86" stop-opacity="0.5"/><stop offset="1" stop-color="#5b2a86" stop-opacity="0"/></radialGradient>
  <radialGradient id="neb2" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#1d6f8a" stop-opacity="0.4"/><stop offset="1" stop-color="#1d6f8a" stop-opacity="0"/></radialGradient>
  <radialGradient id="neb3" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#8a2a4a" stop-opacity="0.28"/><stop offset="1" stop-color="#8a2a4a" stop-opacity="0"/></radialGradient>
  <radialGradient id="ocean" cx="0.68" cy="0.3" r="0.85"><stop offset="0" stop-color="#6cc0f5"/><stop offset="0.35" stop-color="#2a78bf"/><stop offset="0.75" stop-color="#123f74"/><stop offset="1" stop-color="#071a33"/></radialGradient>
  <radialGradient id="shade" cx="0.72" cy="0.26" r="1.05"><stop offset="0.38" stop-color="#000" stop-opacity="0"/><stop offset="0.7" stop-color="#01030a" stop-opacity="0.55"/><stop offset="1" stop-color="#01030a" stop-opacity="0.96"/></radialGradient>
  <radialGradient id="nightMask" cx="0.72" cy="0.26" r="1.05"><stop offset="0.55" stop-color="#fff" stop-opacity="0"/><stop offset="0.85" stop-color="#fff" stop-opacity="1"/></radialGradient>
  <mask id="nightOnly"><circle r="${EARTH.r}" fill="url(#nightMask)"/></mask>
  <radialGradient id="spec" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffffff" stop-opacity="0.55"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
  <radialGradient id="limb" cx="0.5" cy="0.5" r="0.5"><stop offset="0.8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.5"/></radialGradient>
  <radialGradient id="atmo" cx="0.5" cy="0.5" r="0.5"><stop offset="0.86" stop-color="#7cc4ff" stop-opacity="0"/><stop offset="0.91" stop-color="#8fd0ff" stop-opacity="0.6"/><stop offset="1" stop-color="#5aa8ff" stop-opacity="0"/></radialGradient>
  <linearGradient id="rim" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6ff" stop-opacity="0.9"/><stop offset="0.5" stop-color="#bfe6ff" stop-opacity="0"/></linearGradient>
  <radialGradient id="heat" cx="0.5" cy="0.5" r="0.5"><stop offset="0.72" stop-color="#ff6a2b" stop-opacity="0"/><stop offset="0.88" stop-color="#ff6a2b" stop-opacity="0.75"/><stop offset="1" stop-color="#ff3b1f" stop-opacity="0"/></radialGradient>
  <radialGradient id="dread" cx="0.17" cy="0.76" r="0.7"><stop offset="0" stop-color="#ff4a1c" stop-opacity="0.38"/><stop offset="1" stop-color="#ff4a1c" stop-opacity="0"/></radialGradient>
  <linearGradient id="ion" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#eafcff" stop-opacity="0.95"/><stop offset="0.2" stop-color="#8fe3ff" stop-opacity="0.6"/><stop offset="1" stop-color="#3a7dff" stop-opacity="0"/></linearGradient>
  <linearGradient id="dust" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe2b0" stop-opacity="0.7"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></linearGradient>
  <radialGradient id="coma" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffffff"/><stop offset="0.25" stop-color="#d4f6ff" stop-opacity="0.9"/><stop offset="1" stop-color="#5fc8ff" stop-opacity="0"/></radialGradient>
  <radialGradient id="nucleus" cx="0.35" cy="0.35" r="0.7"><stop offset="0" stop-color="#ffffff"/><stop offset="0.5" stop-color="#cfefff"/><stop offset="1" stop-color="#6aa8d8"/></radialGradient>
  <radialGradient id="core" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff3c4"/><stop offset="0.35" stop-color="#ffb347" stop-opacity="0.9"/><stop offset="0.7" stop-color="#ff4d1a" stop-opacity="0.45"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>
  <radialGradient id="magma" cx="0.62" cy="0.32" r="0.8"><stop offset="0" stop-color="#fff0b0"/><stop offset="0.4" stop-color="#ff9a2e"/><stop offset="1" stop-color="#7a1a05"/></radialGradient>
  <radialGradient id="bloom" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff6dc" stop-opacity="0.9"/><stop offset="1" stop-color="#ffb066" stop-opacity="0"/></radialGradient>
  <radialGradient id="moonG" cx="0.7" cy="0.3" r="0.9"><stop offset="0" stop-color="#e2e4ea"/><stop offset="0.6" stop-color="#9a9ea9"/><stop offset="1" stop-color="#2a2c33"/></radialGradient>
  <clipPath id="globe"><circle cx="0" cy="0" r="${EARTH.r}"/></clipPath>
</defs>`
}

function style(tail: number, shardKeys: string): string {
  return `<style>
  .tw { animation: twinkle 7s ease-in-out infinite; }
  .tw1 { animation-duration: 9s; animation-delay: -3s; }
  .tw2 { animation-duration: 12s; animation-delay: -6s; }
  @keyframes twinkle { 0%, 100% { opacity: 0.9; } 50% { opacity: 0.3; } }
  .par1 { animation: par 260s linear infinite; }
  .par2 { animation: par 140s linear infinite; }
  .par3 { animation: par 80s linear infinite; }
  @keyframes par { from { transform: translate(0, 0); } to { transform: translate(${W}px, ${-H}px); } }
  .cruise { animation: cruise 7s ease-in-out infinite alternate; }
  @keyframes cruise { from { transform: translate(${f(UX * 22)}px, ${f(UY * 22)}px); } to { transform: translate(${f(-UX * 22)}px, ${f(-UY * 22)}px); } }
  .tumble { animation: tumble 9s linear infinite; }
  @keyframes tumble { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  .zip { animation: zip 1.6s linear infinite; }
  @keyframes zip { from { transform: translateX(0); opacity: 0.8; } to { transform: translateX(${f(tail * 0.8)}px); opacity: 0; } }
  .neb { animation: neb 60s ease-in-out infinite alternate; }
  @keyframes neb { from { transform: translate(0, 0); } to { transform: translate(40px, -18px); } }
  .spin { animation: spin 120s linear infinite; }
  @keyframes spin { from { transform: translateX(-${EARTH.r * 2}px); } to { transform: translateX(0); } }
  .drift { animation: spin 70s linear infinite; }
  .bob { animation: bob 14s ease-in-out infinite alternate; }
  @keyframes bob { from { transform: translateY(-4px); } to { transform: translateY(4px); } }
  .orbit { animation: orbit 50s ease-in-out infinite alternate; }
  @keyframes orbit { from { transform: translate(0, 0) scale(1); } to { transform: translate(60px, 24px) scale(0.85); } }
  .wobble { animation: wobble 3.5s ease-in-out infinite alternate; }
  @keyframes wobble { from { transform: translate(-1.5px, 1px); } to { transform: translate(1.5px, -1px); } }
  .glow { animation: glow 4s ease-in-out infinite; }
  @keyframes glow { 0%, 100% { opacity: 0.8; } 50% { opacity: 1; } }
  .sway { transform-origin: 0 0; animation: sway 6s ease-in-out infinite alternate; }
  @keyframes sway { from { transform: rotate(-2deg) scaleY(0.95); } to { transform: rotate(2deg) scaleY(1.05); } }
  .flow { animation: flow 3s linear infinite; }
  @keyframes flow { from { transform: translateX(0); opacity: 0.9; } to { transform: translateX(${f(tail)}px); opacity: 0; } }
  .bloom { opacity: 0; animation: bloom 5s ease-out 1 forwards; }
  @keyframes bloom { 0% { opacity: 0; } 20% { opacity: 0.8; } 100% { opacity: 0; } }
  .wave { transform-box: fill-box; transform-origin: center; opacity: 0.2; animation: wave 9s ease-out 1 forwards; }
  @keyframes wave { from { transform: scale(0.3); opacity: 0.55; } to { transform: scale(1); opacity: 0.2; } }
  .ring { transform-box: fill-box; transform-origin: center; animation: ringSpin 90s linear infinite; }
  @keyframes ringSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  ${shardKeys}
</style>`
}

function earth(p: number): string {
  const heat = Math.max(0, (p - 70) / 30)
  const R = EARTH.r
  const hx = f(UX * R * 0.72)
  const hy = f(UY * R * 0.72)
  return `<g class="bob"><g transform="translate(${EARTH.x} ${EARTH.y})">
    <circle r="${R * 1.16}" fill="url(#atmo)"/>
    <g transform="rotate(-23)">
      <g clip-path="url(#globe)">
        <circle r="${R}" fill="url(#ocean)"/>
        <g class="spin" fill="#3f8a4a">${LAND}<g transform="translate(${R * 2} 0)">${LAND}</g></g>
        <g transform="translate(-5 6)"><g class="drift" fill="none" stroke="#000" stroke-width="9" stroke-linecap="round" opacity="0.15">${CLOUDS}<g transform="translate(${R * 2} 0)">${CLOUDS}</g></g></g>
        <g class="drift" fill="none" stroke="#f4f8ff" stroke-width="9" stroke-linecap="round" opacity="0.55">${CLOUDS}<g transform="translate(${R * 2} 0)">${CLOUDS}</g></g>
        <circle r="${R}" fill="url(#shade)"/>
        <g mask="url(#nightOnly)" fill="#ffc46b" opacity="0.85">${CITIES}</g>
        ${heat > 0 ? `<circle cx="${hx}" cy="${hy}" r="${f(R * 0.9)}" fill="#ff7a3a" opacity="${(heat * 0.4).toFixed(2)}" class="glow"/>` : ''}
        <circle r="${R}" fill="url(#limb)"/>
      </g>
      <ellipse cx="${f(R * 0.32)}" cy="${f(-R * 0.42)}" rx="${f(R * 0.32)}" ry="${f(R * 0.2)}" fill="url(#spec)" transform="rotate(-30 ${f(R * 0.32)} ${f(-R * 0.42)})"/>
    </g>
    <circle r="${R - 1}" fill="none" stroke="url(#rim)" stroke-width="1.5" opacity="0.7"/>
    ${heat > 0 ? `<circle r="${R * 1.2}" fill="url(#heat)" opacity="${heat.toFixed(2)}" class="glow"/>` : ''}
  </g></g>
  <g transform="translate(${EARTH.x + 330} ${EARTH.y - 250})"><g class="orbit">
    <circle r="24" fill="url(#moonG)"/>
    <circle cx="5" cy="-6" r="4" fill="#888c96" opacity="0.6"/><circle cx="-7" cy="5" r="3" fill="#6f737c" opacity="0.6"/><circle cx="-2" cy="-12" r="2" fill="#888c96" opacity="0.6"/>
  </g></g>`
}

function comet(p: number): { svg: string; tail: number } {
  const t = p / 100
  const x = START.x + (IMPACT.x - START.x) * t
  const y = START.y + (IMPACT.y - START.y) * t
  // Perspective: it grows faster the closer it gets.
  const k = 0.35 + 0.65 * t ** 1.4
  const head = 18 * k + 4
  const tail = 220 + 420 * k
  const w = head
  const r = rng(91)
  const particles: string[] = []
  for (let i = 0; i < 14; i++) {
    const py = (r() - 0.5) * w * 3.2
    const pr = 0.8 + r() * 2.2
    const dur = 2.2 + r() * 2.4
    const del = -r() * dur
    const col = i % 3 === 0 ? '#ffd9a0' : '#bff0ff'
    particles.push(`<circle class="flow" cy="${f(py)}" r="${f(pr)}" fill="${col}" style="animation-duration:${dur.toFixed(2)}s;animation-delay:${del.toFixed(2)}s"/>`)
  }
  // Speed lines peeling off the head.
  const streaks: string[] = []
  for (let i = 0; i < 5; i++) {
    const sy = (r() - 0.5) * w * 5
    const len = 20 + r() * 40
    streaks.push(`<rect class="zip" x="${f(head * 1.5)}" y="${f(sy)}" width="${f(len)}" height="1.4" fill="#d8f6ff" style="animation-delay:${(-r() * 1.6).toFixed(2)}s"/>`)
  }
  const svg = `<g transform="translate(${f(x)} ${f(y)})"><g class="cruise"><g class="wobble"><g transform="rotate(${f(TAIL_ANGLE)})">
    <g class="sway">
      <path d="M0 ${f(-w * 0.5)} Q ${f(tail * 0.45)} ${f(w * 0.9)} ${f(tail * 0.85)} ${f(w * 4.4)} L ${f(tail * 0.78)} ${f(w * 5.4)} Q ${f(tail * 0.35)} ${f(w * 2)} 0 ${f(w * 0.5)} Z" fill="url(#dust)"/>
      <path class="glow" d="M0 ${f(-w * 0.8)} Q ${f(tail * 0.45)} ${f(-w * 2.4)} ${f(tail)} ${f(-w * 3.2)} L ${f(tail)} ${f(w * 3.2)} Q ${f(tail * 0.45)} ${f(w * 2.4)} 0 ${f(w * 0.8)} Z" fill="url(#ion)"/>
      <path d="M0 ${f(-w * 0.25)} L ${f(tail * 1.1)} ${f(-w * 0.6)} L ${f(tail * 1.1)} ${f(w * 0.6)} L 0 ${f(w * 0.25)} Z" fill="url(#ion)" opacity="0.8"/>
      ${particles.join('')}
    </g>
    <circle r="${f(head * 3.2)}" fill="url(#coma)" opacity="0.55" class="glow"/>
    <circle r="${f(head * 1.8)}" fill="url(#coma)"/>
    <circle r="${f(head * 0.6)}" fill="url(#nucleus)"/>
    <g class="tumble"><path d="M${f(-head * 0.5)} ${f(-head * 0.2)} L${f(-head * 0.1)} ${f(-head * 0.55)} L${f(head * 0.45)} ${f(-head * 0.3)} L${f(head * 0.5)} ${f(head * 0.25)} L${f(0)} ${f(head * 0.55)} L${f(-head * 0.45)} ${f(head * 0.3)} Z" fill="#9ccfe8" opacity="0.55"/></g>
    ${streaks.join('')}
  </g></g></g></g>`
  return { svg, tail }
}

// Shattered Earth: jagged chunks, each extruded so it has a lit face and a
// dark side, like a broken slab of crust.
type Shard = { lit: string; side: string; dx: number; dy: number; rot: number; cx: number; cy: number; size: number; seed: number }
const SHARDS: Shard[] = [
  { cx: 10, cy: -110, size: 50, dx: -50, dy: -70, rot: -28, lit: '#3f8a4a', side: '#1d4524', seed: 1 },
  { cx: 105, cy: -50, size: 46, dx: 80, dy: -40, rot: 32, lit: '#2a78bf', side: '#0f3460', seed: 2 },
  { cx: -95, cy: -60, size: 44, dx: -90, dy: -40, rot: -18, lit: '#2a78bf', side: '#0f3460', seed: 3 },
  { cx: -105, cy: 50, size: 48, dx: -100, dy: 40, rot: 24, lit: '#3f8a4a', side: '#1d4524', seed: 4 },
  { cx: 95, cy: 75, size: 50, dx: 70, dy: 60, rot: -36, lit: '#2a78bf', side: '#0f3460', seed: 5 },
  { cx: -5, cy: 130, size: 40, dx: 10, dy: 90, rot: 16, lit: '#3f8a4a', side: '#1d4524', seed: 6 },
  { cx: 30, cy: 0, size: 32, dx: 40, dy: -10, rot: 50, lit: '#c9b27a', side: '#5e4f2c', seed: 7 },
  { cx: -50, cy: -10, size: 26, dx: -30, dy: 20, rot: -40, lit: '#3f8a4a', side: '#1d4524', seed: 8 },
]

function jagged(sh: Shard, ox: number, oy: number, k = 1): string {
  const r = rng(sh.seed * 97)
  const n = 7
  const pts: string[] = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r() * 0.5
    const d = sh.size * (0.55 + r() * 0.5) * k
    pts.push(`${f(sh.cx + ox + Math.cos(a) * d)} ${f(sh.cy + oy + Math.sin(a) * d)}`)
  }
  return `M${pts.join(' L')} Z`
}

function destroyed(): { svg: string; keys: string } {
  const r = rng(11)
  const debris: string[] = []
  for (let i = 0; i < 80; i++) {
    const a = r() * Math.PI * 2
    const d = 120 + r() * 440
    const s = 1 + r() * 4
    debris.push(`<circle cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d * 0.6)}" r="${f(s)}" fill="${i % 3 === 0 ? '#ff9a4a' : '#8a7a6a'}" opacity="${(0.4 + r() * 0.5).toFixed(2)}"/>`)
  }
  const keys: string[] = []
  const shards = SHARDS.map((s, i) => {
    keys.push(`.sh${i} { transform-box: fill-box; transform-origin: center; animation: sh${i} ${24 + i * 3}s ease-in-out infinite alternate; }
  @keyframes sh${i} { from { transform: translate(0, 0) rotate(0deg); } to { transform: translate(${s.dx * 0.5}px, ${s.dy * 0.5}px) rotate(${s.rot}deg); } }`)
    return `<g transform="translate(${f(s.dx * 1.3)} ${f(s.dy * 1.3)})"><g class="sh${i}">
      <path d="${jagged(s, -9, 10)}" fill="${s.side}" stroke="#ff5a1a" stroke-width="2" stroke-linejoin="round"/>
      <path d="${jagged(s, -4.5, 5)}" fill="${s.side}"/>
      <path d="${jagged(s, 0, 0)}" fill="${s.lit}" stroke="#ff9a3a" stroke-width="2" stroke-linejoin="round"/>
      <path d="${jagged(s, 5, -5, 0.55)}" fill="#ffffff" opacity="0.1"/>
    </g></g>`
  }).join('')
  const svg = `<g transform="translate(${EARTH.x} ${EARTH.y})">
    <circle r="540" fill="none" stroke="#ffb27a" stroke-width="3" class="wave"/>
    <g transform="scale(1 0.32) rotate(-18)"><circle r="330" fill="none" stroke="#ff9a4a" stroke-width="10" stroke-dasharray="4 18 40 12" opacity="0.45" class="ring"/></g>
    <circle r="280" fill="url(#core)" class="glow"/>
    ${debris.join('')}
    <circle r="62" fill="url(#magma)" class="glow"/>
    ${shards}
    <circle r="720" fill="url(#bloom)" class="bloom"/>
  </g>`
  return { svg, keys: keys.join('\n  ') }
}

// The app starts the pixel shader a moment after the scene first shows. Until
// then the scene pixelates itself with an SVG filter: the same 4-point blocks
// and a punchier colour, so the first seconds already look like pixel art.
// The filter drops away once the shader has surely taken over, since running it
// every frame would cost more than the shader does.
const WARMUP_FILTER = `<filter id="pixelate" x="0" y="0" width="${W}" height="${H}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
  <feColorMatrix type="saturate" values="1.35"/>
  <feComponentTransfer result="punchy"><feFuncR type="linear" slope="1.25" intercept="-0.12"/><feFuncG type="linear" slope="1.25" intercept="-0.12"/><feFuncB type="linear" slope="1.25" intercept="-0.12"/></feComponentTransfer>
  <feFlood x="2" y="2" width="1" height="1" flood-color="#ffffff"/>
  <feComposite width="4" height="4"/>
  <feTile result="grid"/>
  <feComposite in="punchy" in2="grid" operator="in"/>
  <feMorphology operator="dilate" radius="2"/>
</filter>`

const WARMUP_CSS = `.warmup { filter: url(#pixelate); animation: warmup 7s linear 1 forwards; }
  @keyframes warmup { 0%, 99% { filter: url(#pixelate); } 100% { filter: none; } }`

export function buildScene(percent: number): string {
  const p = Math.max(0, Math.min(100, percent))
  const isGone = p >= 100
  const dread = Math.max(0, (p - 60) / 40)
  let body: string
  let css: string
  if (isGone) {
    const d = destroyed()
    body = d.svg
    css = style(300, d.keys)
  } else {
    const c = comet(p)
    body = `${satellite(EARTH.x, EARTH.y, 'back')}${earth(p)}${satellite(EARTH.x, EARTH.y, 'front')}${c.svg}`
    css = style(c.tail, '')
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
${defs().replace('</defs>', `${COSMOS_DEFS}\n${WARMUP_FILTER}\n</defs>`)}
${css.replace('</style>', `${COSMOS_CSS}\n${WARMUP_CSS}\n</style>`)}
<g class="warmup">
<rect width="${W}" height="${H}" fill="#03050f"/>
<g class="neb">
<ellipse cx="1180" cy="250" rx="540" ry="300" fill="url(#neb1)"/>
<ellipse cx="520" cy="170" rx="420" ry="240" fill="url(#neb2)"/>
<ellipse cx="900" cy="700" rx="480" ry="220" fill="url(#neb3)"/>
</g>
${COSMOS_FAR}
${STARS}
${COSMOS_NEAR}
<svg viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="xMinYMax meet">
${body}
</svg>
<rect width="${W}" height="${H}" fill="url(#dread)" opacity="${(isGone ? 1 : dread).toFixed(2)}"/>
${VIGNETTE}
</g>
</svg>`
}
