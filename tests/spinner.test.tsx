import { expect, test } from 'claude-code/testing'

import { elapsed } from '../hooks/elapsed'

const props = { word: 'Working', message: null, suffix: '…', mode: 'responding' } as const

test('the terminal gallops the braille horse', async ($) => {
  const ui = await $.ui.mount({ plugin: 'taxi-horse-desktop', surface: 'terminal', component: 'Spinner', props })
  expect(await ui.find({ type: 'Client' })).toBeDefined()
  await ui.unmount()
})

const band = {
  hasSurvey: false, isCollapsed: false, maxRows: 48, bodyColumns: 100,
  scroll: { offset: 0, bodyRows: 48 }, view: {},
}

for (const isWorking of [true, false]) {
  test(`the desktop horse ${isWorking ? 'gallops' : 'stands'}, isWorking ${isWorking}`, async ($) => {
    const ui = await $.ui.mount({
      plugin: 'taxi-horse-desktop', surface: 'desktop', component: 'AbovePrompt',
      props: { ...band, isWorking } as never,
    })
    const svg = await ui.find({ type: 'Svg' })
    expect(svg).toBeDefined()
    expect(JSON.stringify(svg).includes('<animate')).toBe(isWorking)
    expect(await ui.find({ type: 'Text', text: '토큰' })).toBeDefined()
    await ui.unmount()
  })
}

test('the desktop working row is left as it is', async ($) => {
  const ui = await $.ui.mount({ plugin: 'taxi-horse-desktop', surface: 'desktop', component: 'Spinner', props })
  expect(await ui.find({ type: 'Svg' })).toBeUndefined()
  await ui.unmount()
})

test('vscode keeps the plain spinner', async ($) => {
  const ui = await $.ui.mount({ plugin: 'taxi-horse-desktop', surface: 'vscode', component: 'Spinner', props })
  expect(await ui.find({ type: 'Client' })).toBeUndefined()
  await ui.unmount()
})

test('the meter clock reads minutes, then hours', () => {
  expect(elapsed(1000, 1000)).toBe('00:00')
  expect(elapsed(0, 83_900)).toBe('01:23')
  expect(elapsed(0, 3_725_000)).toBe('1:02:05')
  expect(elapsed(5000, 1000)).toBe('00:00')
})

test('the meter shows time and tokens', async ($) => {
  const ui = await $.ui.mount({
    plugin: 'taxi-horse-desktop', surface: 'desktop', component: 'AbovePrompt',
    props: { ...band, isWorking: true } as never,
  })
  expect(await ui.find({ type: 'Text', text: '시간' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: '토큰' })).toBeDefined()
  await ui.unmount()
})
