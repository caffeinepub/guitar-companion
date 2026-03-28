import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { FretboardDiagram } from "../components/FretboardDiagram";
import { CHORD_DATABASE } from "../data/chords";
import { useActor } from "../hooks/useActor";
import { ALL_KEYS } from "../utils/musicTheory";

const TIME_SIGS = ["2/4", "3/4", "4/4", "6/8"];

function getBeatsPerMeasure(sig: string): number {
  return Number.parseInt(sig.split("/")[0]);
}

function generateRiff(key: string, _style: string, difficulty: string): string {
  const notes: Record<string, number[][]> = {
    C: [
      [0, 3],
      [0, 5],
      [1, 3],
      [1, 5],
      [2, 2],
      [2, 5],
    ],
    G: [
      [0, 3],
      [0, 5],
      [1, 2],
      [1, 5],
      [2, 0],
      [2, 2],
    ],
    A: [
      [0, 5],
      [0, 7],
      [1, 5],
      [1, 7],
      [2, 4],
      [2, 7],
    ],
    D: [
      [1, 0],
      [1, 3],
      [2, 0],
      [2, 2],
      [3, 0],
      [3, 2],
    ],
    E: [
      [0, 0],
      [0, 2],
      [1, 0],
      [1, 2],
      [2, 0],
      [2, 2],
    ],
  };
  const keyNotes = notes[key] || notes.A;
  const strings = ["e", "B", "G", "D", "A", "E"];
  const tabLines: string[][] = strings.map((s) => [`--${s}--`]);
  const len = difficulty === "Facile" ? 4 : difficulty === "Moyen" ? 6 : 8;
  for (let i = 0; i < len; i++) {
    const pick = keyNotes[Math.floor(Math.random() * keyNotes.length)];
    const [sIdx, fret] = pick;
    strings.forEach((_, si) => {
      if (si === sIdx) {
        tabLines[si].push(fret < 10 ? `-${fret}-` : `${fret}-`);
      } else {
        tabLines[si].push("---");
      }
    });
  }
  return tabLines.map((line) => line.join("")).join("\n");
}

const DAILY_PAIRS = [
  ["C", "G"],
  ["Am", "E"],
  ["D", "A"],
  ["Em", "C"],
  ["G", "D"],
  ["F", "C"],
  ["Bm", "G"],
  ["Am", "F"],
];

export function Practice() {
  const { actor } = useActor();

  // Metronome state
  const [bpm, setBpm] = useState(80);
  const [timeSig, setTimeSig] = useState("4/4");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentBeat, setCurrentBeat] = useState(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<number | null>(null);

  // Daily challenge state
  const [challengeActive, setChallengeActive] = useState(false);
  const [timer, setTimer] = useState(60);
  const [count, setCount] = useState(0);
  const [pair] = useState(
    () => DAILY_PAIRS[new Date().getDay() % DAILY_PAIRS.length],
  );
  const timerRef = useRef<number | null>(null);

  // Stats
  const [stats, setStats] = useState({
    xp: 0n,
    streak: 0n,
    sessions: 0n,
    best: 0n,
  });

  // Riff generator
  const [riffKey, setRiffKey] = useState("A");
  const [riffStyle, setRiffStyle] = useState("rock");
  const [riffDiff, setRiffDiff] = useState("Moyen");
  const [riff, setRiff] = useState("");

  useEffect(() => {
    if (actor) {
      actor
        .getStats()
        .then((s) =>
          setStats({
            xp: s.xp,
            streak: s.currentStreak,
            sessions: s.totalSessions,
            best: s.bestStreak,
          }),
        )
        .catch(() => {});
    }
  }, [actor]);

  // Metronome
  const stopMetronome = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsPlaying(false);
    setCurrentBeat(0);
  }, []);

  const playClick = useCallback((isAccent: boolean) => {
    if (!audioCtxRef.current) audioCtxRef.current = new AudioContext();
    const ctx = audioCtxRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = isAccent ? 1000 : 800;
    gain.gain.setValueAtTime(isAccent ? 0.4 : 0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  }, []);

  const startMetronome = useCallback(() => {
    const beatsPerMeasure = getBeatsPerMeasure(timeSig);
    let beat = 0;
    setIsPlaying(true);
    playClick(true);
    setCurrentBeat(0);
    const interval = (60 / bpm) * 1000;
    intervalRef.current = window.setInterval(() => {
      beat = (beat + 1) % beatsPerMeasure;
      setCurrentBeat(beat);
      playClick(beat === 0);
    }, interval);
  }, [bpm, timeSig, playClick]);

  useEffect(() => {
    if (isPlaying) {
      stopMetronome();
      startMetronome();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bpm, timeSig]);

  useEffect(() => () => stopMetronome(), [stopMetronome]);

  // Challenge
  const startChallenge = () => {
    setChallengeActive(true);
    setTimer(60);
    setCount(0);
    timerRef.current = window.setInterval(() => {
      setTimer((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          setChallengeActive(false);
          toast.success(`Défi terminé ! ${count + 1} changements`);
          if (actor) {
            actor
              .updateStats({
                xp: stats.xp + 10n,
                currentStreak: stats.streak,
                totalSessions: stats.sessions + 1n,
                bestStreak: stats.best,
              })
              .catch(() => {});
          }
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  const handleTap = () => {
    if (challengeActive) setCount((c) => c + 1);
  };

  // Riff
  const handleRiff = () => {
    setRiff(generateRiff(riffKey, riffStyle, riffDiff));
  };

  const chord1 = CHORD_DATABASE.find((c) => c.name === pair[0]);
  const chord2 = CHORD_DATABASE.find((c) => c.name === pair[1]);
  const beatsPerMeasure = getBeatsPerMeasure(timeSig);

  return (
    <div className="px-4 py-6 space-y-5">
      <h1
        className="text-xl font-bold font-display"
        style={{ color: "oklch(0.72 0.12 75)" }}
      >
        Pratique
      </h1>

      {/* Stats bar */}
      <div
        className="grid grid-cols-3 gap-3 rounded-2xl p-4"
        style={{
          background: "oklch(0.14 0.010 250)",
          border: "1px solid oklch(0.22 0.012 250)",
        }}
      >
        {[
          { label: "XP", value: stats.xp.toString() },
          { label: "Série", value: `${stats.streak}j` },
          { label: "Sessions", value: stats.sessions.toString() },
        ].map((stat) => (
          <div key={stat.label} className="text-center">
            <div
              className="text-lg font-bold"
              style={{ color: "oklch(0.72 0.12 75)" }}
            >
              {stat.value}
            </div>
            <div className="text-xs" style={{ color: "oklch(0.50 0.008 250)" }}>
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      {/* Daily Challenge */}
      <div
        className="rounded-2xl p-4"
        style={{
          background: "oklch(0.14 0.010 250)",
          border: "1px solid oklch(0.25 0.015 250)",
        }}
      >
        <h2
          className="font-semibold mb-3"
          style={{ color: "oklch(0.85 0.005 250)" }}
        >
          Défi Quotidien
        </h2>
        <p className="text-xs mb-3" style={{ color: "oklch(0.55 0.008 250)" }}>
          Changez d’accord le plus de fois possible en 60 secondes
        </p>
        <div className="flex gap-4 justify-center mb-4">
          {chord1 && (
            <div className="flex flex-col items-center gap-1">
              <FretboardDiagram chord={chord1} size="small" />
              <span
                className="text-xs"
                style={{ color: "oklch(0.72 0.12 75)" }}
              >
                {pair[0]}
              </span>
            </div>
          )}
          <div className="flex items-center">
            <span
              className="text-2xl"
              style={{ color: "oklch(0.45 0.008 250)" }}
            >
              ⇄
            </span>
          </div>
          {chord2 && (
            <div className="flex flex-col items-center gap-1">
              <FretboardDiagram chord={chord2} size="small" />
              <span
                className="text-xs"
                style={{ color: "oklch(0.72 0.12 75)" }}
              >
                {pair[1]}
              </span>
            </div>
          )}
        </div>
        {challengeActive ? (
          <div>
            <div className="text-center mb-3">
              <div
                className="text-3xl font-bold"
                style={{
                  color:
                    timer <= 10 ? "oklch(0.65 0.18 25)" : "oklch(0.72 0.12 75)",
                }}
              >
                {timer}s
              </div>
              <div
                className="text-lg"
                style={{ color: "oklch(0.85 0.005 250)" }}
              >
                {count} changements
              </div>
            </div>
            <Button
              onClick={handleTap}
              className="w-full py-4 text-lg font-bold rounded-2xl"
              style={{
                background: "oklch(0.72 0.12 75)",
                color: "oklch(0.12 0.005 250)",
              }}
            >
              Changé ! ✓
            </Button>
          </div>
        ) : (
          <Button
            onClick={startChallenge}
            className="w-full font-bold rounded-xl"
            style={{
              background: "oklch(0.72 0.12 75)",
              color: "oklch(0.12 0.005 250)",
            }}
          >
            ▶ Démarrer le défi
          </Button>
        )}
      </div>

      {/* Metronome */}
      <div
        className="rounded-2xl p-4"
        style={{
          background: "oklch(0.14 0.010 250)",
          border: "1px solid oklch(0.25 0.015 250)",
        }}
      >
        <h2
          className="font-semibold mb-3"
          style={{ color: "oklch(0.85 0.005 250)" }}
        >
          Métronome
        </h2>

        {/* Beat dots */}
        <div className="flex justify-center gap-2 mb-4">
          {Array.from({ length: beatsPerMeasure }).map((_, i) => (
            <div
              key={i}
              className={`w-5 h-5 rounded-full transition-all ${isPlaying && currentBeat === i ? "beat-active" : ""}`}
              style={{
                background:
                  isPlaying && currentBeat === i
                    ? i === 0
                      ? "oklch(0.72 0.12 75)"
                      : "oklch(0.60 0.10 75)"
                    : "oklch(0.22 0.012 250)",
                boxShadow:
                  isPlaying && currentBeat === i
                    ? "0 0 10px oklch(0.72 0.12 75 / 0.7)"
                    : "none",
              }}
            />
          ))}
        </div>

        {/* BPM */}
        <div className="text-center mb-3">
          <span
            className="text-3xl font-bold"
            style={{ color: "oklch(0.72 0.12 75)" }}
          >
            {bpm}
          </span>
          <span
            className="text-sm ml-1"
            style={{ color: "oklch(0.55 0.008 250)" }}
          >
            BPM
          </span>
        </div>
        <Slider
          value={[bpm]}
          onValueChange={([v]) => setBpm(v)}
          min={40}
          max={240}
          step={1}
          className="mb-4"
        />

        <div className="grid grid-cols-2 gap-2 mb-3">
          <div>
            <p
              className="text-xs mb-1 block"
              style={{ color: "oklch(0.55 0.008 250)" }}
            >
              SIGNATURE
            </p>
            <Select value={timeSig} onValueChange={setTimeSig}>
              <SelectTrigger
                style={{
                  background: "oklch(0.18 0.010 250)",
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
                {TIME_SIGS.map((s) => (
                  <SelectItem
                    key={s}
                    value={s}
                    style={{ color: "oklch(0.92 0.005 250)" }}
                  >
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end">
            <Button
              onClick={isPlaying ? stopMetronome : startMetronome}
              className="w-full font-bold rounded-xl"
              style={{
                background: isPlaying
                  ? "oklch(0.60 0.18 25 / 0.2)"
                  : "oklch(0.72 0.12 75)",
                color: isPlaying
                  ? "oklch(0.75 0.15 25)"
                  : "oklch(0.12 0.005 250)",
                border: isPlaying
                  ? "1px solid oklch(0.60 0.18 25 / 0.4)"
                  : "none",
              }}
            >
              {isPlaying ? "⏹ Stop" : "▶ Play"}
            </Button>
          </div>
        </div>
      </div>

      {/* Riff Generator */}
      <div
        className="rounded-2xl p-4"
        style={{
          background: "oklch(0.14 0.010 250)",
          border: "1px solid oklch(0.25 0.015 250)",
        }}
      >
        <h2
          className="font-semibold mb-3"
          style={{ color: "oklch(0.85 0.005 250)" }}
        >
          Générateur de Riffs
        </h2>
        <div className="grid grid-cols-3 gap-2 mb-3">
          <div>
            <p
              className="text-xs mb-1 block"
              style={{ color: "oklch(0.55 0.008 250)" }}
            >
              TON
            </p>
            <Select value={riffKey} onValueChange={setRiffKey}>
              <SelectTrigger
                style={{
                  background: "oklch(0.18 0.010 250)",
                  border: "1px solid oklch(0.25 0.015 250)",
                  color: "oklch(0.92 0.005 250)",
                  height: 36,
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
            <Select value={riffStyle} onValueChange={setRiffStyle}>
              <SelectTrigger
                style={{
                  background: "oklch(0.18 0.010 250)",
                  border: "1px solid oklch(0.25 0.015 250)",
                  color: "oklch(0.92 0.005 250)",
                  height: 36,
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
                {["rock", "blues", "metal", "pop"].map((s) => (
                  <SelectItem
                    key={s}
                    value={s}
                    style={{ color: "oklch(0.92 0.005 250)" }}
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)}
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
              NIVEAU
            </p>
            <Select value={riffDiff} onValueChange={setRiffDiff}>
              <SelectTrigger
                style={{
                  background: "oklch(0.18 0.010 250)",
                  border: "1px solid oklch(0.25 0.015 250)",
                  color: "oklch(0.92 0.005 250)",
                  height: 36,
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
                {["Facile", "Moyen", "Difficile"].map((d) => (
                  <SelectItem
                    key={d}
                    value={d}
                    style={{ color: "oklch(0.92 0.005 250)" }}
                  >
                    {d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <Button
          onClick={handleRiff}
          className="w-full mb-3 font-bold rounded-xl"
          style={{
            background: "oklch(0.72 0.12 75)",
            color: "oklch(0.12 0.005 250)",
          }}
        >
          🎸 Générer un riff
        </Button>
        {riff && (
          <pre
            className="text-xs p-3 rounded-xl overflow-x-auto"
            style={{
              background: "oklch(0.10 0.008 250)",
              border: "1px solid oklch(0.20 0.012 250)",
              color: "oklch(0.72 0.12 75)",
              fontFamily: "JetBrains Mono, monospace",
              lineHeight: 1.8,
            }}
          >
            {riff}
          </pre>
        )}
      </div>
    </div>
  );
}
