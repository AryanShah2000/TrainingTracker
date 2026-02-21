"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/lib/supabase";
import { Goal } from "@/lib/types";
import GoalSetup from "@/components/GoalSetup";

export default function SettingsPage() {
  const { user, profile, loading, signOut } = useAuth();
  const router = useRouter();
  const supabase = createClient();
  const [goal, setGoal] = useState<Goal | null>(null);
  const [showNewGoal, setShowNewGoal] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
      return;
    }
    if (user) {
      supabase
        .from("goals")
        .select("*")
        .eq("user_id", user.id)
        .eq("is_active", true)
        .single()
        .then(({ data }) => setGoal(data));
    }
  }, [user, loading]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return null;

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 space-y-6">
      <h1 className="text-2xl font-bold text-white">Settings</h1>

      {/* Current goal */}
      {goal && (
        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
          <h3 className="text-white font-semibold mb-3">Current Goal</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Event</span>
              <span className="text-white">{goal.event_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Type</span>
              <span className="text-white capitalize">
                {goal.event_type.replace("-", " ")}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Date</span>
              <span className="text-white">{goal.event_date}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Daily hydration goal</span>
              <span className="text-white">{goal.hydration_goal_ml}ml</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Daily calorie goal</span>
              <span className="text-white">{goal.calorie_goal} kcal</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Daily exercise goal</span>
              <span className="text-white">
                {goal.exercise_goal_minutes} min
              </span>
            </div>
          </div>
          <button
            onClick={() => setShowNewGoal(true)}
            className="mt-4 w-full py-2 rounded-lg bg-gray-800 text-gray-300 text-sm hover:text-white hover:bg-gray-700 transition-colors"
          >
            Change Goal
          </button>
        </div>
      )}

      {(showNewGoal || !goal) && (
        <GoalSetup
          userId={user!.id}
          onCreated={() => {
            setShowNewGoal(false);
            router.refresh();
          }}
        />
      )}

      {/* Account */}
      <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
        <h3 className="text-white font-semibold mb-3">Account</h3>
        <div className="text-sm space-y-2 mb-4">
          <div className="flex justify-between">
            <span className="text-gray-400">Username</span>
            <span className="text-white">@{profile?.username}</span>
          </div>
        </div>
        <button
          onClick={async () => {
            await signOut();
            router.push("/login");
          }}
          className="w-full py-2 rounded-lg bg-red-500/10 text-red-400 text-sm font-medium hover:bg-red-500/20 transition-colors"
        >
          Sign Out
        </button>
      </div>

      <div className="h-20 md:h-0" />
    </div>
  );
}
