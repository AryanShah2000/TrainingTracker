"use client";

import ScoreRing from "./ScoreRing";
import { DailyScore } from "@/lib/types";

interface DailyScoreCardProps {
  score: DailyScore;
  compact?: boolean;
}

export default function DailyScoreCard({
  score,
  compact = false,
}: DailyScoreCardProps) {
  const date = new Date(score.score_date + "T00:00:00");
  const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
  const dateStr = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  function getScoreLabel(total: number): string {
    if (total >= 90) return "Excellent";
    if (total >= 75) return "Great";
    if (total >= 60) return "Good";
    if (total >= 40) return "Fair";
    return "Needs Work";
  }

  if (compact) {
    return (
      <div className="bg-gray-900 rounded-xl p-3 border border-gray-800 flex items-center gap-3">
        <ScoreRing
          total={score.total_score}
          hydration={score.hydration_score}
          diet={score.diet_score}
          exercise={score.exercise_score}
          size={60}
          showLabels={false}
        />
        <div>
          <p className="text-white font-medium text-sm">{dateStr}</p>
          <p className="text-gray-400 text-xs">
            {getScoreLabel(score.total_score)}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-white font-semibold text-lg">{dateStr}</h3>
          <p className="text-gray-400 text-sm">{dayName}</p>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium ${
            score.total_score >= 75
              ? "bg-green-500/10 text-green-400"
              : score.total_score >= 50
              ? "bg-yellow-500/10 text-yellow-400"
              : "bg-red-500/10 text-red-400"
          }`}
        >
          {getScoreLabel(score.total_score)}
        </span>
      </div>

      <div className="flex justify-center mb-4">
        <ScoreRing
          total={score.total_score}
          hydration={score.hydration_score}
          diet={score.diet_score}
          exercise={score.exercise_score}
          size={160}
        />
      </div>

      {score.recommendations && (
        <div className="mt-4 p-3 rounded-lg bg-brand-600/5 border border-brand-600/10">
          <p className="text-xs text-gray-400 mb-1 font-medium">
            Recommendation
          </p>
          <p className="text-sm text-gray-300">{score.recommendations}</p>
        </div>
      )}
    </div>
  );
}
