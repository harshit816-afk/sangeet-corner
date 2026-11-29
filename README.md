# Sangeet Corner · संगीत कॉर्नर

Retro Hindi songs radio: a 2000s cassette shop with 26 classic singers, from Rafi and Lata to Kishore, Kumar Sanu and Arijit. Rain mood included.

## Pages

- `index.html`: the radio. Singer wall, era dial, shuffle, sleep timer, My mixtape, rain mood, WhatsApp share.
- `<singer>.html`: a story page for each of the 26 singers (for example `kishore-kumar.html`, `lata-mangeshkar.html`), with key facts, a timeline, ten songs to start with and sources. Every story links back to the radio on that singer.

Link straight to a singer with a hash, for example `index.html#mohammed-rafi`.

## Hosting

It's a plain static site with no build step. On Netlify: **Add new site → Import from GitHub →** pick this repo, leave the build command empty and set the publish directory to `/`. Every push updates the live site.

The player only works on a real web address (Netlify, GitHub Pages). Opened as a local file or inside a preview, YouTube blocks the embedded player.

## Credits

Recordings belong to their labels and stream through YouTube's embedded player. This site hosts no audio.
