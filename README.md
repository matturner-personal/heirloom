# Heirloom

A family tree made to feel like an old book you'd find in a drawer.

**[Open the demo](https://matturner-personal.github.io/demo/heirloom/)** · [Read how it was made](https://matturner-personal.github.io/#heirloom)

<p>
  <img src="docs/screens/1.webp" alt="The map of journeys" width="240">
  <img src="docs/screens/2.webp" alt="The front page" width="240">
  <img src="docs/screens/3.webp" alt="The fan" width="240">
</p>

## What it does

- **Today:** a front page that changes with the date
- **Fan and grove:** the ancestors as a circle you can zoom into, or as two trees
- **Places:** a world map that plays the family's journeys year by year
- **People:** everyone, their photographs and who comes down from whom
- **Stories:** curiosities, a short history and a timeline

## In the demo

The Wrens are invented: 95 people, their photographs, a lighthouse log and three names in pencil, all drawn by code. The harbours are real.

## Run it

There is nothing to install or build. Serve the folder and open it in a browser:

```bash
python3 -m http.server
```

## Make it yours

Change `tools/family.mjs` and `tools/texts.mjs`, then run `node tools/build.mjs`.

## How it's built

Plain JavaScript and SVG. No libraries.

| Where | What |
|---|---|
| `tools/family.mjs` | People, weddings and places |
| `tools/texts.mjs` | Stories, captions and the timeline |
| `source/` | The app itself |
| `tools/build.mjs` | Joins everything into `index.html` |
| `tools/check.mjs` | Checks that every date is possible |
| `tools/draw.mjs`, `tools/webp.py` | Draw the pictures |

## Good to know

Country outlines from [Natural Earth](https://www.naturalearthdata.com), public domain.

---

Part of [Made by Mat](https://matturner-personal.github.io), nine small apps made at home.
