"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/lib/supabase";
import { Goal, DailyScore } from "@/lib/types";
import ScoreRing from "@/components/ScoreRing";
import GoalSetup from "@/components/GoalSetup";
import Recommendations from "@/components/Recommendations";
import { Target, TrendingUp, Calendar } from "lucide-react";
import { format, subDays } from "date-fns";
import Link from "next/link";

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const supabase = createClient();

  const [goal, setGoal] = useState<Goal | null>(null);
  const [todayScore, setTodayScore] = useState<DailyScore | null>(null);
  const [weekScores, setWeekScores] = useState<DailyScore[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!user) return;
    setDataLoading(true);

    const today = format(new Date(), "yyyy-MM-dd");
    const weekAgo = format(subDays(new Date(), 7), "yyyy-MM-dd");

    const [goalRes, todayRes, weekRes] = await Promise.all([
      supabase
        .from("goals")
        .select("*")
        .eq("user_id", user.id)
        .eq("is_active", true)
        .single(),
      supabase
        .from("daily_scores")
        .select("*")
        .eq("user_id", user.id)
        .eq("score_date", today)
        .single(),
      supabase
        .from("daily_scores")
        .select("*")
        .eq("user_id", user.id)
        .gte("score_date", weekAgo)
        .order("score_date", { ascending: false }),
    ]);

    setGoal(goalRes.data);
    setTodayScore(todayRes.data);
    setWeekScores(weekRes.data ?? []);
    setDataLoading(false);
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
      return;
    }
    if (user) fetchData();
  }, [user, loading, router, fetchData]);

  async function refreshRecommendations() {
    const res = await fetch("/api/recommendations");
    if (res.ok) {
      await fetchData();
    }
  }

  if (loading || dataLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // No goal set — show setup
  if (!goal) {
    return (
      <div className="max-w-lg mx-auto py-12 px-4">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white">Welcome!</h1>
          <p className="text-gray-400 mt-2">
            Set your first training goal to get started.
          </p>
        </div>
        <GoalSetup userId={user!.id} onCreated={fetchData} />
      </div>
    );
  }

  const daysUntilEvent = Math.max(
    0,
    Math.ceil(
      (new Date(goal.event_date + "T00:00:00").getTime() - Date.now()) /
        (1000 * 60 * 60 * 24)
    )
  );

  const weekAvg =
    weekScores.length > 0
      ? Math.round(
          weekScores.reduce((s, sc) => s + sc.total_score, 0) /
            weekScores.length
        )
      : 0;

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-400 text-sm mt-1">
          {format(new Date(), "EEEE, MMMM d, yyyy")}
        </p>
      </div>

      {/* Goal banner */}
      <div className="bg-gradient-to-r from-brand-600/20 to-brand-900/20 rounded-2xl p-5 border border-brand-600/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Target className="w-5 h-5 text-brand-400" />
            <div>
              <p className="text-white font-semibold">{goal.event_name}</p>
              <p className="text-brand-300/70 text-sm">
                {goal.event_type.replace("-", " ")}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-brand-400">
              {daysUntilEvent}
            </p>
            <p className="text-xs text-gray-500">days left</p>
          </div>
        </div>
      </div>

      {/* Today's score */}
      <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
        <h2 className="text-white font-semibold mb-4">Today&apos;s Score</h2>
        {todayScore ? (
          <div className="flex justify-center">
            <ScoreRing
              total={todayScore.total_score}
              hydration={todayScore.hydration_score}
              diet={todayScore.diet_score}
              exercise={todayScore.exercise_score}
              size={200}
            />
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-3">No score yet today</p>
            <Link
              href="/log"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition-colors"
            >
              Start Logging
            </Link>
          </div>
        )}
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-900 rounded-2xl p-5 border border-gray-800">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-400">7-Day Average</span>
          </div>
          <p className="text-3xl font-bold text-white">{weekAvg}</p>
          <p className="text-xs text-gray-500 mt-1">
            from {weekScores.length} day{weekScores.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link
          href="/calendar"
          className="bg-gray-900 rounded-2xl p-5 border border-gray-800 hover:border-gray-700 transition-colors"
        >
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-400">Streak</span>
          </div>
          <p className="text-3xl font-bold text-white">
            {weekScores.filter((s) => s.total_score >= 50).length}
          </p>
          <p className="text-xs text-gray-500 mt-1">days above 50 pts</p>
        </Link>
      </div>

      {/* Recommendations */}
      <Recommendations
        recommendations={todayScore?.recommendations ?? null}
        onRefresh={refreshRecommendations}
      />

      {/* Recent scores */}
      {weekScores.length > 0 && (
        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
          <h3 className="text-white font-semibold mb-4">This Week</h3>
          <div className="space-y-3">
            {weekScores.slice(0, 7).map((score) => {
              const d = new Date(score.score_date + "T00:00:00");
              return (
                <div
                  key={score.id}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <ScoreRing
                      total={score.total_score}
                      hydration={score.hydration_score}
                      diet={score.diet_score}
                      exercise={score.exercise_score}
                      size={40}
                      showLabels={false}
                    />
                    <div>
                      <p className="text-white text-sm font-medium">
                        {format(d, "EEE, MMM d")}
                      </p>
                    </div>
                  </div>
                  <span className="text-white font-semibold">
                    {Math.round(score.total_score)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
