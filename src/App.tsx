import { useTable, type SortingState } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { SortBar, type SortButton } from "./SortBar";
import { columns, DEFAULT_SORTING, features, SORT_IDS } from "./sorting";
import { useObtained } from "./useObtained";
import { WeaponCard } from "./WeaponCard";
import {
  BASE_WEAPONS,
  CARD_COLUMN_WIDTH_REM,
  COLUMN_LABELS,
  WEAPONS_PER_TYPE,
  WEAPON_TYPES,
  columnsFor,
  weapons,
  type Weapon,
} from "./weapons";

export default function App() {
  const [sorting, setSorting] = useState<SortingState>(DEFAULT_SORTING);
  const { obtained, toggle } = useObtained();

  const table = useTable({
    features,
    columns,
    data: BASE_WEAPONS,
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
      label: COLUMN_LABELS[id as keyof typeof COLUMN_LABELS],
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
            S.T.A.L.K.E.R. 2 · Weapon Database
          </h1>
          <span className="font-mono text-[11px] text-zone-dim">
            obtained{" "}
            {weapons.filter((weapon) => obtained.has(weapon.name)).length} /{" "}
            {weapons.length}
          </span>
        </div>
        <SortBar
          buttons={buttons}
          onReset={() => setSorting([])}
          active={sorting.length > 0}
        />
      </header>

      <main className="flex items-start gap-3 overflow-x-auto p-4">
        {WEAPON_TYPES.map((type) => {
          const group = byType.get(type) ?? [];
          const columns = columnsFor(group.length);
          return (
            <section
              key={type}
              className="shrink-0"
              style={{
                width: `${columns * CARD_COLUMN_WIDTH_REM + (columns - 1) * 0.5}rem`,
              }}
            >
              <h2 className="flex items-baseline justify-between rounded-sm border border-zone-line bg-zone-panel px-2 py-1.5 font-mono text-[11px] tracking-widest text-zone-text uppercase">
                {type}
                <span className="text-zone-dim">
                  {WEAPONS_PER_TYPE.get(type)}
                </span>
              </h2>
              <div className="gap-2 pt-2" style={{ columnCount: columns }}>
                {group.map((weapon) => (
                  <WeaponCard
                    key={weapon.name}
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
