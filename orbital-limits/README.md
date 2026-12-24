# Orbital Limits

A Claude Code mod that keeps your 5-hour and weekly usage limits in view, directly above the prompt.

Each limit has its own gauge: a small planet whose moon travels around it as the limit is used, the percentage, a tick-mark scale and a countdown to the reset. A gauge turns amber at 75% and coral at 90%.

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
