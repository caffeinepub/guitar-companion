export const NOTES = [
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
];
export const NOTE_NAMES_FLAT = [
  "C",
  "Db",
  "D",
  "Eb",
  "E",
  "F",
  "Gb",
  "G",
  "Ab",
  "A",
  "Bb",
  "B",
];

export const ALL_KEYS = [
  "C",
  "C#",
  "D",
  "Eb",
  "E",
  "F",
  "F#",
  "G",
  "Ab",
  "A",
  "Bb",
  "B",
];

// Note frequencies (A4 = 440 Hz)
export function noteToFreq(note: string, octave: number): number {
  const noteIdx = NOTES.indexOf(note);
  if (noteIdx === -1) return 440;
  const semitones = noteIdx - 9 + (octave - 4) * 12;
  return 440 * 2 ** (semitones / 12);
}

export function freqToNote(freq: number): {
  note: string;
  octave: number;
  cents: number;
} {
  if (freq <= 0) return { note: "?", octave: 4, cents: 0 };
  const A4 = 440;
  const semitones = 12 * Math.log2(freq / A4);
  const rounded = Math.round(semitones);
  const cents = Math.round((semitones - rounded) * 100);
  const noteIdx = ((rounded % 12) + 12 + 9) % 12;
  const octave = Math.floor((rounded + 9) / 12) + 4;
  return { note: NOTES[noteIdx], octave, cents };
}

// Pitch detection using autocorrelation
export function detectPitch(buffer: Float32Array, sampleRate: number): number {
  const SIZE = buffer.length;
  const MAX_SAMPLES = Math.floor(SIZE / 2);
  let bestOffset = -1;
  let bestCorrelation = 0;
  let rms = 0;

  for (let i = 0; i < SIZE; i++) rms += buffer[i] * buffer[i];
  rms = Math.sqrt(rms / SIZE);
  if (rms < 0.008) return -1;

  let lastCorrelation = 1;
  for (let offset = 1; offset < MAX_SAMPLES; offset++) {
    let correlation = 0;
    for (let i = 0; i < MAX_SAMPLES; i++) {
      correlation += Math.abs(buffer[i] - buffer[i + offset]);
    }
    correlation = 1 - correlation / MAX_SAMPLES;
    if (correlation > 0.9 && correlation > lastCorrelation) {
      bestCorrelation = correlation;
      bestOffset = offset;
    }
    lastCorrelation = correlation;
  }
  if (bestOffset === -1 || bestCorrelation < 0.01) return -1;
  return sampleRate / bestOffset;
}

// Tuning presets: [E2, A2, D3, G3, B3, E4] in Hz
export const TUNING_PRESETS: Record<
  string,
  { name: string; notes: string[]; freqs: number[] }
> = {
  standard: {
    name: "Standard EADGBE",
    notes: ["E", "A", "D", "G", "B", "E"],
    freqs: [82.41, 110.0, 146.83, 196.0, 246.94, 329.63],
  },
  dropD: {
    name: "Drop D",
    notes: ["D", "A", "D", "G", "B", "E"],
    freqs: [73.42, 110.0, 146.83, 196.0, 246.94, 329.63],
  },
  dropC: {
    name: "Drop C",
    notes: ["C", "G", "C", "F", "A", "D"],
    freqs: [65.41, 98.0, 130.81, 174.61, 220.0, 293.66],
  },
  openG: {
    name: "Open G",
    notes: ["D", "G", "D", "G", "B", "D"],
    freqs: [73.42, 98.0, 146.83, 196.0, 246.94, 293.66],
  },
  dadgad: {
    name: "DADGAD",
    notes: ["D", "A", "D", "G", "A", "D"],
    freqs: [73.42, 110.0, 146.83, 196.0, 220.0, 293.66],
  },
};

// Music theory: scales
const MAJOR_INTERVALS = [0, 2, 4, 5, 7, 9, 11];
const MINOR_INTERVALS = [0, 2, 3, 5, 7, 8, 10];
const PENTA_MAJOR = [0, 2, 4, 7, 9];
const PENTA_MINOR = [0, 3, 5, 7, 10];
const BLUES_INTERVALS = [0, 3, 5, 6, 7, 10];

export const SCALES: Record<string, { name: string; intervals: number[] }> = {
  major: { name: "Majeure", intervals: MAJOR_INTERVALS },
  minor: { name: "Mineure naturelle", intervals: MINOR_INTERVALS },
  pentatonicMajor: { name: "Pentatonique majeure", intervals: PENTA_MAJOR },
  pentatonicMinor: { name: "Pentatonique mineure", intervals: PENTA_MINOR },
  blues: { name: "Blues", intervals: BLUES_INTERVALS },
  dorian: { name: "Dorien", intervals: [0, 2, 3, 5, 7, 9, 10] },
  mixolydian: { name: "Mixolydien", intervals: [0, 2, 4, 5, 7, 9, 10] },
};

export function getScaleNotes(root: string, intervals: number[]): string[] {
  const rootIdx = NOTES.indexOf(root);
  if (rootIdx === -1) return [];
  return intervals.map((i) => NOTES[(rootIdx + i) % 12]);
}

// Guitar fretboard: standard tuning string open notes (MIDI-like index)
const STRING_OPEN_NOTES = [4, 9, 14, 19, 23, 28]; // E2=4, A2=9, D3=14, G3=19, B3=23, E4=28 (semitones from C0)

export function getScalePositions(
  rootNote: string,
  intervals: number[],
): Array<{ string: number; fret: number }> {
  const rootIdx = NOTES.indexOf(rootNote);
  if (rootIdx === -1) return [];
  const positions: Array<{ string: number; fret: number }> = [];
  for (let s = 0; s < 6; s++) {
    for (let f = 0; f <= 12; f++) {
      const noteIdx = (STRING_OPEN_NOTES[s] + f) % 12;
      if (intervals.some((i) => (rootIdx + i) % 12 === noteIdx)) {
        positions.push({ string: s, fret: f });
      }
    }
  }
  return positions;
}

// Chord progressions
const MAJOR_CHORD_TYPES = ["", "m", "m", "", "", "m", "dim"];
const MINOR_CHORD_TYPES = ["m", "dim", "", "m", "m", "", ""];

export function getDiatonicChords(
  root: string,
  mode: "major" | "minor",
): string[] {
  const rootIdx = NOTES.indexOf(root);
  if (rootIdx === -1) return [];
  const intervals = mode === "major" ? MAJOR_INTERVALS : MINOR_INTERVALS;
  const types = mode === "major" ? MAJOR_CHORD_TYPES : MINOR_CHORD_TYPES;
  return intervals.map((interval, i) => {
    const note = NOTES[(rootIdx + interval) % 12];
    return note + types[i];
  });
}

export interface Progression {
  chords: string[];
  romanNumerals: string[];
  name: string;
}

const PROGRESSIONS: Record<
  string,
  Array<{ name: string; degrees: number[]; mode: "major" | "minor" }>
> = {
  rock: [
    { name: "Classique Rock", degrees: [0, 3, 4], mode: "major" },
    { name: "Rock Anthem", degrees: [0, 4, 5, 3], mode: "major" },
    { name: "Power Rock", degrees: [0, 6, 3, 4], mode: "minor" },
  ],
  pop: [
    { name: "Pop Standard", degrees: [0, 4, 5, 3], mode: "major" },
    { name: "Pop M\u00e9lancolique", degrees: [5, 3, 0, 4], mode: "major" },
    { name: "Pop Moderne", degrees: [0, 3, 5, 4], mode: "major" },
  ],
  jazz: [
    { name: "II-V-I Jazz", degrees: [1, 4, 0], mode: "major" },
    { name: "Jazz Blues", degrees: [0, 3, 4, 3], mode: "major" },
    { name: "Jazz Mineur", degrees: [0, 5, 4, 0], mode: "minor" },
  ],
  blues: [
    { name: "Blues 12 mesures", degrees: [0, 3, 4, 0], mode: "major" },
    { name: "Blues Mineur", degrees: [0, 3, 4, 3], mode: "minor" },
    { name: "Slow Blues", degrees: [0, 3, 0, 4], mode: "major" },
  ],
  folk: [
    { name: "Folk Classique", degrees: [0, 3, 4, 0], mode: "major" },
    { name: "Folk M\u00e9lancolique", degrees: [0, 5, 3, 4], mode: "major" },
    { name: "Folk Celtique", degrees: [5, 6, 0, 4], mode: "major" },
  ],
  latin: [
    { name: "Bossa Nova", degrees: [0, 4, 0, 1], mode: "major" },
    { name: "Flamenco", degrees: [5, 4, 3, 4], mode: "minor" },
    { name: "Latin Pop", degrees: [0, 5, 3, 4], mode: "major" },
  ],
};

const ROMAN_MAJOR = ["I", "II", "III", "IV", "V", "VI", "VII"];
const ROMAN_MINOR = ["i", "ii", "iii", "iv", "v", "vi", "vii"];

export function generateProgression(root: string, style: string): Progression {
  const styleProgressions = PROGRESSIONS[style] || PROGRESSIONS.pop;
  const template =
    styleProgressions[Math.floor(Math.random() * styleProgressions.length)];
  const diatonic = getDiatonicChords(root, template.mode);
  const romanArray = template.mode === "major" ? ROMAN_MAJOR : ROMAN_MINOR;
  const chords = template.degrees.map((d) => diatonic[d]).filter(Boolean);
  const romanNumerals = template.degrees
    .map((d) => romanArray[d])
    .filter(Boolean);
  return { chords, romanNumerals, name: template.name };
}

export const GUITAR_TIPS = [
  "Pratiquez les transitions d'accords lentement, la vitesse vient avec le temps.",
  "\u00c9chauffez vos doigts avant de jouer pour \u00e9viter les blessures.",
  "Le m\u00e9tronome est votre meilleur ami pour d\u00e9velopper le rythme.",
  "Apprenez les gammes pentatoniques pour improviser facilement.",
  "Pratiquez 20 minutes chaque jour vaut mieux qu'une heure une fois par semaine.",
  "\u00c9couter de la musique attentivement est aussi important que de jouer.",
  "Les accords barr\u00e9s demandent de la pers\u00e9v\u00e9rance \u2014 ne vous d\u00e9couragez pas !",
  "Essayez de jouer avec d'autres musiciens d\u00e8s que possible.",
  "Apprenez des morceaux que vous aimez vraiment pour rester motiv\u00e9.",
  "La posture et la position des mains sont fondamentales pour progresser.",
];
