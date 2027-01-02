# thread-deck

A side panel of buttons for closing, catching up and tidying Claude Code threads and project notes in any project. Each button sends one instruction to Claude; the same actions work as typed commands. Type `/deck` to reopen the panel.

| Button | Command | What it does |
| --- | --- | --- |
| Wrap up and archive | `/done` | Records the work, checks nothing is left, then archives the thread |
| Save notes | `/save-notes` | Records the work, keeps the thread open |
| Where are we | `/catch-up` | Short status, changes nothing |
| Project summary | `/summary` | Where the whole project stands, changes nothing |
| My to-dos | `/my-turn` | What is waiting on you |
| Fresh thread | `/fresh-thread` | Saves notes, offers a new thread for the next task |
| Tidy threads | `/tidy-threads` | Lists what can be archived, asks first |
| Tidy project notes | `/tidy-notes` | Reorganises CLAUDE.md, STATUS.md and DECISIONS.md so new threads start clean |

In a new thread the panel can be missing until you send a message. Type `/summary` (or `/thread-deck:summary`) as that first message to get the project summary without the button.

Archiving and new threads need the Claude desktop app.
