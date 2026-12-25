# thread-deck

A side panel of buttons for closing, catching up and tidying Claude Code threads in any project. Each button sends one instruction to Claude; the same actions work as typed commands. Type `/deck` to reopen the panel.

| Button | Command | What it does |
| --- | --- | --- |
| Wrap up and archive | `/done` | Records the work, checks nothing is left, then archives the thread |
| Save notes | `/save-notes` | Records the work, keeps the thread open |
| Where are we | `/catch-up` | Short status, changes nothing |
| My to-dos | `/my-turn` | What is waiting on you |
| Fresh thread | `/fresh-thread` | Saves notes, offers a new thread for the next task |
| Tidy threads | `/tidy-threads` | Lists what can be archived, asks first |

Archiving and new threads need the Claude desktop app.
