# stalker2-wiki

View-only weapon database for S.T.A.L.K.E.R. 2. Vite + React + TypeScript + Tailwind v4,
sorting via `@tanstack/react-table` v9. Run: `bun dev`. Gates: `bun run build`, `bun run lint`.

## Data files

- `data.json` — 100 weapons, single source of truth for the UI. Hand-merged from the sources below.
  Fields beyond the original scrape: `markers` (edition tags split out of `name`), `variantOf`
  (base model, `null` for base weapons), `mapLocationId` (Map Genie location).
- `variants.json` — variant → base model map with `source` and `confidence` per entry
  (`confirmed` = explicit textual source, `inferred` = deduced from identical stats).

## Sources used

Stats and images originally scraped from Game8 (0–5 scale, post-patch, includes Update 2.0 and
Cost of Hope weapons):

- https://game8.co/games/STALKER-2-Heart-of-Chornobyl/archives/486294 — all unique weapons
- https://game8.co/games/STALKER-2-Heart-of-Chornobyl/archives/485467 — best weapons tier list
- https://game8.co/games/STALKER-2-Heart-of-Chornobyl/archives/616306 — Cost of Hope new weapons

Fextralife (last updated 21 Feb 2025, pre-patch, 78 weapons; absolute numbers — damage per shot,
penetration, RPM, range; transparent PNG images used by the cards):

- https://stalker2.wiki.fextralife.com/Weapons
- https://stalker2.wiki.fextralife.com/Unique+Weapons

Map Genie (weapon locations; `mapLocationId` values come from the checklist):

- https://mapgenie.io/stalker-2-heart-of-chornobyl/checklist
- https://mapgenie.io/stalker-2-heart-of-chornobyl/guides/unique-weapons
- Map link format: `https://mapgenie.io/stalker-2-heart-of-chornobyl/maps/the-zone?locationIds=<id>`

Base-model attribution for weapons added by patches:

- https://www.keengamer.com/articles/guides/stalker-2-cost-of-hope-all-new-unique-weapon-locations/
- https://stalker.fandom.com/wiki/Fora-221
- https://steamcommunity.com/sharedfiles/filedetails/?id=3369960268 — in-game weapon ids

## Known gaps

- 22 weapons are missing from Fextralife entirely (Update 2.0 / Cost of Hope additions plus
  GP37V2, Honta's Drahunka, Kora-1911, Night Stalker, Three-Line Rifle); they keep Game8 images,
  which have a baked-in background.
- `Rifled Barrel` has no confirmed base model.
- Weapon type follows Game8, with one deliberate exception: the marksman platforms Mark 1 EMR,
  VS Vintar, SVDM-2 and SVU-MK S-3 (and their variants Partner, Merc, Veteran, Lynx, Maximum, Whip)
  are filed under DMR rather than Sniper Rifle. Sources also disagree on AKM-74U, Clusterfuck,
  Valik Lummox's AKM-74S, Gauss Gun and EM-1, where Game8 is kept.
- Grenades stay in `data.json` but are hidden in the UI (`HIDDEN_TYPES` in `src/weapons.ts`).
