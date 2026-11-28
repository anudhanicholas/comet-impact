// Pixel-art pass: samples the scene in chunky blocks, punches up contrast and
// saturation, then snaps every block to a small, bold palette with a 4x4
// ordered dither so gradients turn into retro checker bands.
import { clamp, dot, floor, mix, mod, picture, range, scene, shader, size, table, vec2, vec3, vec4, values } from 'claude-code/shader'

const v = values({ block: [2, 8] })

// A hand-picked high-contrast space palette.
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

export default shader({
  fps: 30,
  passes: [
    picture(p => {
      const b = floor(v.block)
      const cell = vec2(floor((p.uv * size) / b))
      const uv = vec2(((cell + 0.5) * b) / size)
      let c = vec3(scene.sample(uv).rgb)

      // Contrast and saturation boost before snapping.
      const luma = dot(c, vec3(0.299, 0.587, 0.114))
      c = vec3(mix(vec3(luma), c, 1.35))
      c = vec3(clamp((c - 0.5) * 1.25 + 0.5, 0, 1))

      // Ordered dither.
      const i = mod(cell.x, 4) + mod(cell.y, 4) * 4
      const threshold = (BAYER.at(i) + 0.5) / 16 - 0.5
      c = vec3(c + threshold * 0.12)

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
    }),
  ],
})
