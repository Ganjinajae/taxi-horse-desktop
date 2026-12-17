// Based on felix980131/taxi-horse (MIT): its horse beside the terminal's spinner, and
// a taxi meter (horse, time, tokens) above the prompt on the desktop app.
import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'
import { elapsed } from './elapsed'
import { HEIGHT, horseSvg, LIT, standingSvg, WIDTH } from './svg'

// Rough estimate while a step streams; its real usage replaces it when it ends.
const CHARS_PER_TOKEN = 4
// Write the running total at most once per this many characters, to limit redraws.
const WRITE_EVERY_CHARS = 40

// Desktop: seconds per stride. A full gallop while text streams, a trot otherwise
// (a tool running, the request waiting).
const FAST_STRIDE = 0.5
const SLOW_STRIDE = 1.2

const tokens = atom({ plugin: 'taxi-horse-desktop', key: 'tokens' } as const, 0)
const isStreaming = atom({ plugin: 'taxi-horse-desktop', key: 'isStreaming' } as const, false)
const startedAt = atom({ plugin: 'taxi-horse-desktop', key: 'startedAt' } as const, 0)
const endedAt = atom({ plugin: 'taxi-horse-desktop', key: 'endedAt' } as const, 0)

const withCommas = (n: number): string => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',')

export const register: Register = (on) => {
  // The meter starts over with each turn of the main conversation.
  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      const now = await $.clock.now()
      await update($, startedAt, () => now)
      await update($, tokens, () => 0)
    }
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) {
      const now = await $.clock.now()
      await update($, endedAt, () => now)
    }
    return next(e)
  })

  on('turn.step', async function* ($, e, next) {
    const stream = next(e)
    let pending = 0
    let counted = 0
    let streaming = false
    const add = async (n: number) => {
      counted += n
      await update($, tokens, (total) => Math.max(0, total + n))
    }
    try {
      for await (const chunk of stream) {
        if (!streaming && e.agentId === undefined && (chunk.kind === 'text' || chunk.kind === 'thinking')) {
          streaming = true
          await update($, isStreaming, () => true)
        }
        if (chunk.kind === 'text' || chunk.kind === 'thinking') pending += chunk.text.length
        else if (chunk.kind === 'input') pending += chunk.json.length
        if (pending >= WRITE_EVERY_CHARS) {
          const n = pending / CHARS_PER_TOKEN
          pending = 0
          await add(n)
        }
        yield chunk
      }
    } finally {
      if (streaming) await update($, isStreaming, () => false)
    }
    const result = await stream.result
    await add(result.usage ? result.usage.output_tokens - counted : pending / CHARS_PER_TOKEN)
    return result
  })

  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    const line = await next(e)
    if (e.surface !== 'terminal') return line
    const { Box, Client } = $.ui.resolve(e)
    const total = await read($, tokens)
    return (
      <Box flexDirection="row" alignItems="center">
        <Client key="taxi-horse" module="./horse.tsx" props={{ tokens: total }} />
        {line}
      </Box>
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.surface !== 'desktop' || e.props.hasSurvey) return next(e)
    const { Box, Client, Svg, Text } = $.ui.resolve(e)
    // Between turns the horse stands and the last turn's time and tokens stay.
    const { isWorking } = e.props
    const stride = (await read($, isStreaming)) ? FAST_STRIDE : SLOW_STRIDE
    const until = await read($, endedAt)
    const since = await read($, startedAt)
    const total = await read($, tokens)
    return (
      <Box flexDirection="row" alignItems="center" gap={2}>
        <Svg source={isWorking ? horseSvg(stride) : standingSvg} alt={isWorking ? '달리는 말' : '서 있는 말'} width={WIDTH} height={HEIGHT} />
        <Box flexDirection="column">
          <Text size="caption" dimColor>시간</Text>
          {isWorking && since > 0 ? (
            <Client key="clock" module="./clock.tsx" props={{ startedAt: since, color: LIT }} />
          ) : (
            <Text mono weight="bold" color={LIT}>{elapsed(since, until)}</Text>
          )}
        </Box>
        <Box flexDirection="column">
          <Text size="caption" dimColor>토큰</Text>
          <Text mono weight="bold" color={LIT}>{withCommas(total)}</Text>
        </Box>
      </Box>
    )
  })
}
