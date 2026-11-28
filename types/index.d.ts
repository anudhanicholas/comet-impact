export type Percent = number

declare module 'claude-code' {
  interface PluginState {
    'comet-impact': { percent: Percent; preview: Percent; resetsAt: string; stage: Percent }
  }
}
