import { expect, test } from 'claude-code/testing'

test('the panel draws eight buttons and a press sends that action', async ($, on) => {
  const sent: string[] = []
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('prompt.submit', (_, e) => {
    sent.push(e.text)

    return { text: e.text }
  })

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({
    plugin: 'thread-deck',
    component: 'Pane',
    requestId: 'thread-deck',
    surface: 'desktop',
    props: {
      title: 'Thread deck',
      isFocused: false,
      bodyColumns: 40,
      placement: 'dock',
      scroll: { offset: 0, bodyRows: 30 },
      view: {},
    },
  })

  expect((await ui.findAll({ type: 'Button' })).length).toBe(8)
  await ui.press({ key: 'catch-up' })
  expect(sent.length).toBe(1)
  expect(sent[0]).toMatch(/Change nothing/)
  await ui.press({ key: 'tidy-notes' })
  expect(sent.length).toBe(2)
  expect(sent[1]).toMatch(/CLAUDE\.md/)
  await ui.press({ key: 'summary' })
  expect(sent.length).toBe(3)
  expect(sent[2]).toMatch(/summary of this project/)
  await ui.unmount()
})
