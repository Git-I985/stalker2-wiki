# stalker2-wiki

View-only weapon database for S.T.A.L.K.E.R. 2: Heart of Chornobyl.

A single page listing every weapon, grouped into a bordered box per weapon type. Each card shows a
base weapon with its stats and image; unique variants of that weapon are listed underneath, with
only the stats that differ from the base. Sorting supports several columns at once, click a sort
button again to flip its direction and a third time to drop it from the chain. The circle on a card
marks a weapon as obtained and is stored in localStorage. The map pin next to a name opens that
weapon's location on the Map Genie map.

## Stack

Vite 8, React 19, TypeScript, Tailwind CSS v4, `@tanstack/react-table` v9 (headless, sorting only).

## Commands

```sh
bun install
bun dev      # http://localhost:5173/
bun run build   # tsc -b && vite build
bun run lint    # oxlint
```

## Data

Weapon cards pair inventory renders in `src/weapon-images/` with CSS masks in `src/weapon-masks/`.
The renders come from [Game8](https://game8.co/games/STALKER-2-Heart-of-Chornobyl/archives/484338)
via each weapon's `link` in `data.json`. The PTM, APSB and UDP Compact renders come from
[Escorenews](https://escorenews.com/ru/article/64543-luchshie-pistolety-stalker-2-kak-nayti-vse-pistolety-s-t-a-l-k-e-r-2).

`data.json` holds all 100 weapons and is the single source of truth; `variants.json` documents how
each variant was attributed to its base model. See `CLAUDE.md` for the field reference, the list of
sources the data was assembled from, and the known gaps.
