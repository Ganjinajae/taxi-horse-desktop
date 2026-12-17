export type TokenTotal = number

declare module 'claude-code' {
  interface PluginState {
    'taxi-horse-desktop': { tokens: TokenTotal; isStreaming: boolean; startedAt: number; endedAt: number }
  }
}
