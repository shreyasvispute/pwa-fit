import { useMemo, useState } from 'react';
import { CATALOG } from '../data/catalog';
import { AnimatedExerciseImage } from '../components/AnimatedExerciseImage';

type Props = {
  /** Already-in-routine exercise ids (shown as already added, can still pick again). */
  existingIds: string[];
  onCancel: () => void;
  onConfirm: (selectedIds: string[]) => void;
  title?: string;
};

export function ExercisePicker({ existingIds, onCancel, onConfirm, title = 'Add exercises' }: Props) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState('');
  const [activeGroup, setActiveGroup] = useState<string | 'all'>('all');

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG.map((g) => ({
      ...g,
      exercises: g.exercises.filter((ex) => {
        if (activeGroup !== 'all' && activeGroup !== g.id) return false;
        if (!q) return true;
        return (
          ex.name.toLowerCase().includes(q) ||
          ex.primary.toLowerCase().includes(q)
        );
      })
    })).filter((g) => g.exercises.length > 0);
  }, [query, activeGroup]);

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const confirm = () => {
    if (selected.size === 0) return;
    onConfirm(Array.from(selected));
  };

  const existing = new Set(existingIds);

  return (
    <div className="fixed inset-0 bg-surface-alt flex flex-col">
      {/* Top bar */}
      <div className="safe-top px-4 pt-3 pb-2 bg-surface border-b border-line">
        <div className="max-w-md mx-auto">
        <div className="flex items-center gap-3">
          <button
            onClick={onCancel}
            className="tap no-select w-10 h-10 rounded-2xl bg-surface-sunken border border-line flex items-center justify-center text-ink"
            aria-label="Cancel"
          >
            ←
          </button>
          <div className="flex-1 min-w-0">
            <div className="font-display font-extrabold text-lg text-ink leading-tight">{title}</div>
            <div className="text-ink-muted text-xs">{selected.size} selected</div>
          </div>
        </div>
        {/* Search */}
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search exercises…"
          className="mt-3 w-full bg-surface-sunken border border-line rounded-2xl px-4 h-11 text-ink placeholder:text-ink-muted/60 outline-none focus:ring-2 focus:ring-brand/30"
        />
        {/* Group chips */}
        <div className="mt-3 -mx-4 px-4 flex gap-2 overflow-x-auto no-scrollbar">
          <Chip
            active={activeGroup === 'all'}
            onClick={() => setActiveGroup('all')}
            label="All"
          />
          {CATALOG.map((g) => (
            <Chip
              key={g.id}
              active={activeGroup === g.id}
              onClick={() => setActiveGroup(g.id)}
              label={`${g.emoji} ${g.label}`}
            />
          ))}
        </div>
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-md mx-auto px-4 pt-3 pb-28">
        {groups.length === 0 ? (
          <div className="text-center text-ink-muted text-sm mt-12">No matches.</div>
        ) : (
          groups.map((g) => (
            <div key={g.id} className="mb-5">
              <div className="text-xs uppercase tracking-wider text-ink-muted font-bold mb-2 sticky top-0 bg-surface-alt py-1">
                {g.emoji} {g.label}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {g.exercises.map((ex) => {
                  const isSel = selected.has(ex.id);
                  const wasInRoutine = existing.has(ex.id);
                  return (
                    <button
                      key={ex.id}
                      onClick={() => toggle(ex.id)}
                      className={`tap no-select text-left rounded-2xl bg-surface border shadow-card overflow-hidden transition-all ${
                        isSel ? 'border-brand ring-2 ring-brand/30' : 'border-line'
                      }`}
                    >
                      <div className="relative aspect-square bg-surface-sunken">
                        <AnimatedExerciseImage
                          slug={ex.imageSlug}
                          alt={ex.name}
                          intervalMs={isSel ? 600 : 0}
                          fit="contain"
                          className="w-full h-full"
                        />
                        {/* Checkmark overlay */}
                        <div
                          className={`absolute top-1.5 right-1.5 w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all ${
                            isSel
                              ? 'bg-brand border-white text-white animate-pop'
                              : 'bg-white/80 border-line text-transparent'
                          }`}
                        >
                          ✓
                        </div>
                        {wasInRoutine && (
                          <div className="absolute bottom-1.5 left-1.5 text-[10px] font-bold uppercase tracking-wider bg-black/60 text-white px-1.5 py-0.5 rounded">
                            in routine
                          </div>
                        )}
                      </div>
                      <div className="px-2.5 py-2">
                        <div className="font-display font-bold text-sm text-ink leading-tight line-clamp-2">
                          {ex.name}
                        </div>
                        <div className="text-ink-muted text-[11px] mt-0.5">{ex.primary}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
        </div>
      </div>

      {/* Sticky confirm bar */}
      <div className="absolute left-0 right-0 bottom-0 safe-bottom bg-surface border-t border-line px-4 pt-3 pb-3">
        <div className="max-w-md mx-auto">
        <button
          onClick={confirm}
          disabled={selected.size === 0}
          className={`tap no-select w-full py-4 rounded-2xl font-display font-extrabold text-lg transition-all ${
            selected.size > 0
              ? 'bg-brand text-white shadow-edge active:translate-y-[2px] active:shadow-none'
              : 'bg-surface-sunken text-ink-muted'
          }`}
        >
          {selected.size === 0
            ? 'Pick exercises'
            : `Add ${selected.size} exercise${selected.size === 1 ? '' : 's'}`}
        </button>
        </div>
      </div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  label
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`tap no-select shrink-0 h-9 px-3 rounded-full text-sm font-bold border transition-all ${
        active
          ? 'bg-brand text-white border-brand'
          : 'bg-surface text-ink border-line'
      }`}
    >
      {label}
    </button>
  );
}
