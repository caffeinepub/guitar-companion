import type React from "react";

interface ScaleFretboardProps {
  positions: Array<{ string: number; fret: number }>;
  rootPositions?: Array<{ string: number; fret: number }>;
  fretCount?: number;
}

export const ScaleFretboard: React.FC<ScaleFretboardProps> = ({
  positions,
  rootPositions = [],
  fretCount = 12,
}) => {
  const width = 320;
  const height = 120;
  const topPad = 12;
  const leftPad = 28;
  const rightPad = 10;
  const stringCount = 6;
  const cellW = (width - leftPad - rightPad) / fretCount;
  const cellH = (height - topPad - 12) / (stringCount - 1);
  const dotR = 7;
  const goldColor = "#C8A45D";
  const rootColor = "#E06030";
  const bgCard = "#0E1116";
  const stringNames = ["E", "A", "D", "G", "B", "e"];

  return (
    <svg
      width="100%"
      viewBox={`0 0 ${width} ${height}`}
      style={{ display: "block" }}
      role="img"
      aria-label="Visualisation du manche de guitare"
    >
      <rect width={width} height={height} fill={bgCard} rx={8} />
      {/* Fret numbers */}
      {Array.from({ length: fretCount + 1 }, (_, fi) =>
        fi % 3 === 0 && fi > 0 ? (
          <text
            key={`fn-${fi}`}
            x={leftPad + fi * cellW}
            y={height - 2}
            textAnchor="middle"
            fill="#556"
            fontSize={8}
            fontFamily="system-ui"
          >
            {fi}
          </text>
        ) : null,
      )}
      {/* Nut */}
      <rect
        x={leftPad}
        y={topPad}
        width={2}
        height={(stringCount - 1) * cellH}
        fill={goldColor}
      />
      {/* Fret lines */}
      {Array.from({ length: fretCount }, (_, fi) => (
        <line
          key={`fl-${fi}`}
          x1={leftPad + (fi + 1) * cellW}
          y1={topPad}
          x2={leftPad + (fi + 1) * cellW}
          y2={topPad + (stringCount - 1) * cellH}
          stroke="#2A3040"
          strokeWidth={[3, 5, 7, 9, 12].includes(fi + 1) ? 2 : 1}
        />
      ))}
      {/* String lines */}
      {Array.from({ length: stringCount }, (_, si) => (
        <line
          key={`sl-${si}`}
          x1={leftPad}
          y1={topPad + si * cellH}
          x2={width - rightPad}
          y2={topPad + si * cellH}
          stroke="#2A3040"
          strokeWidth={si === 0 || si === 5 ? 1.5 : 1}
        />
      ))}
      {/* String names */}
      {stringNames.map((name, si) => (
        <text
          key={`sn-${name}-${si}`}
          x={leftPad - 8}
          y={topPad + si * cellH + 3}
          textAnchor="middle"
          fill="#778899"
          fontSize={8}
          fontFamily="system-ui"
        >
          {name}
        </text>
      ))}
      {/* Scale positions */}
      {positions.map((pos) => {
        const isRoot = rootPositions.some(
          (r) => r.string === pos.string && r.fret === pos.fret,
        );
        const x = leftPad + pos.fret * cellW;
        const y = topPad + pos.string * cellH;
        return (
          <circle
            key={`pos-${pos.string}-${pos.fret}`}
            cx={x}
            cy={y}
            r={dotR}
            fill={isRoot ? rootColor : goldColor}
            opacity={0.85}
          />
        );
      })}
    </svg>
  );
};
