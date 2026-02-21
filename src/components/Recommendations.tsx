"use client";

import { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";

interface RecommendationsProps {
  recommendations: string | null;
  onRefresh?: () => Promise<void>;
}

export default function Recommendations({
  recommendations,
  onRefresh,
}: RecommendationsProps) {
  const [loading, setLoading] = useState(false);

  async function handleRefresh() {
    if (!onRefresh) return;
    setLoading(true);
    await onRefresh();
    setLoading(false);
  }

  return (
    <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-brand-400" />
          <h3 className="text-white font-semibold">AI Recommendations</h3>
        </div>
        {onRefresh && (
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="text-xs text-brand-400 hover:text-brand-300 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              "Refresh"
            )}
          </button>
        )}
      </div>

      {recommendations ? (
        <div className="text-sm text-gray-300 leading-relaxed whitespace-pre-line">
          {recommendations}
        </div>
      ) : (
        <p className="text-sm text-gray-500">
          Log your activities today to get personalized recommendations.
        </p>
      )}
    </div>
  );
}
