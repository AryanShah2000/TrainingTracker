"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase";
import { ExerciseLog, ExerciseType, Intensity } from "@/lib/types";
import { Dumbbell, Plus, Trash2 } from "lucide-react";

const EXERCISE_TYPES: { value: ExerciseType; label: string }[] = [
  { value: "run", label: "Run" },
  { value: "swim", label: "Swim" },
  { value: "cycle", label: "Cycle" },
  { value: "strength", label: "Strength" },
  { value: "yoga", label: "Yoga" },
  { value: "walk", label: "Walk" },
  { value: "hiit", label: "HIIT" },
  { value: "other", label: "Other" },
];

const INTENSITIES: { value: Intensity; label: string; color: string }[] = [
  { value: "low", label: "Low", color: "text-green-400" },
  { value: "medium", label: "Medium", color: "text-yellow-400" },
  { value: "high", label: "High", color: "text-red-400" },
];

interface ExerciseLoggerProps {
  userId: string;
  logs: ExerciseLog[];
  goalMinutes: number;
  onUpdate: () => void;
}

export default function ExerciseLogger({
  userId,
  logs,
  goalMinutes,
  onUpdate,
}: ExerciseLoggerProps) {
  const [showForm, setShowForm] = useState(false);
  const [exerciseType, setExerciseType] = useState<ExerciseType>("run");
  const [duration, setDuration] = useState<number | "">(30);
  const [distance, setDistance] = useState<number | "">("");
  const [intensity, setIntensity] = useState<Intensity>("medium");
  const [notes, setNotes] = useState("");
  const supabase = createClient();

  const totalMinutes = logs.reduce((sum, l) => sum + l.duration_minutes, 0);
  const totalDistance = logs.reduce(
    (sum, l) => sum + (l.distance_km ?? 0),
    0
  );
  const progress = Math.min((totalMinutes / goalMinutes) * 100, 100);

  async function addLog(e: React.FormEvent) {
    e.preventDefault();
    await supabase.from("exercise_logs").insert({
      user_id: userId,
      exercise_type: exerciseType,
      duration_minutes: duration || 0,
      distance_km: distance || null,
      intensity,
      notes: notes || null,
    });
    resetForm();
    onUpdate();
  }

  function resetForm() {
    setExerciseType("run");
    setDuration(30);
    setDistance("");
    setIntensity("medium");
    setNotes("");
    setShowForm(false);
  }

  async function deleteLog(id: string) {
    await supabase.from("exercise_logs").delete().eq("id", id);
    onUpdate();
  }

  return (
    <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Dumbbell className="w-5 h-5 text-exercise" />
          <h3 className="text-white font-semibold">Exercise</h3>
        </div>
        <span className="text-sm text-gray-400">
          {totalMinutes} / {goalMinutes} min
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 bg-gray-800 rounded-full mb-4">
        <div
          className="h-full bg-exercise rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="text-center p-2 rounded-lg bg-gray-800/50">
          <p className="text-xs text-gray-500">Workouts</p>
          <p className="text-sm font-medium text-white">{logs.length}</p>
        </div>
        <div className="text-center p-2 rounded-lg bg-gray-800/50">
          <p className="text-xs text-gray-500">Duration</p>
          <p className="text-sm font-medium text-white">{totalMinutes} min</p>
        </div>
        <div className="text-center p-2 rounded-lg bg-gray-800/50">
          <p className="text-xs text-gray-500">Distance</p>
          <p className="text-sm font-medium text-white">
            {totalDistance.toFixed(1)} km
          </p>
        </div>
      </div>

      {/* Add form */}
      {showForm ? (
        <form
          onSubmit={addLog}
          className="p-4 rounded-lg bg-gray-800/50 border border-gray-700 space-y-3 mb-4"
        >
          <div className="grid grid-cols-2 gap-2">
            <select
              value={exerciseType}
              onChange={(e) =>
                setExerciseType(e.target.value as ExerciseType)
              }
              className="px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-exercise"
            >
              {EXERCISE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>

            <select
              value={intensity}
              onChange={(e) => setIntensity(e.target.value as Intensity)}
              className="px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-exercise"
            >
              {INTENSITIES.map((i) => (
                <option key={i.value} value={i.value}>
                  {i.label} Intensity
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              value={duration}
              onChange={(e) =>
                setDuration(e.target.value ? Number(e.target.value) : "")
              }
              placeholder="Duration (min)"
              min={1}
              required
              className="px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-exercise"
            />
            <input
              type="number"
              value={distance}
              onChange={(e) =>
                setDistance(e.target.value ? Number(e.target.value) : "")
              }
              placeholder="Distance (km)"
              min={0}
              step={0.1}
              className="px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-exercise"
            />
          </div>

          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes (optional)"
            className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-exercise"
          />

          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 py-2 rounded-lg bg-exercise/20 text-exercise text-sm font-medium hover:bg-exercise/30 transition-colors"
            >
              Add Exercise
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 rounded-lg bg-gray-800 text-gray-400 text-sm hover:text-white transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button
          onClick={() => setShowForm(true)}
          className="w-full py-2 rounded-lg border border-dashed border-gray-700 text-gray-500 text-sm hover:text-exercise hover:border-exercise/30 transition-colors mb-4"
        >
          <Plus className="w-3 h-3 inline mr-1" />
          Log exercise
        </button>
      )}

      {/* Log entries */}
      {logs.length > 0 && (
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {logs.map((log) => (
            <div
              key={log.id}
              className="flex items-center justify-between py-2 px-3 rounded-lg bg-gray-800/30 text-sm"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-white capitalize font-medium">
                    {log.exercise_type}
                  </span>
                  <span className="text-gray-600">·</span>
                  <span className="text-gray-400">
                    {log.duration_minutes} min
                  </span>
                  {log.distance_km && (
                    <>
                      <span className="text-gray-600">·</span>
                      <span className="text-gray-400">
                        {log.distance_km} km
                      </span>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-1 mt-0.5">
                  <span
                    className={`text-xs capitalize ${
                      INTENSITIES.find((i) => i.value === log.intensity)
                        ?.color ?? "text-gray-400"
                    }`}
                  >
                    {log.intensity}
                  </span>
                  {log.notes && (
                    <span className="text-gray-600 text-xs truncate">
                      — {log.notes}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-600 text-xs">
                  {new Date(log.logged_at).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                <button
                  onClick={() => deleteLog(log.id)}
                  className="text-gray-600 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
