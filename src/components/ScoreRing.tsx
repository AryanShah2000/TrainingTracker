"use client";

interface ScoreRingProps {
  total: number;
  hydration: number;
  diet: number;
  exercise: number;
  size?: number;
  showLabels?: boolean;
}

export default function ScoreRing({
  total,
  hydration,
  diet,
  exercise,
  size = 200,
  showLabels = true,
}: ScoreRingProps) {
  const center = size / 2;
  const strokeWidth = size * 0.06;
  const gap = strokeWidth * 0.8;

  // Three concentric rings: outer = exercise, middle = diet, inner = hydration
  const rings = [
    {
      label: "Exercise",
      score: exercise,
      max: 35,
      color: "#34d399",
      radius: center - strokeWidth / 2 - 2,
    },
    {
      label: "Diet",
      score: diet,
      max: 35,
      color: "#a78bfa",
      radius: center - strokeWidth / 2 - gap - strokeWidth - 2,
    },
    {
      label: "Hydration",
      score: hydration,
      max: 30,
      color: "#38bdf8",
      radius: center - strokeWidth / 2 - (gap + strokeWidth) * 2 - 2,
    },
  ];

  function getScoreColor(score: number): string {
    if (score >= 85) return "#34d399";
    if (score >= 70) return "#a3e635";
    if (score >= 50) return "#facc15";
    if (score >= 30) return "#fb923c";
    return "#f87171";
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {rings.map((ring) => {
          const circumference = 2 * Math.PI * ring.radius;
          const progress = Math.min(ring.score / ring.max, 1);
          const dashOffset = circumference * (1 - progress);

          return (
            <g key={ring.label}>
              {/* Background track */}
              <circle
                cx={center}
                cy={center}
                r={ring.radius}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
              />
              {/* Progress arc */}
              <circle
                cx={center}
                cy={center}
                r={ring.radius}
                fill="none"
                stroke={ring.color}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                transform={`rotate(-90 ${center} ${center})`}
                className="transition-all duration-700 ease-out"
              />
            </g>
          );
        })}

        {/* Center score */}
        <text
          x={center}
          y={center - 6}
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-white font-bold"
          fontSize={size * 0.18}
        >
          {Math.round(total)}
        </text>
        <text
          x={center}
          y={center + size * 0.1}
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-gray-400"
          fontSize={size * 0.07}
        >
          / 100
        </text>
      </svg>

      {showLabels && (
        <div className="flex gap-4 text-xs">
          {rings.map((ring) => (
            <div key={ring.label} className="flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: ring.color }}
              />
              <span className="text-gray-400">{ring.label}</span>
              <span className="text-white font-medium">
                {Math.round(ring.score)}/{ring.max}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
