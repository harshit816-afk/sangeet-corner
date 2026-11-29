# Sangeet Corner · संगीत कॉर्नर

**Designed by Papa Chole.** © 2026 Papa Chole. All rights reserved, see [LICENSE](LICENSE).

Retro Hindi songs radio: a 2000s cassette shop with 26 classic singers, from Rafi and Lata to Kishore, Kumar Sanu and Arijit. Rain mood included.

## Pages

- `index.html`: the radio. Singer wall, era dial, shuffle, sleep timer, My mixtape, rain mood, WhatsApp share.
- `<singer>.html`: a story page for each of the 26 singers (for example `kishore-kumar.html`, `lata-mangeshkar.html`), with key facts, a timeline, ten songs to start with and sources. Every story links back to the radio on that singer.

Link straight to a singer with a hash, for example `index.html#mohammed-rafi`.

## Features

- Singer wall with era dial, search, shuffle, sleep timer, volume and My mixtape.
- Mood stations: Rain, Romantic, Sad, Dance floor, Ghazal night, Road trip.
- Tap-to-jump song lists inside the long non-stop sets.
- Gaana of the day with a WhatsApp share.
- English / हिंदी switch, day-and-night shop scene, singer emblems.
- Lock-screen controls, install as an app, offline shell.
- 26 singer story pages with preview images and "More stories" links.
- Chai tip and "Bring the shop home" picks (see docs/MONETIZE.md).
- `check.html`: tests every YouTube upload and lists the broken ones.

Feature code lives in `features/` and talks to the radio through `window.SC` (see `features/README.md`). Song lists and moods live in `data/`.

## Hosting

It's a plain static site with no build step. On Netlify: **Add new site → Import from GitHub →** pick this repo, leave the build command empty and set the publish directory to `/`. Every push updates the live site.

The player only works on a real web address (Netlify, GitHub Pages). Opened as a local file or inside a preview, YouTube blocks the embedded player.

## Credits

Recordings belong to their labels and stream through YouTube's embedded player. This site hosts no audio.

## Credit

Designed by Papa Chole. The credit on the radio and on every page must stay visible; the radio restores it if it is removed or hidden. See [LICENSE](LICENSE).
