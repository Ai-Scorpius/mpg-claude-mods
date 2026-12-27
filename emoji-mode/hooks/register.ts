import type { Register } from 'claude-code'

const RULE = [
  'Use emojis in every reply to the user, including short ones.',
  'Keep them out of code, commands, file contents, commit messages, pull requests,',
  'and messages or documents written to be sent to other people, unless the user asks for them there.',
].join(' ')

export const register: Register = on => {
  on('prompt.compose', async (_, e, next) => {
    const { sections } = await next(e)

    return { sections: [...sections, { id: 'emoji-mode:rule', text: RULE, scope: 'session' }] }
  })
}
