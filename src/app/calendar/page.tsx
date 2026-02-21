"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/lib/supabase";
import { DailyScore } from "@/lib/types";
import CalendarView from "@/components/CalendarView";
import DailyScoreCard from "@/components/DailyScoreCard";
import { format } from "date-fns";

export default function CalendarPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const supabase = createClient();

  const [scores, setScores] = useState<DailyScore[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedScore, setSelectedScore] = useState<DailyScore | null>(null);
  const [dataLoading, setDataLoading] = useState(true);

  const fetchScores = useCallback(async () => {
    if (!user) return;

    const { data } = await supabase
      .from("daily_scores")
      .select("*")
      .eq("user_id", user.id)
      .order("score_date", { ascending: false });

    setScores(data ?? []);
    setDataLoading(false);
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
      return;
    }
    if (user) fetchScores();
  }, [user, loading, router, fetchScores]);

  function handleSelectDate(date: Date) {
    setSelectedDate(date);
    const dateStr = format(date, "yyyy-MM-dd");
    const found = scores.find((s) => s.score_date === dateStr);
    setSelectedScore(found ?? null);
  }

  if (loading || dataLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Stats
  const totalDays = scores.length;
  const avgScore =
    totalDays > 0
      ? Math.round(scores.reduce((s, sc) => s + sc.total_score, 0) / totalDays)
      : 0;
  const bestDay = scores.reduce(
    (best, sc) => (sc.total_score > (best?.total_score ?? 0) ? sc : best),
    null as DailyScore | null
  );

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 space-y-6">
      <h1 className="text-2xl font-bold text-white">Calendar</h1>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 text-center">
          <p className="text-2xl font-bold text-white">{totalDays}</p>
          <p className="text-xs text-gray-500 mt-1">Days Tracked</p>
        </div>
        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 text-center">
          <p className="text-2xl font-bold text-white">{avgScore}</p>
          <p className="text-xs text-gray-500 mt-1">Avg Score</p>
        </div>
        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 text-center">
          <p className="text-2xl font-bold text-white">
            {bestDay ? Math.round(bestDay.total_score) : "—"}
          </p>
          <p className="text-xs text-gray-500 mt-1">Best Day</p>
        </div>
      </div>

      {/* Calendar */}
      <CalendarView
        scores={scores}
        onSelectDate={handleSelectDate}
        selectedDate={selectedDate}
      />

      {/* Selected day detail */}
      {selectedDate && (
        <div>
          {selectedScore ? (
            <DailyScoreCard score={selectedScore} />
          ) : (
            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 text-center">
              <p className="text-gray-500">
                No score recorded for{" "}
                {format(selectedDate, "MMMM d, yyyy")}
              </p>
            </div>
          )}
        </div>
      )}

      <div className="h-20 md:h-0" />
    </div>
  );
}
