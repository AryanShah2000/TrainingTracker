"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/lib/supabase";
import {
  Goal,
  HydrationLog,
  DietLog,
  ExerciseLog,
  DailyScore,
} from "@/lib/types";
import HydrationLogger from "@/components/HydrationLogger";
import DietLogger from "@/components/DietLogger";
import ExerciseLogger from "@/components/ExerciseLogger";
import ScoreRing from "@/components/ScoreRing";
import { format } from "date-fns";
import { RefreshCw, Loader2 } from "lucide-react";

export default function LogPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const supabase = createClient();

  const [goal, setGoal] = useState<Goal | null>(null);
  const [hydrationLogs, setHydrationLogs] = useState<HydrationLog[]>([]);
  const [dietLogs, setDietLogs] = useState<DietLog[]>([]);
  const [exerciseLogs, setExerciseLogs] = useState<ExerciseLog[]>([]);
  const [todayScore, setTodayScore] = useState<DailyScore | null>(null);
  const [scoring, setScoring] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);

  const today = format(new Date(), "yyyy-MM-dd");

  const fetchLogs = useCallback(async () => {
    if (!user) return;

    const startOfDay = `${today}T00:00:00`;
    const endOfDay = `${today}T23:59:59`;

    const [goalRes, hydRes, dietRes, exRes, scoreRes] = await Promise.all([
      supabase
        .from("goals")
        .select("*")
        .eq("user_id", user.id)
        .eq("is_active", true)
        .single(),
      supabase
        .from("hydration_logs")
        .select("*")
        .eq("user_id", user.id)
        .gte("logged_at", startOfDay)
        .lte("logged_at", endOfDay)
        .order("logged_at", { ascending: false }),
      supabase
        .from("diet_logs")
        .select("*")
        .eq("user_id", user.id)
        .gte("logged_at", startOfDay)
        .lte("logged_at", endOfDay)
        .order("logged_at", { ascending: false }),
      supabase
        .from("exercise_logs")
        .select("*")
        .eq("user_id", user.id)
        .gte("logged_at", startOfDay)
        .lte("logged_at", endOfDay)
        .order("logged_at", { ascending: false }),
      supabase
        .from("daily_scores")
        .select("*")
        .eq("user_id", user.id)
        .eq("score_date", today)
        .single(),
    ]);

    setGoal(goalRes.data);
    setHydrationLogs(hydRes.data ?? []);
    setDietLogs(dietRes.data ?? []);
    setExerciseLogs(exRes.data ?? []);
    setTodayScore(scoreRes.data);
    setDataLoading(false);
  }, [user, today]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
      return;
    }
    if (user) fetchLogs();
  }, [user, loading, router, fetchLogs]);

  async function recalculateScore() {
    setScoring(true);
    await fetch("/api/score", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: today }),
    });
    await fetchLogs();
    setScoring(false);
  }

  if (loading || dataLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!goal) {
    return (
      <div className="max-w-lg mx-auto py-12 px-4 text-center">
        <p className="text-gray-400 mb-4">
          Set up a training goal first from the Dashboard.
        </p>
        <button
          onClick={() => router.push("/dashboard")}
          className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium"
        >
          Go to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 space-y-6">
      {/* Header with score */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Daily Log</h1>
          <p className="text-gray-400 text-sm mt-1">
            {format(new Date(), "EEEE, MMMM d")}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {todayScore && (
            <ScoreRing
              total={todayScore.total_score}
              hydration={todayScore.hydration_score}
              diet={todayScore.diet_score}
              exercise={todayScore.exercise_score}
              size={64}
              showLabels={false}
            />
          )}
          <button
            onClick={recalculateScore}
            disabled={scoring}
            className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white transition-colors disabled:opacity-50"
            title="Recalculate score"
          >
            {scoring ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <RefreshCw className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Loggers */}
      <HydrationLogger
        userId={user!.id}
        logs={hydrationLogs}
        goalMl={goal.hydration_goal_ml}
        onUpdate={fetchLogs}
      />

      <DietLogger
        userId={user!.id}
        logs={dietLogs}
        calorieGoal={goal.calorie_goal}
        onUpdate={fetchLogs}
      />

      <ExerciseLogger
        userId={user!.id}
        logs={exerciseLogs}
        goalMinutes={goal.exercise_goal_minutes}
        onUpdate={fetchLogs}
      />

      {/* Update score button */}
      <button
        onClick={recalculateScore}
        disabled={scoring}
        className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {scoring ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Calculating...
          </>
        ) : (
          <>
            <RefreshCw className="w-4 h-4" />
            Update Score & Get Recommendations
          </>
        )}
      </button>

      {todayScore?.recommendations && (
        <div className="bg-gray-900 rounded-2xl p-5 border border-gray-800">
          <p className="text-xs text-gray-500 uppercase tracking-wider font-medium mb-2">
            AI Recommendations
          </p>
          <p className="text-sm text-gray-300 leading-relaxed">
            {todayScore.recommendations}
          </p>
        </div>
      )}

      {/* Spacer for mobile nav */}
      <div className="h-20 md:h-0" />
    </div>
  );
}
