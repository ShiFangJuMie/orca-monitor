# Contributing to Orca Pixel Studio

Thank you for your interest in contributing to **Orca Pixel Studio (`orca-monitor`)**!

## Core Engineering Principles

1. **100% Read-Only Toward Orca**:
   - The monitor must never mutate worktrees, branches, git state, or agent sessions. Only read-only `orca` inspection subcommands (`orca worktree ps --json`, `orca account list --json`) are permitted.
2. **Zero Third-Party Python Dependencies**:
   - `server.py` must run out-of-the-box on stock Python 3.9+ using only the Python standard library.
3. **Ultra-Low Power & 0% Hidden CPU**:
   - Static room layers belong on the offscreen baked canvas (`office.js`), dynamic animation runs at a disciplined tick (`6 FPS`), and `document.visibilityState !== 'visible'` must pause all timers/loops completely.
4. **Zero Scene Text Clutter**:
   - Keep the studio canvas clean and visual-first (desk LED bars, pixel CRT digits, RPG `[ ! ]` alert icons), revealing detailed text plaques on hover or click.

## Adding or Improving Translations (`static/i18n.js`)

All 8 supported locales (`zh-CN`, `zh-TW`, `en`, `ja`, `ko`, `es`, `fr`, `de`) live in `static/i18n.js`:
- `UI`: Core modal titles, buttons, tooltips, Morino Bear quotes, prop reactions, and relative time templates.
- `HERO_I18N`: Localized names, titles, and pixel trait descriptions for all 20 heroes.
- `PET_I18N`: Localized names and interaction quotes for the 3 studio pets.
- `ARTWORKS_I18N`: Localized museum plaque titles, subtitles, and curator descriptions.

When adding a new UI key, add it to at least `en` and `zh-CN` (and ideally all 8 locales), then validate syntax:

```bash
python3 -m py_compile server.py
node --check static/i18n.js
node --check static/heroes.js
node --check static/office.js
```

## Pull Request Checklist

- [ ] No personal paths, internal hostnames, LAN IPs, or session logs included.
- [ ] `python3 -m py_compile server.py` and `node --check static/*.js` pass cleanly.
- [ ] `?mock15=1` demo mode renders cleanly without requiring live Orca sessions.
- [ ] UI layout tested with long Latin strings (e.g. `?lang=de`) and CJK scripts (`?lang=zh-CN`, `?lang=ja`).
