"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase";
import { EventType } from "@/lib/types";
import { Target } from "lucide-react";

const EVENT_TYPES: { value: EventType; label: string }[] = [
  { value: "5k", label: "5K" },
  { value: "10k", label: "10K" },
  { value: "half-marathon", label: "Half Marathon" },
  { value: "marathon", label: "Marathon" },
  { value: "triathlon", label: "Triathlon" },
  { value: "century-ride", label: "Century Ride" },
  { value: "spartan-race", label: "Spartan Race" },
  { value: "general-fitness", label: "General Fitness" },
  { value: "other", label: "Other" },
];

interface GoalSetupProps {
  userId: string;
  onCreated: () => void;
}

export default function GoalSetup({ userId, onCreated }: GoalSetupProps) {
  const [eventName, setEventName] = useState("");
  const [eventType, setEventType] = useState<EventType>("half-marathon");
  const [eventDate, setEventDate] = useState("");
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    // Set sensible defaults based on event type
    const defaults: Record<string, { hydration: number; calories: number; exercise: number }> = {
      "5k": { hydration: 2000, calories: 2000, exercise: 30 },
      "10k": { hydration: 2200, calories: 2200, exercise: 45 },
      "half-marathon": { hydration: 2500, calories: 2400, exercise: 60 },
      "marathon": { hydration: 3000, calories: 2800, exercise: 75 },
      "triathlon": { hydration: 3000, calories: 3000, exercise: 90 },
      "century-ride": { hydration: 3000, calories: 3000, exercise: 90 },
      "spartan-race": { hydration: 2500, calories: 2600, exercise: 60 },
      "general-fitness": { hydration: 2000, calories: 2000, exercise: 30 },
      "other": { hydration: 2500, calories: 2200, exercise: 45 },
    };

    const d = defaults[eventType] ?? defaults["other"];

    // Deactivate existing goals
    await supabase
      .from("goals")
      .update({ is_active: false })
      .eq("user_id", userId);

    await supabase.from("goals").insert({
      user_id: userId,
      event_name: eventName,
      event_type: eventType,
      event_date: eventDate,
      hydration_goal_ml: d.hydration,
      calorie_goal: d.calories,
      exercise_goal_minutes: d.exercise,
    });

    setLoading(false);
    onCreated();
  }

  return (
    <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
      <div className="flex items-center gap-2 mb-6">
        <Target className="w-5 h-5 text-brand-400" />
        <h2 className="text-white font-semibold text-lg">Set Your Goal</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">
            Event Name
          </label>
          <input
            type="text"
            value={eventName}
            onChange={(e) => setEventName(e.target.value)}
            required
            placeholder="e.g. Chicago Half Marathon 2026"
            className="w-full px-4 py-2.5 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">
            Event Type
          </label>
          <select
            value={eventType}
            onChange={(e) => setEventType(e.target.value as EventType)}
            className="w-full px-4 py-2.5 rounded-lg bg-gray-800 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            {EVENT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">
            Event Date
          </label>
          <input
            type="date"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            required
            className="w-full px-4 py-2.5 rounded-lg bg-gray-800 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-medium transition-colors disabled:opacity-50"
        >
          {loading ? "Setting up..." : "Set Goal"}
        </button>
      </form>
    </div>
  );
}
