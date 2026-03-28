import { GUITAR_TIPS } from "../utils/musicTheory";

type Tab = "home" | "tuner" | "chords" | "progressions" | "practice";

interface HomeProps {
  onNavigate: (tab: Tab) => void;
}

const QUICK_CARDS: {
  id: Tab;
  title: string;
  desc: string;
  icon: string;
  color: string;
}[] = [
  {
    id: "tuner",
    title: "Accordeur",
    desc: "Accordage pr\u00e9cis en temps r\u00e9el",
    icon: "\uD83C\uDFB8",
    color: "oklch(0.72 0.12 75)",
  },
  {
    id: "chords",
    title: "Accords",
    desc: "Biblioth\u00e8que compl\u00e8te d'accords",
    icon: "\uD83C\uDFB5",
    color: "oklch(0.65 0.15 145)",
  },
  {
    id: "progressions",
    title: "Progressions",
    desc: "G\u00e9n\u00e9rateur harmonique intelligent",
    icon: "\uD83C\uDFBC",
    color: "oklch(0.60 0.15 200)",
  },
  {
    id: "practice",
    title: "Pratique",
    desc: "M\u00e9tronome, riffs et d\u00e9fis",
    icon: "\u26A1",
    color: "oklch(0.65 0.18 25)",
  },
];

export function Home({ onNavigate }: HomeProps) {
  const tip = GUITAR_TIPS[new Date().getDay() % GUITAR_TIPS.length];

  return (
    <div className="px-4 py-6">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <span className="text-3xl">\uD83C\uDFB8</span>
          <div>
            <h1
              className="text-2xl font-bold font-display"
              style={{ color: "oklch(0.72 0.12 75)" }}
            >
              Guitar Companion
            </h1>
            <p className="text-sm" style={{ color: "oklch(0.60 0.008 250)" }}>
              Votre bo\u00eete \u00e0 outils musicale
            </p>
          </div>
        </div>
      </div>

      <div
        className="rounded-2xl p-4 mb-6"
        style={{
          background: "oklch(0.14 0.010 250)",
          border: "1px solid oklch(0.72 0.12 75 / 0.25)",
          boxShadow: "0 0 16px oklch(0.72 0.12 75 / 0.08)",
        }}
      >
        <div className="flex items-start gap-3">
          <span className="text-xl mt-0.5">\uD83D\uDCA1</span>
          <div>
            <p
              className="text-xs font-semibold mb-1"
              style={{ color: "oklch(0.72 0.12 75)" }}
            >
              CONSEIL DU JOUR
            </p>
            <p
              className="text-sm leading-relaxed"
              style={{ color: "oklch(0.80 0.005 250)" }}
            >
              {tip}
            </p>
          </div>
        </div>
      </div>

      <h2
        className="text-sm font-semibold mb-3"
        style={{ color: "oklch(0.60 0.008 250)", letterSpacing: "0.08em" }}
      >
        ACC\u00c8S RAPIDE
      </h2>
      <div className="grid grid-cols-2 gap-3">
        {QUICK_CARDS.map((card) => (
          <button
            type="button"
            key={card.id}
            onClick={() => onNavigate(card.id)}
            className="rounded-2xl p-4 text-left transition-all duration-200 active:scale-95"
            style={{
              background: "oklch(0.14 0.010 250)",
              border: `1px solid ${card.color.replace(")", " / 0.3)")}`,
            }}
          >
            <div className="text-2xl mb-2">{card.icon}</div>
            <div
              className="font-semibold text-sm mb-1"
              style={{ color: "oklch(0.92 0.005 250)" }}
            >
              {card.title}
            </div>
            <div
              className="text-xs leading-snug"
              style={{ color: "oklch(0.58 0.008 250)" }}
            >
              {card.desc}
            </div>
          </button>
        ))}
      </div>

      <div className="mt-8 text-center">
        <p className="text-xs" style={{ color: "oklch(0.40 0.008 250)" }}>
          Guitar Companion \u2022 Votre partenaire musical
        </p>
      </div>
    </div>
  );
}
