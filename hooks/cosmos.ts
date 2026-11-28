// The living background: a sun with planets circling it on full orbits, an asteroid belt,
// a distant galaxy, sparkling stars and the odd shooting star. Coordinates are
// in the 1600 x 900 root viewBox.

const f = (n: number) => n.toFixed(1)

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

const SUN = { x: 1170, y: 215, r: 46 }
const SQUISH = 0.36 // orbits are ellipses seen at an angle

export const COSMOS_DEFS = `
  <radialGradient id="sunCore" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff6c0"/><stop offset="0.35" stop-color="#ffd23f"/><stop offset="0.75" stop-color="#ff9a1f"/><stop offset="1" stop-color="#ff6a1f"/></radialGradient>
  <radialGradient id="corona" cx="0.5" cy="0.5" r="0.5"><stop offset="0.3" stop-color="#ffcf6b" stop-opacity="0.55"/><stop offset="0.6" stop-color="#ff8a3d" stop-opacity="0.18"/><stop offset="1" stop-color="#ff6a2b" stop-opacity="0"/></radialGradient>
  <radialGradient id="ray" cx="0" cy="0.5" r="1"><stop offset="0" stop-color="#ffe9b0" stop-opacity="0.16"/><stop offset="0.6" stop-color="#ffe9b0" stop-opacity="0.04"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></radialGradient>
  <radialGradient id="jup" cx="0.7" cy="0.3" r="0.9"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="0.6" stop-color="#000" stop-opacity="0.25"/><stop offset="1" stop-color="#000" stop-opacity="0.85"/></radialGradient>
  <radialGradient id="mars" cx="0.7" cy="0.3" r="0.9"><stop offset="0" stop-color="#ff9a6a"/><stop offset="0.55" stop-color="#c2452a"/><stop offset="1" stop-color="#3a1008"/></radialGradient>
  <radialGradient id="ice" cx="0.7" cy="0.3" r="0.9"><stop offset="0" stop-color="#b8f2ff"/><stop offset="0.55" stop-color="#4fb0d0"/><stop offset="1" stop-color="#0e2d3d"/></radialGradient>
  <radialGradient id="sat" cx="0.7" cy="0.3" r="0.9"><stop offset="0" stop-color="#fff0c8"/><stop offset="0.55" stop-color="#d6b46e"/><stop offset="1" stop-color="#3d2c12"/></radialGradient>
  <radialGradient id="venus" cx="0.7" cy="0.3" r="0.9"><stop offset="0" stop-color="#fff6d8"/><stop offset="0.55" stop-color="#e2c27a"/><stop offset="1" stop-color="#4a3714"/></radialGradient>
  <linearGradient id="ringG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9a76a" stop-opacity="0.2"/><stop offset="0.3" stop-color="#f2dca6" stop-opacity="0.85"/><stop offset="0.5" stop-color="#b8935a" stop-opacity="0.5"/><stop offset="0.7" stop-color="#f2dca6" stop-opacity="0.85"/><stop offset="1" stop-color="#c9a76a" stop-opacity="0.2"/></linearGradient>
  <radialGradient id="gal" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff4e0" stop-opacity="0.9"/><stop offset="0.25" stop-color="#d9b8ff" stop-opacity="0.45"/><stop offset="1" stop-color="#6a4ccf" stop-opacity="0"/></radialGradient>
  <radialGradient id="milky" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#c8d4ff" stop-opacity="0.13"/><stop offset="0.5" stop-color="#a9b8ff" stop-opacity="0.05"/><stop offset="1" stop-color="#9fb4ff" stop-opacity="0"/></radialGradient>
  <linearGradient id="streak" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="1" stop-color="#9fd8ff" stop-opacity="0"/></linearGradient>
  <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></radialGradient>
  <radialGradient id="neb4" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#2a8a7a" stop-opacity="0.3"/><stop offset="1" stop-color="#2a8a7a" stop-opacity="0"/></radialGradient>
  <clipPath id="jupClip"><circle r="46"/></clipPath>
  <clipPath id="upperHalf"><rect x="-2000" y="-2000" width="4000" height="2000"/></clipPath>
  <clipPath id="lowerHalf"><rect x="-2000" y="0" width="4000" height="2000"/></clipPath>`

type Planet = { id: string; orbit: number; start: number; dur: number; scale: number; body: string }

// Each planet circles the sun the whole way round. Its body is drawn at its
// own size and scaled to fit the smaller system.
const PLANETS: Planet[] = [
  { id: 'pVen', orbit: 95, start: 40, dur: 36, scale: 0.8, body: '<circle r="9" fill="url(#venus)"/>' },
  { id: 'pMar', orbit: 150, start: 200, dur: 58, scale: 0.65, body: '<circle r="13" fill="url(#mars)"/><circle cx="-3" cy="-9" r="3.5" fill="#fff" opacity="0.7"/>' },
  {
    id: 'pJup', orbit: 290, start: 120, dur: 110, scale: 0.58,
    body: `<g clip-path="url(#jupClip)"><circle r="46" fill="#d9a066"/>
      <g class="bands">${[-34, -20, -8, 6, 18, 30].map((y, i) => `<rect x="-140" y="${y}" width="280" height="${i % 2 ? 6 : 9}" fill="${['#b06a3a', '#f0d2a0', '#9a5a32', '#e8c08a', '#a4643a', '#f3dcb0'][i]}" opacity="0.85"/>`).join('')}
      <ellipse cx="14" cy="16" rx="10" ry="6" fill="#c0482a"/><ellipse cx="154" cy="16" rx="10" ry="6" fill="#c0482a"/></g>
      <circle r="46" fill="url(#jup)"/></g>`,
  },
  {
    id: 'pSat', orbit: 390, start: 300, dur: 150, scale: 0.6,
    body: `<g transform="rotate(-16)">
      <ellipse rx="74" ry="17" fill="none" stroke="url(#ringG)" stroke-width="10"/>
      <ellipse rx="58" ry="13" fill="none" stroke="#e8d3a0" stroke-width="3" opacity="0.5"/>
      <circle r="32" fill="url(#sat)"/>
      <path d="M-74 0 A74 17 0 0 0 74 0" fill="none" stroke="url(#ringG)" stroke-width="10"/>
      <path d="M-58 0 A58 13 0 0 0 58 0" fill="none" stroke="#e8d3a0" stroke-width="3" opacity="0.5"/></g>`,
  },
  { id: 'pIce', orbit: 490, start: 160, dur: 200, scale: 0.85, body: '<circle r="11" fill="url(#ice)"/><ellipse rx="19" ry="3" fill="none" stroke="#9fe0f0" stroke-width="1" opacity="0.5" transform="rotate(70)"/>' },
]

const ORBIT_RADII = [95, 150, 290, 390, 490]

// The orbit turns in a tilted plane; the planet inside it turns back by the
// same angle and undoes the tilt, so it travels the ellipse without bending.
function planetHalf(p: Planet, half: 'back' | 'front'): string {
  const clip = half === 'back' ? 'upperHalf' : 'lowerHalf'
  return `<g transform="translate(${SUN.x} ${SUN.y}) scale(1 ${SQUISH})" clip-path="url(#${clip})">
    <g class="${p.id}" transform="rotate(${p.start})"><g transform="translate(${p.orbit} 0)">
      <g class="${p.id}c" transform="rotate(${-p.start})"><g transform="scale(${f(p.scale)} ${f(p.scale / SQUISH)})">${p.body}</g></g>
    </g></g></g>`
}

function planets(): { back: string; front: string; css: string } {
  const css = PLANETS.map(p => `.${p.id} { animation: ${p.id} ${p.dur}s linear infinite; }
  .${p.id}c { animation: ${p.id}c ${p.dur}s linear infinite; }
  @keyframes ${p.id} { from { transform: rotate(${p.start}deg); } to { transform: rotate(${p.start + 360}deg); } }
  @keyframes ${p.id}c { from { transform: rotate(${-p.start}deg); } to { transform: rotate(${-p.start - 360}deg); } }`).join('\n  ')
  return {
    back: PLANETS.map(p => planetHalf(p, 'back')).join(''),
    front: PLANETS.map(p => planetHalf(p, 'front')).join(''),
    css,
  }
}

function orbits(): string {
  return ORBIT_RADII
    .map(r => `<ellipse cx="${SUN.x}" cy="${SUN.y}" rx="${r}" ry="${f(r * SQUISH)}" fill="none" stroke="#9fb4ff" stroke-width="1" stroke-dasharray="3 6" opacity="0.4"/>`)
    .join('')
}

function belt(): string {
  const r = rng(77)
  const rocks: string[] = []
  for (let i = 0; i < 120; i++) {
    const a = r() * Math.PI * 2
    const d = 200 + r() * 45
    rocks.push(`<circle cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d)}" r="${f(0.8 + r() * 1.4)}" fill="${i % 4 ? '#8d8a96' : '#c4a27a'}" opacity="${(0.35 + r() * 0.5).toFixed(2)}"/>`)
  }
  return `<g transform="translate(${SUN.x} ${SUN.y}) scale(1 ${SQUISH})"><g class="belt">${rocks.join('')}</g></g>`
}

function sun(): string {
  const rays = Array.from({ length: 12 }, (_, i) => `<path d="M0 -8 L190 -2 L190 2 L0 8 Z" fill="url(#ray)" transform="rotate(${i * 30})"/>`).join('')
  return `<g transform="translate(${SUN.x} ${SUN.y})">
    <g class="rays">${rays}</g>
    <circle r="${SUN.r * 3.2}" fill="url(#corona)" class="breathe"/>
    <circle r="${SUN.r * 1.7}" fill="url(#corona)" class="breathe2"/>
    <circle r="${SUN.r}" fill="url(#sunCore)"/>
  </g>`
}

function galaxy(): string {
  return `<g transform="translate(190 250) scale(1 0.42) rotate(-20)"><g class="galspin">
    <circle r="120" fill="url(#gal)" opacity="0.5"/>
    <path d="M0 0 C40 -10 80 20 70 60 C60 100 0 110 -40 80" fill="none" stroke="#cdb6ff" stroke-width="10" stroke-linecap="round" opacity="0.28"/>
    <path d="M0 0 C-40 10 -80 -20 -70 -60 C-60 -100 0 -110 40 -80" fill="none" stroke="#cdb6ff" stroke-width="10" stroke-linecap="round" opacity="0.28"/>
    <path d="M0 0 C30 -20 70 -10 90 20" fill="none" stroke="#fff0dc" stroke-width="5" stroke-linecap="round" opacity="0.3"/>
    <path d="M0 0 C-30 20 -70 10 -90 -20" fill="none" stroke="#fff0dc" stroke-width="5" stroke-linecap="round" opacity="0.3"/>
    <circle r="16" fill="#fff4e0" opacity="0.85"/>
  </g></g>`
}

function sparkles(): string {
  const r = rng(5)
  const out: string[] = []
  for (let i = 0; i < 9; i++) {
    const x = 80 + r() * 1440
    const y = 40 + r() * 520
    const s = 5 + r() * 6
    out.push(`<g transform="translate(${f(x)} ${f(y)})"><g class="spark spark${i % 3}">
      <path d="M0 ${-s} L${f(s * 0.16)} ${f(-s * 0.16)} L${s} 0 L${f(s * 0.16)} ${f(s * 0.16)} L0 ${s} L${f(-s * 0.16)} ${f(s * 0.16)} L${-s} 0 L${f(-s * 0.16)} ${f(-s * 0.16)} Z" fill="#f4f7ff"/>
      <circle r="${f(s * 0.5)}" fill="#cfe0ff" opacity="0.35"/></g></g>`)
  }
  return out.join('')
}

function shootingStars(): string {
  const spots: [number, number, number][] = [
    [1300, 200, 0],
    [900, 80, 7],
    [1150, 420, 14],
  ]
  return spots
    .map(([x, y, d]) => `<g transform="translate(${x} ${y}) rotate(-24)"><g class="shoot" style="animation-delay:${d}s">
      <rect x="0" y="-1" width="150" height="2" rx="1" fill="url(#streak)"/>
      <circle r="2" fill="#fff"/></g></g>`)
    .join('')
}

const BASE_CSS = `
  .rays { animation: raySpin 240s linear infinite; }
  @keyframes raySpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  .breathe { transform-box: fill-box; transform-origin: center; animation: breathe 9s ease-in-out infinite; }
  .breathe2 { transform-box: fill-box; transform-origin: center; animation: breathe 6s ease-in-out infinite reverse; }
  @keyframes breathe { 0%, 100% { transform: scale(1); opacity: 0.85; } 50% { transform: scale(1.06); opacity: 1; } }
  .belt { animation: beltSpin 300s linear infinite; }
  @keyframes beltSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  .bands { animation: bands 40s linear infinite; }
  @keyframes bands { from { transform: translateX(0); } to { transform: translateX(-140px); } }
  .galspin { animation: galspin 200s linear infinite; }
  @keyframes galspin { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } }
  .spark { animation: spark 8s ease-in-out infinite; }
  .spark1 { animation-duration: 11s; animation-delay: -4s; }
  .spark2 { animation-duration: 14s; animation-delay: -9s; }
  @keyframes spark { 0%, 100% { transform: scale(0.6) rotate(0deg); opacity: 0.5; } 50% { transform: scale(1.1) rotate(45deg); opacity: 1; } }
  .shoot { opacity: 0; animation: shoot 21s ease-in infinite; }
  @keyframes shoot { 0% { transform: translateX(0); opacity: 0; } 2% { opacity: 1; } 7% { transform: translateX(-420px); opacity: 0; } 100% { transform: translateX(-420px); opacity: 0; } }
  .milky { animation: milky 30s ease-in-out infinite alternate; }
  @keyframes milky { from { opacity: 0.7; } to { opacity: 1; } }
  .sat { animation: satOrbit 36s linear infinite; }
  @keyframes satOrbit { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  .blink { animation: blink 4s ease-in-out infinite; }
  @keyframes blink { 0%, 100% { opacity: 0.3; } 50% { opacity: 1; } }`

const P = planets()

export const COSMOS_CSS = BASE_CSS + '\n  ' + P.css

// Behind the starfield's brightest layer: the Milky Way and the galaxy.
export const COSMOS_FAR = `
<g transform="translate(800 450) rotate(-28)" class="milky"><ellipse rx="1100" ry="230" fill="url(#milky)"/><ellipse rx="800" ry="90" fill="url(#milky)"/></g>
<ellipse cx="300" cy="520" rx="380" ry="200" fill="url(#neb4)" class="neb"/>
${galaxy()}`

// In front of the stars: the solar system itself.
export const COSMOS_NEAR = `
${orbits()}
${P.back}
${belt()}
${sun()}
${P.front}
${sparkles()}
${shootingStars()}`

export const VIGNETTE = `<rect width="1600" height="900" fill="url(#vig)"/>`

// A small satellite circling Earth, split so it passes behind the globe on
// the far side of its orbit. Place `half: 'back'` before Earth, 'front' after.
export function satellite(cx: number, cy: number, half: 'back' | 'front'): string {
  const clip = half === 'back' ? 'upperHalf' : 'lowerHalf'
  return `<g transform="translate(${cx} ${cy}) rotate(-18) scale(1 0.32)" clip-path="url(#${clip})"><g class="sat">
    <g transform="translate(250 0) scale(1 3.1)">
      <rect x="-14" y="-3" width="10" height="6" fill="#4a7ac8" stroke="#9cc4ff" stroke-width="0.6"/>
      <rect x="4" y="-3" width="10" height="6" fill="#4a7ac8" stroke="#9cc4ff" stroke-width="0.6"/>
      <rect x="-4" y="-4" width="8" height="8" rx="1" fill="#d8dce6"/>
      <circle cx="0" cy="-6" r="1.4" fill="#ff5a3c" class="blink"/>
    </g></g></g>`
}
