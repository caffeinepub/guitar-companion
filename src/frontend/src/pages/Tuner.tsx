import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCallback, useEffect, useRef, useState } from "react";
import { TUNING_PRESETS, detectPitch, freqToNote } from "../utils/musicTheory";

const CENT_RANGE = 50;

export function Tuner() {
  const [isListening, setIsListening] = useState(false);
  const [frequency, setFrequency] = useState<number | null>(null);
  const [detectedNote, setDetectedNote] = useState<string>("");
  const [octave, setOctave] = useState<number>(4);
  const [cents, setCents] = useState<number>(0);
  const [tuning, setTuning] = useState("standard");
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);

  const stopListening = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (sourceRef.current) sourceRef.current.disconnect();
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) track.stop();
    }
    if (audioContextRef.current) audioContextRef.current.close();
    audioContextRef.current = null;
    setIsListening(false);
    setFrequency(null);
    setDetectedNote("");
  }, []);

  const startListening = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const ctx = new AudioContext();
      audioContextRef.current = ctx;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 4096;
      analyserRef.current = analyser;
      const source = ctx.createMediaStreamSource(stream);
      source.connect(analyser);
      sourceRef.current = source;
      setIsListening(true);

      const buffer = new Float32Array(analyser.fftSize);

      const detect = () => {
        analyser.getFloatTimeDomainData(buffer);
        const pitch = detectPitch(buffer, ctx.sampleRate);
        if (pitch > 50 && pitch < 1200) {
          const { note, octave: oct, cents: c } = freqToNote(pitch);
          setFrequency(Math.round(pitch * 10) / 10);
          setDetectedNote(note);
          setOctave(oct);
          setCents(c);
        }
        rafRef.current = requestAnimationFrame(detect);
      };
      detect();
    } catch {
      alert(
        "Acc\u00e8s au microphone refus\u00e9. Veuillez autoriser l'acc\u00e8s dans les param\u00e8tres.",
      );
    }
  }, []);

  useEffect(() => () => stopListening(), [stopListening]);

  const preset = TUNING_PRESETS[tuning];
  const inTune = Math.abs(cents) <= 5;
  const meterPct = ((cents + CENT_RANGE) / (CENT_RANGE * 2)) * 100;
  const needleColor = inTune
    ? "#4ADE80"
    : Math.abs(cents) < 20
      ? "#FACC15"
      : "#F87171";

  return (
    <div className="px-4 py-6">
      <h1
        className="text-xl font-bold font-display mb-1"
        style={{ color: "oklch(0.72 0.12 75)" }}
      >
        Accordeur
      </h1>
      <p className="text-sm mb-6" style={{ color: "oklch(0.55 0.008 250)" }}>
        D\u00e9tection de pitch en temps r\u00e9el
      </p>

      {/* Tuning selector */}
      <div className="mb-5">
        <Select value={tuning} onValueChange={setTuning}>
          <SelectTrigger
            className="w-full"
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
            {Object.entries(TUNING_PRESETS).map(([key, val]) => (
              <SelectItem
                key={key}
                value={key}
                style={{ color: "oklch(0.92 0.005 250)" }}
              >
                {val.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* String display */}
      <div className="grid grid-cols-6 gap-1.5 mb-6">
        {preset.notes.map((note, i) => (
          <div
            key={`string-${i}-${note}`}
            className="rounded-xl py-2 text-center"
            style={{
              background:
                isListening && detectedNote === note
                  ? "oklch(0.72 0.12 75 / 0.2)"
                  : "oklch(0.14 0.010 250)",
              border: `1px solid ${
                isListening && detectedNote === note
                  ? "oklch(0.72 0.12 75 / 0.6)"
                  : "oklch(0.22 0.012 250)"
              }`,
            }}
          >
            <div className="text-xs" style={{ color: "oklch(0.50 0.008 250)" }}>
              {i + 1}
            </div>
            <div
              className="text-base font-bold"
              style={{ color: "oklch(0.72 0.12 75)" }}
            >
              {note}
            </div>
          </div>
        ))}
      </div>

      {/* Main tuner display */}
      <div
        className="rounded-3xl p-6 mb-5 text-center"
        style={{
          background: "oklch(0.13 0.010 250)",
          border: `1px solid ${
            isListening && detectedNote
              ? `${needleColor}60`
              : "oklch(0.22 0.012 250)"
          }`,
          boxShadow:
            isListening && inTune ? `0 0 24px ${needleColor}40` : "none",
          transition: "all 0.3s ease",
        }}
      >
        {/* Note display */}
        <div className="mb-4">
          <span
            className="text-7xl font-bold font-display"
            style={{
              color:
                isListening && detectedNote
                  ? needleColor
                  : "oklch(0.30 0.010 250)",
            }}
          >
            {detectedNote || "?"}
          </span>
          {detectedNote && (
            <span
              className="text-2xl ml-1"
              style={{ color: "oklch(0.55 0.008 250)" }}
            >
              {octave}
            </span>
          )}
        </div>

        {/* Frequency */}
        {frequency && (
          <div
            className="text-sm mb-4"
            style={{ color: "oklch(0.60 0.008 250)" }}
          >
            {frequency} Hz
          </div>
        )}

        {/* Cents meter */}
        <div className="relative mb-3">
          <div
            className="h-3 rounded-full overflow-hidden relative"
            style={{ background: "oklch(0.20 0.010 250)" }}
          >
            {/* Center line */}
            <div
              className="absolute top-0 bottom-0 w-0.5"
              style={{ left: "50%", background: "oklch(0.35 0.010 250)" }}
            />
            {/* Needle */}
            {isListening && detectedNote && (
              <div
                className="absolute top-0 h-full w-3 rounded-full transition-all duration-100"
                style={{
                  left: `${Math.max(0, Math.min(100, meterPct)) - 1.5}%`,
                  background: needleColor,
                  boxShadow: `0 0 8px ${needleColor}`,
                }}
              />
            )}
          </div>
          <div className="flex justify-between mt-1">
            <span
              className="text-xs"
              style={{ color: "oklch(0.45 0.008 250)" }}
            >
              -50
            </span>
            <span
              className="text-xs"
              style={{
                color:
                  isListening && inTune ? needleColor : "oklch(0.45 0.008 250)",
              }}
            >
              {isListening && detectedNote
                ? inTune
                  ? "EN ACCORD \u2713"
                  : `${cents > 0 ? "+" : ""}${cents} cents`
                : "0"}
            </span>
            <span
              className="text-xs"
              style={{ color: "oklch(0.45 0.008 250)" }}
            >
              +50
            </span>
          </div>
        </div>

        {/* Directional hint */}
        {isListening && detectedNote && !inTune && (
          <div className="text-sm font-semibold" style={{ color: needleColor }}>
            {cents < 0
              ? "\u2191 Trop bas \u2014 montez la corde"
              : "\u2193 Trop haut \u2014 descendez la corde"}
          </div>
        )}
      </div>

      {/* Start/Stop button */}
      <Button
        type="button"
        onClick={isListening ? stopListening : startListening}
        className="w-full py-4 text-base font-bold rounded-2xl"
        style={{
          background: isListening
            ? "oklch(0.60 0.18 25 / 0.2)"
            : "oklch(0.72 0.12 75)",
          color: isListening ? "oklch(0.80 0.15 25)" : "oklch(0.12 0.005 250)",
          border: isListening ? "1px solid oklch(0.60 0.18 25 / 0.5)" : "none",
        }}
      >
        {isListening
          ? "\u23F9 Arr\u00eater l'accordeur"
          : "\uD83C\uDFA4 D\u00e9marrer l'accordeur"}
      </Button>
      <p
        className="text-xs text-center mt-2"
        style={{ color: "oklch(0.40 0.008 250)" }}
      >
        L'acc\u00e8s au microphone sera demand\u00e9
      </p>
    </div>
  );
}
