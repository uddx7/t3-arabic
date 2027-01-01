# T3 Arabic agent notes

This repository builds an unofficial Arabic custom frontend for official T3 Code Nightly. It is not affiliated with T3 Tools, Inc.

## What the installer writes

Tell the person the exact paths, then wait.

macOS:

- `~/.t3/frontends/t3-arabic`
- `~/.local/bin/t3-arabic`
- `~/.t3-arabic/previous`

Windows:

- `%USERPROFILE%\.t3\frontends\t3-arabic`
- `%USERPROFILE%\.t3-arabic\bin\t3-arabic.cmd`
- `%USERPROFILE%\.t3-arabic\previous`

## Do not do these things

- Never switch the frontend, theme, or language for them.
- Never write `~/.t3/userdata`.
- Never open a second T3 window.
- Never rebuild or replace the T3 Code desktop app.
- Never modify `pingdotgg/t3code` or `uddx7/t3code` from this project.

## Updates

If an update would reload the T3 Code window, warn that unsent text can be lost. Ask the person to save drafts first.

The user enables Arabic with **View → Use Custom Frontend…** and **Trust and Use**. They restore the official UI with **View → Restore Bundled Frontend**. On Windows, Alt shows the View menu.
