# Laplace website

This is the website for Laplace, a bot I wrote that plays Gen 9 Random Battle on
Pokémon Showdown. The bot itself lives in a separate repo. This one is just the page
that explains it.

That is the whole purpose of this site. Someone lands on it and comes away knowing
what the bot is, how good it got (2137 Elo, rank 447), and roughly how it decides
what to do each turn. There are four real games from the ladder animated on the page
so you can watch it play without installing anything, and links to the source if you
want the actual code.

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
404.html                shown for any bad URL under /laplace/
assets/css/style.css    all the styling
assets/js/main.js       scroll effects, the tab strip, the counting numbers
assets/js/replay.js     the little battle players in the replays section
assets/data/replays.js  the battle data they play back
assets/sprites/         sprites and icons
replays/                the four full Showdown replays
robots.txt              crawler rules, points at the sitemap
sitemap.xml             the five indexable URLs
site.webmanifest        name, icon and theme colour for installs
```

## The FAQ section

The questions in the `#faq` section and the `FAQPage` block in the `<head>` of
`index.html` are the same text twice. That is deliberate: Google will not use the
markup unless a reader can see the same answer on the page. **If you edit one, edit
the other**, word for word. Anything else risks a structured-data penalty rather than
a rich result.

## Deploying

The site is at `https://influxtion.github.io/laplace/`. If you put it somewhere else,
that URL is hardcoded in:

- `index.html` — canonical link, og/twitter tags, the JSON-LD block
- `sitemap.xml` — every `<loc>`
- `robots.txt` — the `Sitemap:` line
- `404.html` — the absolute `/laplace/` paths (they have to be absolute, since a 404
  can be served from any depth)
- `site.webmanifest` — `start_url` and `scope`
- `replays/*.html` — canonical, og tags and the JSON-LD in each of the four

Everything else uses relative paths.

After moving or making a substantial edit, resubmit `sitemap.xml` in Google Search
Console and bump `dateModified` in the JSON-LD plus `<lastmod>` in the sitemap.

## Credit

Sprites come from Pokémon Showdown. Pokémon is a trademark of Nintendo, Creatures Inc.
and GAME FREAK inc. This is a fan project and is not affiliated with any of them.
