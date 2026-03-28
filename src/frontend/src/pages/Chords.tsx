import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { FretboardDiagram } from "../components/FretboardDiagram";
import { CHORD_DATABASE, CHORD_TYPES, TYPE_LABELS } from "../data/chords";
import type { ChordData } from "../data/chords";
import { useActor } from "../hooks/useActor";

export function Chords() {
  const { actor } = useActor();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("Tous");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [selected, setSelected] = useState<ChordData | null>(null);

  useEffect(() => {
    if (actor) {
      actor
        .listFavoriteChords()
        .then(setFavorites)
        .catch(() => {});
    }
  }, [actor]);

  const filtered = CHORD_DATABASE.filter((c) => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === "Tous" || c.type === typeFilter;
    return matchSearch && matchType;
  });

  const toggleFavorite = async (chordName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!actor) return;
    const isFav = favorites.includes(chordName);
    try {
      if (isFav) {
        await actor.removeFavoriteChord(chordName);
        setFavorites((f) => f.filter((x) => x !== chordName));
      } else {
        await actor.saveFavoriteChord(chordName);
        setFavorites((f) => [...f, chordName]);
        toast.success(`${chordName} ajout\u00e9 aux favoris`);
      }
    } catch {
      toast.error("Erreur lors de la mise \u00e0 jour des favoris");
    }
  };

  const visibleTypes = CHORD_TYPES.filter(
    (t) => t === "Tous" || CHORD_DATABASE.some((c) => c.type === t),
  );

  return (
    <div className="px-4 py-6">
      <h1
        className="text-xl font-bold font-display mb-1"
        style={{ color: "oklch(0.72 0.12 75)" }}
      >
        Biblioth\u00e8que d'Accords
      </h1>
      <p className="text-sm mb-4" style={{ color: "oklch(0.55 0.008 250)" }}>
        {CHORD_DATABASE.length} accords disponibles
      </p>

      <Input
        placeholder="Rechercher un accord (ex: Am7, G...)"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-3"
        style={{
          background: "oklch(0.14 0.010 250)",
          border: "1px solid oklch(0.25 0.015 250)",
          color: "oklch(0.92 0.005 250)",
        }}
      />

      <div
        className="flex gap-2 mb-5 overflow-x-auto pb-1"
        style={{ scrollbarWidth: "none" }}
      >
        {visibleTypes.map((type) => (
          <button
            type="button"
            key={type}
            onClick={() => setTypeFilter(type)}
            className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all"
            style={{
              background:
                typeFilter === type
                  ? "oklch(0.72 0.12 75)"
                  : "oklch(0.14 0.010 250)",
              color:
                typeFilter === type
                  ? "oklch(0.12 0.005 250)"
                  : "oklch(0.65 0.008 250)",
              border:
                typeFilter === type
                  ? "none"
                  : "1px solid oklch(0.25 0.015 250)",
            }}
          >
            {TYPE_LABELS[type] || type}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-3">
        {filtered.map((chord) => (
          <button
            type="button"
            key={chord.name}
            onClick={() => setSelected(chord)}
            className="relative rounded-2xl p-2 transition-all active:scale-95"
            style={{
              background: "oklch(0.14 0.010 250)",
              border: `1px solid ${favorites.includes(chord.name) ? "oklch(0.72 0.12 75 / 0.4)" : "oklch(0.22 0.012 250)"}`,
            }}
          >
            <FretboardDiagram chord={chord} size="small" />
            <button
              type="button"
              onClick={(e) => toggleFavorite(chord.name, e)}
              className="absolute top-1.5 right-1.5 text-base leading-none"
              style={{ opacity: favorites.includes(chord.name) ? 1 : 0.3 }}
            >
              \u2605
            </button>
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div
          className="text-center py-12"
          style={{ color: "oklch(0.45 0.008 250)" }}
        >
          Aucun accord trouv\u00e9
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent
          style={{
            background: "oklch(0.14 0.010 250)",
            border: "1px solid oklch(0.25 0.015 250)",
            color: "oklch(0.92 0.005 250)",
          }}
        >
          <DialogHeader>
            <DialogTitle
              style={{ color: "oklch(0.72 0.12 75)", fontSize: "1.5rem" }}
            >
              {selected?.name}
            </DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="flex flex-col items-center gap-4">
              <FretboardDiagram chord={selected} size="large" />
              <div className="w-full text-sm space-y-2">
                <div className="flex justify-between">
                  <span style={{ color: "oklch(0.55 0.008 250)" }}>Type</span>
                  <span style={{ color: "oklch(0.85 0.005 250)" }}>
                    {TYPE_LABELS[selected.type] || selected.type}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: "oklch(0.55 0.008 250)" }}>
                    Tonique
                  </span>
                  <span style={{ color: "oklch(0.85 0.005 250)" }}>
                    {selected.root}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: "oklch(0.55 0.008 250)" }}>Cordes</span>
                  <span
                    style={{
                      color: "oklch(0.85 0.005 250)",
                      fontFamily: "monospace",
                    }}
                  >
                    {selected.frets
                      .map((f) => (f === -1 ? "X" : f === 0 ? "O" : f))
                      .join(" ")}
                  </span>
                </div>
                {selected.barre && (
                  <div className="flex justify-between">
                    <span style={{ color: "oklch(0.55 0.008 250)" }}>
                      Barr\u00e9
                    </span>
                    <span style={{ color: "oklch(0.85 0.005 250)" }}>
                      Case {selected.barre}
                    </span>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={(e) => {
                  if (selected)
                    toggleFavorite(
                      selected.name,
                      e as unknown as React.MouseEvent,
                    );
                }}
                className="w-full py-2.5 rounded-xl font-semibold text-sm transition-all"
                style={{
                  background: favorites.includes(selected.name)
                    ? "oklch(0.72 0.12 75 / 0.2)"
                    : "oklch(0.72 0.12 75)",
                  color: favorites.includes(selected.name)
                    ? "oklch(0.72 0.12 75)"
                    : "oklch(0.12 0.005 250)",
                  border: favorites.includes(selected.name)
                    ? "1px solid oklch(0.72 0.12 75 / 0.5)"
                    : "none",
                }}
              >
                {favorites.includes(selected.name)
                  ? "\u2605 Retirer des favoris"
                  : "\u2606 Ajouter aux favoris"}
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
