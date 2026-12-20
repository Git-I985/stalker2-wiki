import { useTable, type SortingState } from "@tanstack/react-table";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { SiteHeader } from "./SiteHeader";
import { WeaponFilters } from "./WeaponFilters";
import { SortBar, type SortButton } from "./SortBar";
import { createColumns, DEFAULT_SORTING, features, SORT_IDS } from "./sorting";
import { useHiddenStatuses, useObtained } from "./useObtained";
import { WeaponCard } from "./WeaponCard";
import weaponIcons from "./weapon-types.svg?no-inline";
import {
  BASE_WEAPONS,
  CARD_COLUMN_WIDTH_REM,
  VARIANTS_BY_BASE,
  WEAPON_TYPES,
  columnsFor,
  kebab,
  weapons,
  type Weapon,
} from "./weapons";

type CardEntry = { weapon: Weapon; variants: Weapon[]; showBase: boolean };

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
  const [hidden, setHidden] = useHiddenStatuses();
  const [matchAll, setMatchAll] = useState(false);
  const [markers, setMarkers] = useState<string[]>([]);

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

  const { byType, markerCounts } = useMemo(() => {
    const markerCounts = new Map<string, number>();
    const visible = new Set<string>();
    for (const weapon of weapons) {
      const available =
        !(hidden.obtained && progress.obtained.has(weapon.id)) &&
        !(hidden.missed && progress.missed.has(weapon.id));
      // Count all available options, even when another marker is selected.
      for (const marker of weapon.markers) {
        markerCounts.set(marker, (markerCounts.get(marker) ?? 0) + Number(available));
      }
      if (!available) continue;
      const hasMarker = (marker: string) => weapon.markers.includes(marker);
      const matches = matchAll ? markers.every(hasMarker) : markers.some(hasMarker);
      if (!markers.length || matches) visible.add(weapon.id);
    }

    const groups = new Map<string, CardEntry[]>(
      WEAPON_TYPES.map((type) => [type, []]),
    );
    for (const { original: weapon } of rows) {
      const variants = (VARIANTS_BY_BASE.get(weapon.id) ?? []).filter(
        (variant) => visible.has(variant.id),
      );
      const showBase = visible.has(weapon.id);
      if (showBase || variants.length > 0) {
        groups
          .get(weapon.type)
          ?.push({ weapon, variants, showBase });
      }
    }
    return { byType: groups, markerCounts };
  }, [rows, hidden, progress, markers, matchAll]);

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
      <div className="weapon-tools font-sans text-sm">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-zone-muted tabular-nums first-letter:uppercase">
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
          <WeaponFilters
            hidden={hidden}
            onHiddenChange={setHidden}
            matchAll={matchAll}
            onMatchAllChange={setMatchAll}
            counts={markerCounts}
            selected={markers}
            onChange={setMarkers}
          />
        </div>
        <SortBar
          buttons={buttons}
          onReset={() => setSorting([])}
          active={sorting.length > 0}
          sortLabel={t("ui.sort")}
          resetLabel={t("ui.reset")}
        />
      </div>

      <main className="grid min-h-0 flex-1 grid-flow-col grid-rows-[max-content] auto-cols-max gap-4 overflow-auto scroll-pt-14 px-4 pb-4">
        {WEAPON_TYPES.every((type) => !byType.get(type)?.length) && (
          <p role="status" className="p-4 text-zone-muted">{t("ui.no-matches")}</p>
        )}
        {WEAPON_TYPES.map((type) => {
          const group = byType.get(type) ?? [];
          if (!group.length) return null;
          const columnCount = columnsFor(group.length);
          return (
            <section
              key={type}
              className="pt-4"
              style={{
                width: `${columnCount * CARD_COLUMN_WIDTH_REM + (columnCount - 1) * 0.75}rem`,
              }}
            >
              <h2 className="glass-panel weapon-column-heading sticky top-2 z-20 flex items-center gap-1.5 rounded-2xl px-2.5 py-2.5 font-sans text-base leading-6 font-semibold tracking-tight text-zone-title">
                <svg aria-hidden="true" className="h-6 w-12 shrink-0 text-zone-acid" viewBox="0 0 40 20">
                  <use href={`${weaponIcons}#${type}`} />
                </svg>
                {t(`types.${type}`)}
                <span className="ml-auto text-[15px] font-normal text-zone-muted tabular-nums">
                  {group.reduce((sum, entry) => sum + Number(entry.showBase) + entry.variants.length, 0)}
                </span>
              </h2>
              <div className="gap-3 pt-3" style={{ columnCount }}>
                {group.map(({ weapon, variants, showBase }) => (
                  <WeaponCard
                    key={weapon.id}
                    weapon={weapon}
                    showBase={showBase}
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
