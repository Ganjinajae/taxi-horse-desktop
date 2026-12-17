import type { ClientSurface } from 'claude-code'

import { elapsed } from './elapsed'

type Props = { startedAt: number; color: string }

export default function Clock(props: Props, surface: ClientSurface<number>) {
  const { Text } = surface.elements
  if (surface.state === undefined) {
    surface.setState(0)
    surface.every(1000, () => surface.setState((surface.state ?? 0) + 1))
  }
  return (
    <Text mono weight="bold" color={props.color as never}>
      {elapsed(props.startedAt, Date.now())}
    </Text>
  )
}
