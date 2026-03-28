import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import { Chords } from "./pages/Chords";
import { Home } from "./pages/Home";
import { Practice } from "./pages/Practice";
import { Progressions } from "./pages/Progressions";
import { Tuner } from "./pages/Tuner";

type Tab = "home" | "tuner" | "chords" | "progressions" | "practice";

const NAV_ITEMS: { id: Tab; label: string; icon: string }[] = [
  { id: "home", label: "Accueil", icon: "\uD83C\uDFE0" },
  { id: "tuner", label: "Accordeur", icon: "\uD83C\uDFB8" },
  { id: "chords", label: "Accords", icon: "\uD83C\uDFB5" },
  { id: "progressions", label: "Progressions", icon: "\uD83C\uDFBC" },
  { id: "practice", label: "Pratique", icon: "\u26A1" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("home");

  const renderPage = () => {
    switch (activeTab) {
      case "home":
        return <Home onNavigate={setActiveTab} />;
      case "tuner":
        return <Tuner />;
      case "chords":
        return <Chords />;
      case "progressions":
        return <Progressions />;
      case "practice":
        return <Practice />;
      default:
        return <Home onNavigate={setActiveTab} />;
    }
  };

  return (
    <div
      className="min-h-screen"
      style={{
        background: "oklch(0.10 0.008 250)",
        color: "oklch(0.95 0.005 250)",
      }}
    >
      {/* Mobile container */}
      <div
        className="mx-auto flex flex-col"
        style={{ maxWidth: 480, minHeight: "100dvh", position: "relative" }}
      >
        {/* Page content */}
        <main
          className="flex-1 pb-20 overflow-y-auto"
          style={{ scrollbarWidth: "thin" }}
        >
          <div className="tab-content" key={activeTab}>
            {renderPage()}
          </div>
        </main>

        {/* Bottom navigation */}
        <nav
          className="fixed bottom-0 z-50"
          style={{
            maxWidth: 480,
            width: "100%",
            left: "50%",
            transform: "translateX(-50%)",
            background: "oklch(0.12 0.010 250)",
            borderTop: "1px solid oklch(0.25 0.015 250)",
          }}
        >
          <div className="flex items-center justify-around px-2 py-2">
            {NAV_ITEMS.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className="flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl transition-all duration-200"
                style={{
                  color:
                    activeTab === item.id
                      ? "oklch(0.72 0.12 75)"
                      : "oklch(0.55 0.008 250)",
                  background:
                    activeTab === item.id
                      ? "oklch(0.72 0.12 75 / 0.12)"
                      : "transparent",
                  minWidth: 60,
                }}
              >
                <span className="text-xl leading-none">{item.icon}</span>
                <span
                  className="text-xs font-medium"
                  style={{ fontSize: "0.65rem" }}
                >
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </nav>
      </div>
      <Toaster richColors />
    </div>
  );
}
