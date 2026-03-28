import type React from "react";
import type { ChordData } from "../data/chords";

interface FretboardDiagramProps {
  chord: ChordData;
  size?: "small" | "large";
}

export const FretboardDiagram: React.FC<FretboardDiagramProps> = ({
  chord,
  size = "small",
}) => {
  const isSmall = size === "small";
  const width = isSmall ? 80 : 160;
  const height = isSmall ? 100 : 200;
  const nutHeight = isSmall ? 6 : 10;
  const topPad = isSmall ? 20 : 36;
  const sidePad = isSmall ? 10 : 20;
  const fretCount = 4;
  const stringCount = 6;
  const cellW = (width - sidePad * 2) / (stringCount - 1);
  const cellH = (height - topPad - 10) / fretCount;
  const dotR = isSmall ? 6 : 11;
  const fontSize = isSmall ? 8 : 13;

  const minFret = chord.startFret;

  const goldColor = "#C8A45D";
  const goldDim = "#7A6035";
  const textGray = "#8899AA";
  const bgCard = "#14171C";

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ display: "block" }}
      role="img"
      aria-label={`Diagramme accord ${chord.name}`}
    >
      {/* Background */}
      <rect width={width} height={height} fill={bgCard} rx={isSmall ? 6 : 10} />

      {/* Chord name */}
      <text
        x={width / 2}
        y={isSmall ? 12 : 22}
        textAnchor="middle"
        fill={goldColor}
        fontSize={isSmall ? 10 : 16}
        fontWeight="bold"
        fontFamily="system-ui"
      >
        {chord.name}
      </text>

      {/* Nut or fret number */}
      {minFret === 1 ? (
        <rect
          x={sidePad}
          y={topPad}
          width={width - sidePad * 2}
          height={nutHeight}
          fill={goldColor}
          rx={1}
        />
      ) : (
        <text
          x={sidePad - 4}
          y={topPad + cellH / 2 + 4}
          textAnchor="end"
          fill={textGray}
          fontSize={fontSize - 1}
          fontFamily="system-ui"
        >
          {minFret}
        </text>
      )}

      {/* Fret lines */}
      {Array.from({ length: fretCount + 1 }, (_, fi) => (
        <line
          key={`fret-${fi}`}
          x1={sidePad}
          y1={topPad + (minFret === 1 ? nutHeight : 0) + fi * cellH}
          x2={width - sidePad}
          y2={topPad + (minFret === 1 ? nutHeight : 0) + fi * cellH}
          stroke={fi === 0 && minFret !== 1 ? goldDim : "#2A3040"}
          strokeWidth={1}
        />
      ))}

      {/* String lines */}
      {Array.from({ length: stringCount }, (_, si) => (
        <line
          key={`str-${si}`}
          x1={sidePad + si * cellW}
          y1={topPad + (minFret === 1 ? nutHeight : 0)}
          x2={sidePad + si * cellW}
          y2={height - 8}
          stroke="#2A3040"
          strokeWidth={1}
        />
      ))}

      {/* Barre */}
      {chord.barre &&
        chord.barreStrings &&
        (() => {
          const fretY =
            topPad +
            (minFret === 1 ? nutHeight : 0) +
            (chord.barre - minFret) * cellH +
            cellH / 2;
          const [from, to] = chord.barreStrings;
          return (
            <rect
              key="barre"
              x={sidePad + from * cellW - dotR + 2}
              y={fretY - dotR * 0.7}
              width={(to - from) * cellW + (dotR - 2) * 2}
              height={dotR * 1.4}
              fill={goldColor}
              rx={dotR}
              opacity={0.85}
            />
          );
        })()}

      {/* Finger dots */}
      {chord.frets.map((fret, si) => {
        if (fret <= 0) return null;
        const x = sidePad + si * cellW;
        const fretY =
          topPad +
          (minFret === 1 ? nutHeight : 0) +
          (fret - minFret) * cellH +
          cellH / 2;
        const finger = chord.fingers[si];
        return (
          <g key={`dot-${si}`}>
            <circle cx={x} cy={fretY} r={dotR} fill={goldColor} opacity={0.9} />
            {finger > 0 && (
              <text
                x={x}
                y={fretY + fontSize * 0.35}
                textAnchor="middle"
                fill="#1A1A1A"
                fontSize={fontSize}
                fontWeight="bold"
                fontFamily="system-ui"
              >
                {finger}
              </text>
            )}
          </g>
        );
      })}

      {/* Open / Muted strings */}
      {chord.frets.map((fret, si) => {
        const x = sidePad + si * cellW;
        const y = topPad - 4;
        if (fret === 0) {
          return (
            <circle
              key={`open-${si}`}
              cx={x}
              cy={y}
              r={dotR * 0.6}
              fill="none"
              stroke={goldColor}
              strokeWidth={1.5}
            />
          );
        }
        if (fret === -1) {
          const d = dotR * 0.5;
          return (
            <g key={`mute-${si}`}>
              <line
                x1={x - d}
                y1={y - d}
                x2={x + d}
                y2={y + d}
                stroke={textGray}
                strokeWidth={1.5}
              />
              <line
                x1={x + d}
                y1={y - d}
                x2={x - d}
                y2={y + d}
                stroke={textGray}
                strokeWidth={1.5}
              />
            </g>
          );
        }
        return null;
      })}
    </svg>
  );
};
