// Pixel-art pass. A small buffer holds one texel per 4x4-point block: each
// texel samples the scene at the block's centre, punches up contrast and
// saturation, adds a 4x4 ordered dither and snaps to a bold 18-colour palette.
// The picture then just reads that buffer with no smoothing, so the costly
// work runs once per block, not once per screen pixel, and holds 60 fps.
import { buffer, clamp, dot, mix, mod, picture, range, scene, shader, table, vec3, vec4 } from 'claude-code/shader'

const PALETTE = table([
  [0.020, 0.016, 0.051], // void black
  [0.078, 0.063, 0.169], // deep indigo
  [0.169, 0.114, 0.333], // night purple
  [0.353, 0.165, 0.541], // violet
  [0.690, 0.227, 0.549], // magenta
  [0.059, 0.290, 0.353], // deep teal
  [0.106, 0.247, 0.561], // royal blue
  [0.184, 0.553, 0.894], // bright blue
  [0.435, 0.839, 1.000], // ice cyan
  [0.118, 0.478, 0.290], // forest green
  [0.388, 0.780, 0.302], // leaf green
  [0.545, 0.561, 0.659], // moon grey
  [0.957, 0.910, 0.757], // cream
  [1.000, 1.000, 1.000], // white
  [1.000, 0.824, 0.247], // sun yellow
  [1.000, 0.541, 0.122], // ember orange
  [0.902, 0.231, 0.180], // impact red
  [0.478, 0.165, 0.102], // rust
] as const)

const BAYER = table([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5])

const blocks = buffer({ scale: 0.25, filter: 'nearest' }, p => {
  let c = vec3(scene.sample(p.uv).rgb)

  const luma = dot(c, vec3(0.299, 0.587, 0.114))
  c = vec3(mix(vec3(luma), c, 1.35))
  c = vec3(clamp((c - 0.5) * 1.25 + 0.5, 0, 1))

  // A light dither: enough for retro banding, little enough that slow motion
  // does not make the pattern shimmer.
  const i = mod(p.cell.x, 4) + mod(p.cell.y, 4) * 4
  c = vec3(c + ((BAYER.at(i) + 0.5) / 16 - 0.5) * 0.08)

  let best = vec3(PALETTE.at(0))
  let bestD = 99
  for (const k of range(18)) {
    const q = vec3(PALETTE.at(k))
    const d3 = vec3(c - q)
    const d = dot(d3 * d3, vec3(0.3, 0.59, 0.11))
    if (d < bestD) {
      bestD = d
      best = q
    }
  }
  return vec4(best, 1)
})

export default shader({
  fps: 60,
  passes: [blocks, picture(p => vec4(blocks.sample(p.uv).rgb, 1))],
})
