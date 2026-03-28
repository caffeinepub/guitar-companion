import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import { FretboardDiagram } from "../components/FretboardDiagram";
import { ScaleFretboard } from "../components/ScaleFretboard";
import { CHORD_DATABASE } from "../data/chords";
import {
  ALL_KEYS,
  SCALES,
  generateProgression,
  getScaleNotes,
  getScalePositions,
} from "../utils/musicTheory";
import type { Progression } from "../utils/musicTheory";

const STYLES = ["rock", "pop", "jazz", "blues", "folk", "latin"];
const STYLE_LABELS: Record<string, string> = {
  rock: "Rock",
  pop: "Pop",
  jazz: "Jazz",
  blues: "Blues",
  folk: "Folk",
  latin: "Latin",
};

function findChordData(name: string) {
  return (
    CHORD_DATABASE.find((c) => c.name === name) ||
    CHORD_DATABASE.find(
      (c) =>
        name.startsWith(c.root) &&
        c.type === (name.includes("m") ? "minor" : "major"),
    ) ||
    null
  );
}

export function Progressions() {
  const [key, setKey] = useState("C");
  const [style, setStyle] = useState("rock");
  const [progression, setProgression] = useState<Progression | null>(null);
  const [scaleKey, setScaleKey] = useState("pentatonicMinor");

  const handleGenerate = () => {
    setProgression(generateProgression(key, style));
  };

  const scaleNotes = getScaleNotes(key, SCALES[scaleKey].intervals);
  const scalePositions = getScalePositions(key, SCALES[scaleKey].intervals);
  const rootPositions = scalePositions.filter((pos) => {
    const keyIdx = [
      "C",
      "C#",
      "D",
      "D#",
      "E",
      "F",
      "F#",
      "G",
      "G#",
      "A",
      "A#",
      "B",
    ].indexOf(key);
    const strNotes = [4, 9, 14, 19, 23, 28];
    return (strNotes[pos.string] + pos.fret) % 12 === keyIdx;
  });

  return (
    <div className="px-4 py-6">
      <h1
        className="text-xl font-bold font-display mb-1"
        style={{ color: "oklch(0.72 0.12 75)" }}
      >
        Progressions & Gammes
      </h1>

      <Tabs defaultValue="progressions">
        <TabsList
          className="w-full mb-5"
          style={{ background: "oklch(0.14 0.010 250)" }}
        >
          <TabsTrigger
            value="progressions"
            className="flex-1"
            style={{ color: "oklch(0.65 0.008 250)" }}
          >
            Progressions
          </TabsTrigger>
          <TabsTrigger
            value="scales"
            className="flex-1"
            style={{ color: "oklch(0.65 0.008 250)" }}
          >
            Gammes
          </TabsTrigger>
        </TabsList>

        <TabsContent value="progressions">
          {/* Controls */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <p
                className="text-xs mb-1 block"
                style={{ color: "oklch(0.55 0.008 250)" }}
              >
                TONALITÉ
              </p>
              <Select value={key} onValueChange={setKey}>
                <SelectTrigger
                  style={{
                    background: "oklch(0.14 0.010 250)",
                    border: "1px solid oklch(0.25 0.015 250)",
                    color: "oklch(0.92 0.005 250)",
                  }}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent
                  style={{
                    background: "oklch(0.14 0.010 250)",
                    border: "1px solid oklch(0.25 0.015 250)",
                  }}
                >
                  {ALL_KEYS.map((k) => (
                    <SelectItem
                      key={k}
                      value={k}
                      style={{ color: "oklch(0.92 0.005 250)" }}
                    >
                      {k}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <p
                className="text-xs mb-1 block"
                style={{ color: "oklch(0.55 0.008 250)" }}
              >
                STYLE
              </p>
              <Select value={style} onValueChange={setStyle}>
                <SelectTrigger
                  style={{
                    background: "oklch(0.14 0.010 250)",
                    border: "1px solid oklch(0.25 0.015 250)",
                    color: "oklch(0.92 0.005 250)",
                  }}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent
                  style={{
                    background: "oklch(0.14 0.010 250)",
                    border: "1px solid oklch(0.25 0.015 250)",
                  }}
                >
                  {STYLES.map((s) => (
                    <SelectItem
                      key={s}
                      value={s}
                      style={{ color: "oklch(0.92 0.005 250)" }}
                    >
                      {STYLE_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            onClick={handleGenerate}
            className="w-full mb-5 font-bold rounded-xl"
            style={{
              background: "oklch(0.72 0.12 75)",
              color: "oklch(0.12 0.005 250)",
            }}
          >
            ✨ Générer une progression
          </Button>

          {progression && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div
                    className="font-semibold"
                    style={{ color: "oklch(0.85 0.005 250)" }}
                  >
                    {progression.name}
                  </div>
                  <div
                    className="text-xs"
                    style={{ color: "oklch(0.55 0.008 250)" }}
                  >
                    Tonalité de {key}
                  </div>
                </div>
                <div
                  className="text-xs font-mono"
                  style={{ color: "oklch(0.72 0.12 75)" }}
                >
                  {progression.romanNumerals.join(" – ")}
                </div>
              </div>

              <div className="flex gap-3 flex-wrap">
                {progression.chords.map((chordName, i) => {
                  const chordData = findChordData(chordName);
                  return (
                    <div key={i} className="flex flex-col items-center gap-1">
                      {chordData ? (
                        <FretboardDiagram chord={chordData} size="small" />
                      ) : (
                        <div
                          className="w-20 h-24 rounded-xl flex items-center justify-center text-sm font-bold"
                          style={{
                            background: "oklch(0.14 0.010 250)",
                            border: "1px solid oklch(0.25 0.015 250)",
                            color: "oklch(0.72 0.12 75)",
                          }}
                        >
                          {chordName}
                        </div>
                      )}
                      <span
                        className="text-xs"
                        style={{ color: "oklch(0.55 0.008 250)" }}
                      >
                        {progression.romanNumerals[i]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {!progression && (
            <div
              className="rounded-2xl p-8 text-center"
              style={{
                background: "oklch(0.12 0.008 250)",
                border: "1px dashed oklch(0.25 0.015 250)",
              }}
            >
              <div className="text-3xl mb-3">🎼</div>
              <p style={{ color: "oklch(0.50 0.008 250)" }}>
                Sélectionnez une tonalité et un style,
                <br />
                puis générez votre progression
              </p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="scales">
          {/* Scale controls */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <p
                className="text-xs mb-1 block"
                style={{ color: "oklch(0.55 0.008 250)" }}
              >
                TONALITÉ
              </p>
              <Select value={key} onValueChange={setKey}>
                <SelectTrigger
                  style={{
                    background: "oklch(0.14 0.010 250)",
                    border: "1px solid oklch(0.25 0.015 250)",
                    color: "oklch(0.92 0.005 250)",
                  }}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent
                  style={{
                    background: "oklch(0.14 0.010 250)",
                    border: "1px solid oklch(0.25 0.015 250)",
                  }}
                >
                  {ALL_KEYS.map((k) => (
                    <SelectItem
                      key={k}
                      value={k}
                      style={{ color: "oklch(0.92 0.005 250)" }}
                    >
                      {k}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <p
                className="text-xs mb-1 block"
                style={{ color: "oklch(0.55 0.008 250)" }}
              >
                GAMME
              </p>
              <Select value={scaleKey} onValueChange={setScaleKey}>
                <SelectTrigger
                  style={{
                    background: "oklch(0.14 0.010 250)",
                    border: "1px solid oklch(0.25 0.015 250)",
                    color: "oklch(0.92 0.005 250)",
                  }}
                >
                  <SelectValue placeholder={SCALES[scaleKey]?.name} />
                </SelectTrigger>
                <SelectContent
                  style={{
                    background: "oklch(0.14 0.010 250)",
                    border: "1px solid oklch(0.25 0.015 250)",
                  }}
                >
                  {Object.entries(SCALES).map(([k, v]) => (
                    <SelectItem
                      key={k}
                      value={k}
                      style={{ color: "oklch(0.92 0.005 250)" }}
                    >
                      {v.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Scale info */}
          <div
            className="rounded-xl p-3 mb-4"
            style={{
              background: "oklch(0.14 0.010 250)",
              border: "1px solid oklch(0.25 0.015 250)",
            }}
          >
            <div
              className="text-sm font-semibold mb-2"
              style={{ color: "oklch(0.85 0.005 250)" }}
            >
              {key} {SCALES[scaleKey]?.name}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {scaleNotes.map((note, i) => (
                <span
                  key={i}
                  className="px-2.5 py-0.5 rounded-full text-xs font-bold"
                  style={{
                    background:
                      i === 0
                        ? "oklch(0.60 0.18 25 / 0.25)"
                        : "oklch(0.72 0.12 75 / 0.15)",
                    color:
                      i === 0 ? "oklch(0.75 0.15 25)" : "oklch(0.72 0.12 75)",
                    border:
                      i === 0
                        ? "1px solid oklch(0.60 0.18 25 / 0.4)"
                        : "1px solid oklch(0.72 0.12 75 / 0.3)",
                  }}
                >
                  {note}
                </span>
              ))}
            </div>
          </div>

          {/* Fretboard */}
          <div className="rounded-xl overflow-hidden">
            <ScaleFretboard
              positions={scalePositions}
              rootPositions={rootPositions}
            />
          </div>
          <p
            className="text-xs mt-2 text-center"
            style={{ color: "oklch(0.40 0.008 250)" }}
          >
            <span style={{ color: "oklch(0.75 0.15 25)" }}>●</span> Tonique
            &nbsp;
            <span style={{ color: "oklch(0.72 0.12 75)" }}>●</span> Notes de la
            gamme
          </p>
        </TabsContent>
      </Tabs>
    </div>
  );
}
