import { expect, test } from 'claude-code/testing'

test('the emoji rule is added after the existing sections', async ($, on) => {
  on('prompt.compose', () => ({ sections: [{ id: 'intro', text: 'Hello', scope: 'shared' }] }))

  const { sections } = await $.prompt.compose({
    model: 'test-model',
    promptModel: 'test-model',
    surfaces: ['desktop'],
    tools: [],
    outputStyle: null,
    traits: [],
  })

  expect(sections.map(s => s.id)).toEqual(['intro', 'emoji-mode:rule'])
  expect(sections[1]?.text).toMatch(/Use emojis in every reply/)
})
