import { atom, read, update } from 'claude-code'
import type { Register, SessionRateLimit, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene'

const SCENE = 'comet-impact'

// The live share of the 5-hour window, and an optional preview override.
const live = atom({ plugin: 'comet-impact', key: 'percent' } as const, 0)
const preview = atom({ plugin: 'comet-impact', key: 'preview' } as const, -1)
const resets = atom({ plugin: 'comet-impact', key: 'resetsAt' } as const, '')
// The whole-number stage the scene draws. Only this redraws the backdrop, and
// only when it moves a full point, so the animation never restarts for nothing.
const stage = atom({ plugin: 'comet-impact', key: 'stage' } as const, -1)

const sceneCache = new Map<number, string>()
function sceneFor(p: number): string {
  let svg = sceneCache.get(p)
  if (svg === undefined) {
    svg = buildScene(p)
    sceneCache.set(p, svg)
  }
  return svg
}

// Deep space: navy surfaces, icy comet-blue accent, impact-orange warnings.
const { theme, problems } = makeColors({
  label: 'Comet Impact',
  only: 'dark',
  roles: { accent: '#5fc8ff', danger: '#ff5a3c', success: '#5fd38a', warning: '#ffb347', pro: '#b18cff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#060a18',
        'surface-1': '#0c1224',
        'surface-2': '#111830',
        'surface-3': '#161e38',
        'text-primary': '#eef3ff',
        'text-secondary': '#c3cde6',
        'text-muted': '#9aa6c4',
      },
    },
  },
})

// No frosted glass: the scene shows straight through behind the chat.
const BASE: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: SCENE, glass: { blur: 0, opacity: 0 } },
}

// Only the words: no bubbles, borders or shadows behind messages and tool rows.
const BARE = { backgroundColor: 'transparent', borderWidth: 0, shadow: 'none', padding: 0 } as const
const LOOK: ThemeSetArgs = {
  ...BASE,
  style: {
    Text: { color: '#f4f7ff' },
    Heading: { color: '#ffffff' },
    UserMessage: { ...BARE, color: '#8fe3ff' },
    AssistantMessage: { ...BARE, color: '#f4f7ff' },
    ToolUse: { color: '#c3cde6', backgroundColor: 'transparent', borderWidth: 0, shadow: 'none' },
  },
}

function fiveHour(limits: SessionRateLimit[]): SessionRateLimit | undefined {
  return limits.find(l => l.kind === 'five_hour')
}

function resetText(iso: string): string {
  if (iso === '') return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const hh = d.getHours()
  const mm = String(d.getMinutes()).padStart(2, '0')
  return ` · resets ${((hh + 11) % 12) + 1}:${mm} ${hh < 12 ? 'AM' : 'PM'}`
}

function statusLine(p: number, iso: string, isPreview: boolean): string {
  const tag = isPreview ? ' (preview)' : ''
  if (p >= 100) return `Earth destroyed${tag}${resetText(iso)}`
  return `Comet ${Math.round(p)}% of the way to Earth${tag}${resetText(iso)}`
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) $.ui.log(unpainted)

    await $.command.register({
      name: 'comet',
      description: 'Preview the comet at a percent (e.g. /comet 90), or /comet to follow your real 5-hour usage',
    })

    try {
      const usage = await $.session.usage()
      const w = fiveHour(usage.rateLimits)
      if (w !== undefined) {
        await update($, live, () => w.percentUsed)
        await update($, resets, () => w.resetsAt ?? '')
      }
      const target = Math.min(100, Math.floor(await read($, live)))
      if ((await read($, stage)) !== target && (await read($, preview)) < 0) {
        await update($, stage, () => target)
      }
    } catch (error) {
      $.ui.log(String(error))
    }

    try {
      const set = await $.theme.set(LOOK)
      if (!set.isDrawn) $.ui.log(set.reason)
    } catch (error) {
      // An older app without `style`: keep the scene and the glass-free panels.
      $.ui.log(String(error))
      await $.theme.set(BASE)
    }

    const p = await read($, live)
    $.ui.status(statusLine(p, await read($, resets), false))

    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    const w = fiveHour(e.rateLimits)
    if (w !== undefined) {
      const before = await read($, live)
      if (before !== w.percentUsed) await update($, live, () => w.percentUsed)
      const at = w.resetsAt ?? ''
      if ((await read($, resets)) !== at) await update($, resets, () => at)
      const pv = await read($, preview)
      if (pv < 0) {
        const target = Math.min(100, Math.floor(w.percentUsed))
        if ((await read($, stage)) !== target) await update($, stage, () => target)
        $.ui.status(statusLine(w.percentUsed, w.resetsAt ?? '', false))
        if (before < 100 && w.percentUsed >= 100) {
          $.ui.toast(`Impact. The comet hit Earth${resetText(w.resetsAt ?? '')}.`)
        } else if (before < 90 && w.percentUsed >= 90) {
          $.ui.toast('The comet is entering the atmosphere: 90% of your 5-hour limit used.')
        } else if (before >= 100 && w.percentUsed < 100) {
          $.ui.toast('Limit reset. Earth has been rebuilt.')
        }
      }
    }
    return next(e)
  })

  on('command.run', { command: 'comet' }, async ($, e) => {
    const arg = e.args.trim()
    if (arg === '' || arg === 'live') {
      await update($, preview, () => -1)
      const p = await read($, live)
      await update($, stage, () => Math.min(100, Math.floor(p)))
      $.ui.status(statusLine(p, await read($, resets), false))
      return { text: `Following your real 5-hour usage: ${p}%.` }
    }
    const n = Number(arg.replace('%', ''))
    if (!Number.isFinite(n) || n < 0 || n > 100) {
      return { text: 'Give a percent from 0 to 100, e.g. /comet 75, or /comet to go back to live usage.' }
    }
    await update($, preview, () => n)
    await update($, stage, () => Math.floor(n))
    $.ui.status(statusLine(n, '', true))
    return { text: n >= 100 ? 'Previewing impact. /comet returns to live usage.' : `Previewing the comet at ${n}%. /comet returns to live usage.` }
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== SCENE) {
      return next(e)
    }
    const { Shader, Svg } = $.ui.resolve(e)
    const st = await read($, stage)
    const p = st >= 0 ? st : Math.min(100, Math.floor(await read($, live)))
    const alt =
      p >= 100
        ? 'Earth shattered into glowing fragments after a comet impact'
        : `A comet streaking toward Earth across a starfield, ${Math.round(p)}% of the way there`
    return (
      <Shader module="./pixel.ts">
        <Svg source={sceneFor(p)} alt={alt} isInteractive />
      </Shader>
    )
  })
}
