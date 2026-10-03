# stalker2-wiki

View-only weapon database for S.T.A.L.K.E.R. 2. Vite + React + TypeScript + Tailwind v4,
sorting via `@tanstack/react-table` v9, English/Russian UI via `react-i18next`.
Run: `bun dev`. Gates: `bun run build`, `bun run lint`.

## Data files

- `data.json` — 100 weapons, single source of truth for the UI. Hand-merged from the sources below.
  Every record is identified by `id`, a kebab slug (`vs-vintar`); display names live only in the
  locale files. `type`, `caliber` and `markers` are slugs too, so they double as translation keys.
  `markers` holds both kinds of tag in one array: rarity first (`missable`, `branch`, `endgame`,
  `questline`, `free-pickup`), then edition tags (`cost-of-hope`, `deluxe`, …). Only the rarity ones colour the
  card outline and carry a `markers.<tag>.hint` tooltip; edition tags are badges only.
  `variantOf` is `null` for a base weapon, otherwise `{ base, confidence, source }` — `base` is the
  base weapon's `id`, `confidence` is `confirmed` (explicit textual source) or `inferred` (deduced
  from identical Fextralife stats plus naming). This used to live in a separate `variants.json`.
- `src/i18n/en.json`, `src/i18n/ru.json` — one flat file per language. Keys are lowercase kebab
  slugs under seven prefixes plus the interface: `weapons.vs-vintar`, `types.assault-rifle`,
  `markers.deluxe`, `calibers.9-19`, `location.whip`, `obtain.whip`, `quests.e05-mq03`,
  `ui.column.rate-of-fire`. They are flat literal strings, not nested paths: `keySeparator` and
  `nsSeparator` are off in `src/i18n/index.ts`.
- `location.<id>` is where the weapon comes from, without a trailing period: "Region, spot" for a
  fixed place, or "Traders …/Enemies everywhere · Region, spot" for a common weapon with a free
  copy somewhere. It always renders after a map pin; the pin and place become a Map Genie link
  only when `mapLocationId` is set. `obtain.<id>` holds only what it takes to get it — quest,
  choice, key, code, guard — and renders as a separate note: plain `text-zone-dim` on a base card,
  the row's rarity text colour (`RARITY_STYLES[…].text`, else `NEUTRAL_NOTE`) on a variant row. Both are
  optional; a missing `obtain` renders nothing, a missing `location` shows `ui.location-unknown`.
  Every visible weapon has a `location` except Reyka, which no source places.
- `questWindow` in `data.json` is `null`, or `{ from, to }` for a weapon that can only be picked up
  during one quest or between two (both inclusive). The values are quest slugs from
  `src/quests.ts`, which lists both story lines in play order: `main` uses the game's journal ids
  (`E05_MQ03` → `e05-mq03`), `cost-of-hope` uses `coh-` slugs because the DLC ids are unknown.
  One inner array is one story slot; several ids in it are faction alternatives (or, in the DLC,
  quests running in parallel). The card shows an hourglass whose popover lists the whole line with
  the window highlighted. A window is only recorded when a source names its end; openings tied to a
  side quest (Partner, the Zalissya stashes lost when Zalissya falls) are left `null`.

## Progress

Three localStorage keys: `stalker2-obtained` and `stalker2-missed` (arrays of ids, mutually
exclusive — marking one clears the other) and `stalker2-hide-done` (`true` hides every obtained or
missed weapon; a card stays while its base or any variant is still open, and empty type columns
disappear).

## Localization

Nothing is identified by name: `variantOf`, `VARIANTS_BY_BASE` and the `stalker2-obtained` /
`stalker2-missed` localStorage keys are keyed by `id`, `RARITY_STYLES`, `EDITION_BADGES` and `HIDDEN_TYPES` by marker and type slugs.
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
the end of the story; `questline` = needs a multi-step chain of quests first, not a single side quest;
`free-pickup` = a unique variant that just lies in the world with no condition (a door or safe code, boards to break or a hint on how to reach the spot
does not count as one; edition-only weapons qualify, the badge already says so). It is the weakest
tag and is only set when none of the others apply; base weapons never get it, since traders sell
them. Tags come from the same
acquisition write-ups the data was built on: the Russian unique-weapon guide
(https://steamcommunity.com/sharedfiles/filedetails/?id=3373713511) for the base game, and the
Cost of Hope guides already listed above for the DLC. 48 of 100 weapons carry at least one tag (21 of
them `free-pickup`, derived from the `location`/`obtain` notes); all of them are
variants, so the highlight lands on the variant row rather than the card outline.

A Russian YouTube walkthrough of unique-weapon locations (screenshots supplied by the user, URL not
recorded) overrides the Steam guide for the 30 weapons it covers: it is the source of every
`obtain.<id>` note and of these tag changes — `branch` added to Merc, Sotnyk and Shah's Mate
(spare Docent), dropped from Unknown Stalker's AR416 (kill Pomor after the reward to keep both);
`missable` added to Partner and Whip (and to Merc, whose stash vanishes once Scar's group leaves the Rostok depot, per Russian fandom); `questline` added to Clusterfuck and GP37V2, dropped from
Spitter and Shah's Mate (one side quest each); `endgame` added to Encourage and Beast, since
"Down Below" (`E14_MQ02`, «Военный крот») is the point of no return, like Sotnyk's. Special got
`branch` by the user's call: the wounded stalker on the Mill can be killed or healed, the same
keep-or-spare choice that tags Drowned and Decider.
Quest names in the notes follow the game: Russian from the s2catalog dump (`sid_journal_*_Name`,
whose `E08_MQ01` misspells «проишествие»), English matched by quest id on
https://stalker.fandom.com/wiki/S.T.A.L.K.E.R._2:_Heart_of_Chornobyl_quests; English place names
come from the dump's `sid_locations_region_*_EnOnly_name` keys and the Game8 unique-weapon list.
The video places Rat Killer in the Red Forest Monolith infirmary, while the Steam guide and Game8
put it in Yaniv's Dusty cable tunnel — the note follows the video and is unconfirmed.

## Locations

`location.*` and `obtain.*` for the 30 weapons in the video follow the video. The rest come from
Game8 (per-weapon pages and the unique list), the Russian Steam guide, keengamer and rutab for
Cost of Hope, with Russian place names from the s2catalog dump (`sid_locations_*`). Unconfirmed or
disputed: AKM-74U's region (Hlynka filed under Garbage by its dump key), Buket's «Элеватор» (dump
key for Game8's "the Mill"), Dnipro's traders, SOFMOD's patch-1.4 drainpipe spot (one Game8 note
plus a Steam comment), AKM-9B's safe code (3456 per Game8 and keengamer, 3546 per rutab), Mriya and
Freedom's Bounty (rutab swaps their factions; Game8 and keengamer are followed), and the CNPP DLC
spots («станция водоочистки» is a translation — the dump predates the DLC). showgamer.com calls
Rifled Barrel a unique SPSA-14, which would close the gap below once a second source agrees.

## Quest windows

Quest order, ids and routes: the s2catalog dump (`sid_journal_*_Name`, Russian names), the id list
on https://stalker.fandom.com/wiki/S.T.A.L.K.E.R._2:_Heart_of_Chornobyl_quests (English names), and
https://game8.co/games/STALKER-2-Heart-of-Chornobyl/archives/484831 for order and branches. The
optional King of the Hill (`E03_MQ03`), the side-like `E02_MQ02_C01`/`C03` and the undocumented
`E09_MQ02` are left out; there is no `E13`. Cost of Hope order comes from the same Game8 page;
Russian names for its first eight quests are fandom page titles, the rest («В память о павших»,
«Статус-кво», «Опасный путь», «Дорога к центру бури», «Порох, пот и кровь», «Незваные гости»,
«Цена чуда») come from
https://rutab.net/b/games/2026/08/21/vse-osnovnye-i-pobochnye-missii-v-dopolnenii-stalker-2-cost-of-hope.html
and are not confirmed game strings.

Windows come from the Game8 unique-weapon list and per-weapon pages, fandom (EN and RU) weapon and
quest pages, and keengamer for the DLC. Merc's end («Рассвет нового дня», when Scar's group leaves
the depot) rests on the Russian fandom page alone, and Sotnyk's end (leaving the Enerhetyk) is
inferred from the Down Below route description. Whip's end follows the video and is disputed: Game8
says only "before leaving the house", Russian fandom has Skif returning to the Doctor later.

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
