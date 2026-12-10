# cityrp-web

Content the CityRP game menu loads at run time, so changing it needs no game release. Served by GitHub Pages.
Public by necessity: it holds no secrets, no server addresses or passwords, and no data from any other game.

| File | What it is | Who edits it |
| --- | --- | --- |
| `menu.json` | Music tracks (YouTube id and title), background image paths, loading tips, announcements (`version` must stay 1) | By hand |
| `updates.json` | The "Latest updates" feed | Generated: `pwsh tools/ops/make-updates.ps1 -WebRepo <this folder>` in the game repository |
| `music.html`, `music.js` | The hidden music page: YouTube's official player, driven by the address fragment, reporting in the page title | Rarely |
| `privacy.html` | The privacy policy the game links to. Generated: `python -I tools/docs/legal-to-html.py <this folder>/privacy.html` in the game repository, from `docs/legal/privacy-policy.md` | Regenerate, do not hand-edit |
| `img/bg/` | Menu background images (`.png`, `.jpg`; paths in `menu.json` are relative, from this site only) | By hand |

The game validates everything it reads here (sizes, counts, video ids, no links in text) and falls back to the copy built into the game when
the site is unreachable or a file is broken.
