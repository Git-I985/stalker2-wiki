import { useTable, type SortingState } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { SortBar, type SortButton } from "./SortBar";
import { createColumns, DEFAULT_SORTING, features, SORT_IDS } from "./sorting";
import { useObtained } from "./useObtained";
import { WeaponCard } from "./WeaponCard";
import {
  BASE_WEAPONS,
  CARD_COLUMN_WIDTH_REM,
  WEAPONS_PER_TYPE,
  WEAPON_TYPES,
  columnsFor,
  kebab,
  weapons,
  type Weapon,
} from "./weapons";

export default function App() {
  const { t, i18n } = useTranslation();
  const [sorting, setSorting] = useState<SortingState>(DEFAULT_SORTING);
  const { obtained, toggle } = useObtained();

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
    const groups = new Map<string, Weapon[]>(
      WEAPON_TYPES.map((type) => [type, []]),
    );
    for (const row of rows) groups.get(row.original.type)?.push(row.original);
    return groups;
  }, [rows]);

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
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-zone-line bg-zone-bg/95 px-4 py-3 backdrop-blur">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-mono text-sm tracking-[0.25em] text-zone-acid uppercase">
            {t("ui.title")}
          </h1>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] text-zone-dim">
              {t("ui.obtained", {
                done: weapons.filter((weapon) => obtained.has(weapon.id))
                  .length,
                total: weapons.length,
              })}
            </span>
            <LanguageSwitcher />
          </div>
        </div>
        <SortBar
          buttons={buttons}
          onReset={() => setSorting([])}
          active={sorting.length > 0}
          sortLabel={t("ui.sort")}
          resetLabel={t("ui.reset")}
        />
      </header>

      <main className="flex items-start gap-3 overflow-x-auto p-4">
        {WEAPON_TYPES.map((type) => {
          const group = byType.get(type) ?? [];
          const columnCount = columnsFor(group.length);
          return (
            <section
              key={type}
              className="shrink-0"
              style={{
                width: `${columnCount * CARD_COLUMN_WIDTH_REM + (columnCount - 1) * 0.5}rem`,
              }}
            >
              <h2 className="flex items-baseline justify-between gap-2 rounded-sm border border-zone-line bg-zone-panel px-2 py-1.5 font-mono text-[11px] tracking-widest text-zone-text uppercase">
                {t(`types.${type}`)}
                <span className="text-zone-dim">
                  {WEAPONS_PER_TYPE.get(type)}
                </span>
              </h2>
              <div className="gap-2 pt-2" style={{ columnCount }}>
                {group.map((weapon) => (
                  <WeaponCard
                    key={weapon.id}
                    weapon={weapon}
                    obtained={obtained}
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
