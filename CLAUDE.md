# stalker2-wiki

View-only weapon database for S.T.A.L.K.E.R. 2. Vite + React + TypeScript + Tailwind v4,
sorting via `@tanstack/react-table` v9, English/Russian UI via `react-i18next`.
Run: `bun dev`. Gates: `bun run build`, `bun run lint`.

## Data files

- `data.json` — 100 weapons, single source of truth for the UI. Hand-merged from the sources below.
  Every record is identified by `id`, a kebab slug (`vs-vintar`); display names live only in the
  locale files. `type`, `caliber` and `markers` are slugs too, so they double as translation keys.
  `markers` holds both kinds of tag in one array: rarity first (`missable`, `branch`, `endgame`,
  `questline`), then edition tags (`cost-of-hope`, `deluxe`, …). Only the rarity ones colour the
  card outline and carry a `markers.<tag>.hint` tooltip; edition tags are badges only.
  `variantOf` is `null` for a base weapon, otherwise `{ base, confidence, source }` — `base` is the
  base weapon's `id`, `confidence` is `confirmed` (explicit textual source) or `inferred` (deduced
  from identical Fextralife stats plus naming). This used to live in a separate `variants.json`.
- `src/i18n/en.json`, `src/i18n/ru.json` — one flat file per language. Keys are lowercase kebab
  slugs under four prefixes plus the interface: `weapons.vs-vintar`, `types.assault-rifle`,
  `markers.deluxe`, `calibers.9-19`, `ui.column.rate-of-fire`. They are flat literal strings, not
  nested paths: `keySeparator` and `nsSeparator` are off in `src/i18n/index.ts`.

## Localization

Nothing is identified by name: `variantOf`, `VARIANTS_BY_BASE` and the `stalker2-obtained`
localStorage key are keyed by `id`, `RARITY_STYLES`, `EDITION_BADGES` and `HIDDEN_TYPES` by marker and type slugs.
Names exist only in the locale files, so switching language never disturbs saved progress.
`useObtained` maps any leftover name-keyed entries onto ids on read, so progress saved before ids
existed is not lost.

The language follows the browser until the switcher is clicked: i18next detection has `caches: []`,
and `rememberLanguage` in `src/i18n/index.ts` writes the `stalker2-language` key only on an explicit
choice. Name sorting uses `Intl.Collator` with `ignorePunctuation`, because most Russian names are
wrapped in guillemets («Фора-221») that would otherwise sort ahead of every unquoted name.

Russian strings reproduce the game's own localization. Sources, in priority order:

- https://github.com/Orrin19/s2catalog — `src/assets/current/ru.json`, a dump of the game's Russian
  localization strings (60 814 keys; weapon names under `sid_items_Gun*_name`). Joined to
  `data.json` through the in-game item ids in the Steam "All Items" guide
  (https://steamcommunity.com/sharedfiles/filedetails/?id=3369960268). Covers 79 of 100 names plus
  the stat terms: Урон, Точность, Скорострельность, кг, and calibers in game spelling (`12/70`).
- https://rutab.net/b/games/2026/08/25/vse-unikalnoe-oruzhie-v-dopolnenii-stalker-2-cena-nadezhdy.html
  — Russian Cost of Hope guide; 12 DLC names, matched one-to-one by quest description against the
  English guides.
- https://stalker.fandom.com/ru/ and https://showgamer.com/guides/5214-luchshee-oruzhie-v-stalker-2-cost-of-hope
  — Update 2.0 names and the Latin-script ones (`ARev`, `GP3A`, `Kora-1911`, `Night Stalker`).

The dump predates Update 2.0 and Cost of Hope, which is why 21 names come from the other sources.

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

## Rarity markers

`missable` = gone for good if you leave the area or skip the body; `branch` = locked behind a story
or faction decision, so one run cannot collect every option; `endgame` = only reachable at or after
the end of the story; `questline` = needs a multi-step chain of quests first, not a single side quest. Tags come from the same
acquisition write-ups the data was built on: the Russian unique-weapon guide
(https://steamcommunity.com/sharedfiles/filedetails/?id=3373713511) for the base game, and the
Cost of Hope guides already listed above for the DLC. 23 of 100 weapons carry at least one tag; all of them are
variants, so the highlight lands on the variant row rather than the card outline.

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
- Five Russian names are not confirmed against the game's own text and are the first thing to fix
  when a post-2.0 localization dump appears: `Jagerblick` → «Ягерблик», `Leichtfuchs` → «Ляйхтфукс»
  and `Luftgarde` → «Люфтгарде» (rutab.net transliterates, showgamer.com keeps Latin);
  `Freedom's Bounty` → «Добыча Свободы» (showgamer.com says «Награда Свободы»); `GP37V2` is left in
  Latin because the game keeps `GP37` in Latin.
- `Handiness` is a Game8 stat with no in-game counterpart; rendered as «Удобство». `DMR` is not an
  in-game category either and is rendered as «Марксманские винтовки».
