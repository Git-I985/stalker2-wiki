import { useTable, type SortingState } from "@tanstack/react-table";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { SiteHeader } from "./SiteHeader";
import { SortBar, type SortButton } from "./SortBar";
import { createColumns, DEFAULT_SORTING, features, SORT_IDS } from "./sorting";
import { isDone, useHideDone, useObtained } from "./useObtained";
import { WeaponCard } from "./WeaponCard";
import weaponIcons from "./weapon-types.svg?no-inline";
import {
  BASE_WEAPONS,
  CARD_COLUMN_WIDTH_REM,
  VARIANTS_BY_BASE,
  WEAPONS_PER_TYPE,
  WEAPON_TYPES,
  columnsFor,
  kebab,
  weapons,
  type Weapon,
} from "./weapons";

type CardEntry = { weapon: Weapon; variants: Weapon[]; open: number };

const QuestMap = lazy(() => import("./quests/QuestMap"));

const route = /\/(quests|weapons)(?:\/index\.html|\/)?$/.exec(location.pathname);
const onMap = route?.[1] === "quests";

// Keep the default page at its own URL, including under a GitHub Pages subpath.
if (!route) {
  history.replaceState(null, "", "./weapons" + location.search);
}

export default function App() {
  const { t, i18n } = useTranslation();
  const title = t(onMap ? "ui.quest-map" : "ui.weapons");

  useEffect(() => {
    document.documentElement.lang = i18n.resolvedLanguage ?? "en";
    document.title = `S.T.A.L.K.E.R. 2 · ${title}`;
  }, [title, i18n.resolvedLanguage]);

  return (
    <>
      <SiteHeader onMap={onMap} />
      <h1 className="sr-only">{title}</h1>
      {onMap ? (
        <Suspense fallback={<p role="status" className="p-4 font-mono">{t("map.loading")}</p>}>
          <QuestMap />
        </Suspense>
      ) : <WeaponDatabase />}
    </>
  );
}

function WeaponDatabase() {
  const { t, i18n } = useTranslation();
  const [sorting, setSorting] = useState<SortingState>(DEFAULT_SORTING);
  const { progress, toggle } = useObtained();
  const [hideDone, setHideDone] = useHideDone();

  const language = i18n.resolvedLanguage ?? "en";

  const { columns, data } = useMemo(
    () => ({
      columns: createColumns((id) => t(`weapons.${id}`), language),
      // Rows must be rebuilt too: the table caches accessor values until `data` changes identity.
      data: [...BASE_WEAPONS],
    }),
    [t, language],
  );

  const table = useTable({
    features,
    columns,
    data,
    state: { sorting },
    onSortingChange: setSorting,
  });

  const rows = table.getRowModel().rows;

  const byType = useMemo(() => {
    const groups = new Map<string, CardEntry[]>(
      WEAPON_TYPES.map((type) => [type, []]),
    );
    for (const { original: weapon } of rows) {
      const variants = (VARIANTS_BY_BASE.get(weapon.id) ?? []).filter(
        (variant) => !hideDone || !isDone(progress, variant.id),
      );
      const showBase = !hideDone || !isDone(progress, weapon.id);
      if (showBase || variants.length > 0) {
        groups
          .get(weapon.type)
          ?.push({ weapon, variants, open: Number(showBase) + variants.length });
      }
    }
    return groups;
  }, [rows, hideDone, progress]);

  const highlighted = useMemo(
    () => new Set(sorting.map((entry) => entry.id)),
    [sorting],
  );

  const buttons: SortButton[] = SORT_IDS.map((id) => {
    const column = table.getColumn(id)!;
    return {
      id,
      label: t(`ui.column.${kebab(id)}`),
      direction: column.getIsSorted(),
      index: column.getSortIndex(),
      toggle: () => column.toggleSorting(undefined, true),
    };
  });

  return (
    <div className="weapon-database zone-terrain">
      <div className="weapon-tools">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-[11px] text-zone-dim">
            {t("ui.obtained", {
              done: weapons.filter((weapon) =>
                progress.obtained.has(weapon.id),
              ).length,
              total: weapons.length,
            })}
            {" · "}
            {t("ui.missed", {
              count: weapons.filter((weapon) =>
                progress.missed.has(weapon.id),
              ).length,
            })}
          </span>
          <button
            type="button"
            aria-pressed={hideDone}
            onClick={() => setHideDone(!hideDone)}
            className={`cursor-pointer rounded-sm border px-2 py-0.5 font-mono text-[10px] transition-colors ${
              hideDone
                ? "border-zone-acid bg-zone-acid/10 text-zone-acid"
                : "border-zone-line bg-zone-panel text-zone-dim hover:border-zone-dim hover:text-zone-text"
            }`}
          >
            {t("ui.hide-done")}
          </button>
        </div>
        <SortBar
          buttons={buttons}
          onReset={() => setSorting([])}
          active={sorting.length > 0}
          sortLabel={t("ui.sort")}
          resetLabel={t("ui.reset")}
        />
      </div>

      <main className="flex min-h-0 flex-1 items-start gap-3 overflow-auto p-4">
        {WEAPON_TYPES.map((type) => {
          const group = byType.get(type) ?? [];
          if (hideDone && group.length === 0) return null;
          const columnCount = columnsFor(group.length);
          return (
            <section
              key={type}
              className="shrink-0"
              style={{
                width: `${columnCount * CARD_COLUMN_WIDTH_REM + (columnCount - 1) * 0.5}rem`,
              }}
            >
              <h2 className="flex items-center gap-2 rounded-sm border border-zone-line bg-zone-panel px-2 py-1.5 font-mono text-[11px] tracking-widest text-zone-text uppercase">
                <svg aria-hidden="true" className="h-5 w-10 shrink-0 text-zone-acid" viewBox="0 0 40 20">
                  <use href={`${weaponIcons}#${type}`} />
                </svg>
                {t(`types.${type}`)}
                <span className="ml-auto text-zone-dim">
                  {hideDone
                    ? group.reduce((sum, entry) => sum + entry.open, 0)
                    : WEAPONS_PER_TYPE.get(type)}
                </span>
              </h2>
              <div className="gap-2 pt-2" style={{ columnCount }}>
                {group.map(({ weapon, variants }) => (
                  <WeaponCard
                    key={weapon.id}
                    weapon={weapon}
                    variants={variants}
                    progress={progress}
                    highlighted={highlighted}
                    onToggle={toggle}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
}
