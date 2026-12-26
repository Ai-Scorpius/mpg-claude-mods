# Orbital Limits

A Claude Code mod that keeps your 5-hour and weekly usage limits in view, directly above the prompt.

## Styles

| Style | Look |
| --- | --- |
| Orbital | Midnight blue, with a moon that circles its planet as the limit is used |
| Apollo | A mission-control console with needle meters and number drums |
| Constellation | A violet night sky whose stars light up and join, one for each 10% |
| Lunar | Pale porcelain, with a moon that goes from new to full |

Click the panel to see all four and pick one, or type `/limits-style` and a name, such as `/limits-style lunar`. The choice is kept, and other threads on the same computer follow within about 20 seconds.

In every style, a gauge changes to its warning color at 75% and its critical color at 90%.

The figures are the ones Claude Code reports for your account, and they refresh as Claude replies. Threads on the same computer share the latest reading. Until the first reading arrives, a gauge shows `--%`.

The full panel draws in the Claude desktop app. Narrow windows, phones, VS Code and the terminal get a simpler version with two bars.

## Install

In the Claude desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `Ai-Scorpius/mpg-claude-mods`, then **Add plugin**.

At the prompt of a Claude Code terminal session:

```
/plugin install orbital-limits --marketplace Ai-Scorpius/mpg-claude-mods
```

Answer `y` to add the marketplace, then choose the user scope to have it in every thread.

From a shell:

```
claude plugin install orbital-limits --marketplace Ai-Scorpius/mpg-claude-mods
```

## Develop

```
claude plugin validate .
claude plugin test .
```
