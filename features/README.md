# Feature plug-ins

`index.html` loads the scripts listed near the end of the file, after its own inline script. Every feature lives in its own file and talks to the radio only through `window.SC`. Feature files must not edit `index.html`.

## Rules for a feature file

- Wrap everything in `(()=>{ ... })();` and never throw: if `window.SC` is missing, return quietly.
- When the file loads, the radio has already rendered once. Draw your UI immediately from the current state, then keep it updated with `SC.on(...)`.
- Inject your own CSS with one `<style>` element (`document.head.append`). Prefix every class with your feature name (for example `.tl-`, `.mood-`) so nothing clashes.
- Text that comes from data is text: use `textContent`, or escape `& < > " '` before building HTML strings.
- Touch targets are at least 44px, inputs are 16px, focus is visible (`outline:3px solid var(--gold)`), and motion stops under `prefers-reduced-motion`.
- It must work at 360px wide. Nothing may widen the page.

## Design tokens (CSS variables already on :root)

`--bg #24090f` night maroon · `--bg2 #33101a` panel · `--ink #fbeedd` text · `--soft #d9b9a8` muted text · `--gold #ffb627` · `--pink #ff3d7f` · `--cream #f7e8c6` · `--wood #6e3a1f` · `--line #5a2230`.
Fonts: `"Yatra One"` for display, `Mukta` for text. Cream cassette cards use `linear-gradient(#f7e8c6,#e9d3a2)` with `box-shadow:inset 0 0 0 3px #3e1d0d` and dark brown text `#3a1608`.

## Slots (empty containers you may fill)

`#onthisday`, `#sotd`, `#moods`, `#duets`, `#composers` under the radio (in that order) · `#moods` under the radio · `#chapters` inside the singer shelf, under the bio · `#lang` at the start of the header buttons · `#support` just above the footer.

## API

- `SC.SG`: singers `{n, hi, b, e, si, slug, story, sets, songs}`. `e` is the era key: `g` 50s–60s, `r` 70s–80s, `n` 90s, `m` 2000s+.
- `SC.ALL`: every playable item `{i, si, e, singer, t, film, y, w, id, alts, jb, n}`. `jb:1` means a long non-stop set; `id` is the YouTube video id.
- `SC.st`: state `{idx, playing, ready, link, sel, station, custom, customName, shuffle}`. `st.yt` is the YouTube player when `st.ready` is true. `st.link` is true when the page cannot run the player (preview or file), so playing is impossible.
- `SC.add({singer, t, film, y, w, id, alt})`: adds a new playable item and returns it (with `.i`). If `singer` matches a name in `SC.SG`, it joins that singer.
- `SC.play(i)`: plays item `i` (or shows the blocked message in link mode).
- `SC.setQueue(list, name)`: plays through `list` (items from `SC.ALL`) instead of the era dial; `SC.setQueue(null)` returns to the dial. Next, previous and auto-advance follow the custom queue.
- `SC.seek(seconds)`, `SC.time()`: seek within or read the time of the current item.
- `SC.load(i, play)`, `SC.step(+1|-1)`, `SC.shelf(si)`, `SC.items(si)`, `SC.queue()`, `SC.setStation(key, true)`.
- `SC.on(name, fn)` events: `track` (item now loaded, arg = item), `state` (YouTube state number: 1 playing, 2 paused, 0 ended), `ready` (player ready), `shelf` (shelf drawn, arg = singer index, -1 = My mixtape), `wall` (singer wall redrawn), `queue` (custom queue changed), `blocked` (play attempted where the player cannot run).
- `SC.$(id)`: `document.getElementById`.
