# Laplace website

This is the website for Laplace, a bot I wrote that plays Gen 9 Random Battle on
Pokémon Showdown. The bot itself lives in a separate repo. This one is just the page
that explains it.

That is the whole purpose of this site. Someone lands on it and comes away knowing
what the bot is, how good it got (2231 Elo, rank 150), and roughly how it decides
what to do each turn. There are four real games from the ladder animated on the page
so you can watch it play without installing anything, and links to the source if you
want the actual code.

Three of those four are wins. The fourth is the game it played at 2227, just shy of the peak, which
it lost. It is on the page on purpose: the top of the ladder is the site's headline
number, and that game is what it looks like up there.

## Running it

It is one HTML file with some CSS and JS next to it. No build, no npm, no framework.
Double-click `index.html` and it works.

If you'd rather serve it:

```
python -m http.server 8000
```

## Files

```
index.html              the page
404.html                shown for any bad URL on the site
assets/css/style.css    all the styling
assets/js/main.js       scroll effects, the tab strip, the counting numbers
assets/js/replay.js     the little battle players in the replays section
assets/data/replays.js  the battle data they play back
assets/sprites/         sprites and icons
replays/                the five full Showdown replays
robots.txt              crawler rules, points at the sitemap
sitemap.xml             the six indexable URLs
site.webmanifest        name, icon and theme colour for installs
CNAME                   the custom domain, read by GitHub Pages
```

`replays/` holds five files but only four are animated on the page. The fifth,
`won-battle-gen9randombattle-2658612332.html`, was dropped from the grid to make room
for the peak game. The page is deliberately still there and still in the sitemap,
since it has been indexed and removing it would only produce a 404.

## The FAQ section

The questions in the `#faq` section and the `FAQPage` block in the `<head>` of
`index.html` are the same text twice. That is deliberate: Google will not use the
markup unless a reader can see the same answer on the page. **If you edit one, edit
the other**, word for word. Anything else risks a structured-data penalty rather than
a rich result.

## Deploying

The site is at `https://trylaplaceai.com/`, served by GitHub Pages via the `CNAME`
file. If you put it somewhere else, that URL is hardcoded in:

- `index.html` — canonical link, og/twitter tags, the JSON-LD block
- `sitemap.xml` — every `<loc>`
- `robots.txt` — the `Sitemap:` line
- `CNAME` — the domain itself
- `404.html` — the absolute paths rooted at `/` (they have to be absolute, since a 404
  can be served from any depth)
- `site.webmanifest` — `start_url` and `scope`
- `replays/*.html` — canonical, og tags and the JSON-LD in each of the five

Everything else uses relative paths.

After moving or making a substantial edit, resubmit `sitemap.xml` in Google Search
Console and bump `dateModified` in the JSON-LD plus `<lastmod>` in the sitemap.

## The numbers

Peak Elo, global rank, GXE and the game count appear in a lot of places at once: the
`<title>`, the meta description, the og/twitter tags, the JSON-LD, the FAQ (twice, see
above), the hero, the stat row, the replay footnote, the play section and the footer,
plus `site.webmanifest`, `sitemap.xml` and the header of every file in `replays/`.
Grep for the old number before assuming you have got them all.

## Credit

Sprites come from Pokémon Showdown. Pokémon is a trademark of Nintendo, Creatures Inc.
and GAME FREAK inc. This is a fan project and is not affiliated with any of them.
