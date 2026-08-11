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
assets/css/style.css    all the styling
assets/js/main.js       scroll effects, the tab strip, the counting numbers
assets/js/replay.js     the little battle players in the replays section
assets/data/replays.js  the battle data they play back
assets/sprites/         sprites and icons
replays/                the four full Showdown replays
```

## Deploying

The site is at `https://influxtion.github.io/laplace/`. If you put it somewhere else,
that URL is hardcoded in `index.html` (canonical link, the og/twitter tags, the JSON-LD
block), in `sitemap.xml`, and in `robots.txt`. Everything else uses relative paths, so
those three files are all you need to touch.

## Credit

Sprites come from Pokémon Showdown. Pokémon is a trademark of Nintendo, Creatures Inc.
and GAME FREAK inc. This is a fan project and is not affiliated with any of them.
