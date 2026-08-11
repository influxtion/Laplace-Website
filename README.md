# Laplace project site

Static showcase site for **Laplace**, the Gen 9 Random Battle AI for Pokémon Showdown.
No build step and no dependencies: plain HTML, CSS and vanilla JS.

## Running it

Open `index.html` directly, or serve the folder:

```powershell
python -m http.server 8000
```

Both work. The replay data ships as a plain script (`assets/data/replays.js`) rather than a
`fetch`, so nothing breaks under `file://`.

## Before you deploy: set the site URL

One value appears in five places and has to match wherever the site actually lives.
It is currently `https://influxtion.github.io/laplace/`.

| File | What to change |
|---|---|
| `index.html` | `<link rel="canonical">`, `og:url`, `og:image`, `twitter:image`, and `url` in the JSON-LD block |
| `sitemap.xml` | `<loc>` |
| `robots.txt` | `Sitemap:` |

Everything else is relative, so the site works at a domain root or in a subfolder with no
further edits.

## Layout

```
index.html                  the whole page
assets/css/style.css        design tokens and all layout
assets/js/main.js           reveals, nav state, hero band drift, pipeline tabs, count-ups
assets/js/replay.js         the animated replay players
assets/data/replays.js      generated battle data, see below
assets/sprites/front|back   animated battle sprites
assets/sprites/icon         static roster icons
assets/author.jpg           480x480 author photo, cropped from headshot_2_optimized_1000.jpg
assets/og.png               1200x630 social card
replays/*.html              four self-contained Showdown replays
```

## Theme

Light, with a cool paper background, white panels and a Showdown-adjacent blue. The palette
lives entirely in the `:root` block at the top of `style.css`, including the `--sky`,
`--grass` and `--horizon` values that paint both battle scenes. Changing those tokens
restyles the whole site.

Two conventions worth knowing before editing the CSS:

- Grid tracks are written `minmax(0, 1fr)` rather than `1fr`. A bare `1fr` track takes an
  `auto` minimum, and the battle stage (which has an `aspect-ratio` and a `min-height`) will
  then push its column wider than the viewport.
- Terminal lines are inline spans, not blocks. The newlines inside `<pre>` already break the
  lines, so making `.l` a block double-spaces the whole listing.

## Where the numbers come from

Everything on the page is drawn from the bot's own archive at `../Pokemon Showdown AI/`
rather than written by hand:

- **2137 peak Elo, rank 447, ~81 GXE, 200k+ views** come from the project README.
- **728 rated games, 396-332, 46% against 2000+ opponents, best win over 2308** were counted
  by parsing every `replays/ladder/*.html` battle log.
- **The four replay previews** are real protocol logs from four wins against 2171 to 2308 Elo
  humans, converted into compact event streams and animated in the browser with the real
  sprites. They are not GIFs. Each preview replays the actual turn-by-turn record, so the HP
  bars, moves, switches and faints all match the linked full replay.
- **The `analyze_battle.py` terminal block** is real output, verbatim.
- **The A/B results** in the engineering section come from the bot's commit history and the
  config comments in `src/ladder.py`.

### Regenerating the replay data

`assets/data/replays.js` was produced from the battle archive. To refresh it with new featured
games or a longer ladder run, re-run the extraction against
`Pokemon Showdown AI/replays/ladder/`. It parses each `<script class="battle-log-data">` block
into `{turn, in, mv, dmg, heal, faint, tera, st, crit}` events, then wraps the JSON as
`window.LAPLACE_REPLAYS = {...};`. Any new species also needs its three sprites pulled from
`play.pokemonshowdown.com/sprites/{ani,ani-back,gen5}/<id>.{gif,png}`.

## Notes

- **Motion** honours `prefers-reduced-motion`. The hero band stops drifting, the replay
  players hold their opening position instead of animating, and reveals resolve immediately.
- **Replay players** only run while on screen, and pause when the tab is hidden.
- **Sprites** are Pokémon Showdown assets, cached locally rather than hotlinked. Pokémon is a
  trademark of Nintendo, Creatures Inc. and GAME FREAK inc. This is an unaffiliated fan project.
