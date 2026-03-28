# Guitar Companion

## Current State
New project. Empty backend (stub actor), no frontend pages.

## Requested Changes (Diff)

### Add
- Full Guitar Companion app with 5 main sections (Home, Tuner, Chords, Progressions, Practice)
- Smart Tuner: real-time pitch detection via Web Audio API (autocorrelation/YIN algorithm), frequency display, cent accuracy, visual needle, multiple tunings (Standard, Drop D, Drop C, Open G, Open D, DADGAD, custom)
- Chord Library: comprehensive database of guitar chords (major, minor, 7th, maj7, min7, sus2, sus4, add9, dim, aug, etc.) across all 12 roots with SVG fretboard diagrams, multiple positions, fingering, notes
- Progression Generator: choose key + style (rock, jazz, blues, pop, folk) → generate chord progressions with Roman numeral analysis + loop playback via Web Audio API
- Improvisation Assistant: input key/mode → get recommended scales (pentatonic, major, minor, blues, modes) with fretboard visualization highlighting notes
- Advanced Metronome: BPM control (40-240), time signatures (2/4, 3/4, 4/4, 6/8, 7/8), subdivisions, training mode with auto-BPM increase
- Riff Generator: AI-style riff generation using music theory rules, output as guitar tab ASCII
- Gamified Practice Mode: daily exercises, chord change challenges, XP points, streak tracking
- Backend: store user favorites (chords), practice stats, custom tunings

### Modify
- N/A

### Remove
- N/A

## Implementation Plan
1. Backend: actor with methods for favorites management, practice stats (XP, streak), custom tunings
2. Frontend: mobile-first responsive React app with bottom nav, dark gold theme
3. Tuner page: Web Audio API microphone access, autocorrelation pitch detection, visual meter
4. Chord Library: static chord database (~200+ chords), SVG diagram renderer, search/filter/favorites
5. Progressions page: key + style selector, music theory progression engine, chord diagram display
6. Improv Assistant: scale database, fretboard SVG renderer with highlighted notes
7. Metronome: Web Audio API click, BPM slider, time signature controls
8. Practice page: gamified daily challenges, XP system, statistics display
9. Riff Generator: algorithmic tab generation based on key/style/difficulty
