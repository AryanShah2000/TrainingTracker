"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase";
import { DietLog, MealType } from "@/lib/types";
import { UtensilsCrossed, Plus, Trash2 } from "lucide-react";

const MEAL_TYPES: { value: MealType; label: string }[] = [
  { value: "breakfast", label: "Breakfast" },
  { value: "lunch", label: "Lunch" },
  { value: "dinner", label: "Dinner" },
  { value: "snack", label: "Snack" },
];

interface DietLoggerProps {
  userId: string;
  logs: DietLog[];
  calorieGoal: number;
  onUpdate: () => void;
}

export default function DietLogger({
  userId,
  logs,
  calorieGoal,
  onUpdate,
}: DietLoggerProps) {
  const [showForm, setShowForm] = useState(false);
  const [mealType, setMealType] = useState<MealType>("lunch");
  const [description, setDescription] = useState("");
  const [calories, setCalories] = useState<number | "">("");
  const [protein, setProtein] = useState<number | "">("");
  const [carbs, setCarbs] = useState<number | "">("");
  const [fat, setFat] = useState<number | "">("");
  const supabase = createClient();

  const totalCalories = logs.reduce((sum, l) => sum + (l.calories ?? 0), 0);
  const totalProtein = logs.reduce((sum, l) => sum + (l.protein_g ?? 0), 0);
  const totalCarbs = logs.reduce((sum, l) => sum + (l.carbs_g ?? 0), 0);
  const totalFat = logs.reduce((sum, l) => sum + (l.fat_g ?? 0), 0);
  const progress = Math.min((totalCalories / calorieGoal) * 100, 100);

  const mealCounts = logs.reduce(
    (acc, l) => {
      acc[l.meal_type] = (acc[l.meal_type] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  async function addLog(e: React.FormEvent) {
    e.preventDefault();
    await supabase.from("diet_logs").insert({
      user_id: userId,
      meal_type: mealType,
      description: description || null,
      calories: calories || null,
      protein_g: protein || null,
      carbs_g: carbs || null,
      fat_g: fat || null,
    });
    resetForm();
    onUpdate();
  }

  function resetForm() {
    setDescription("");
    setCalories("");
    setProtein("");
    setCarbs("");
    setFat("");
    setShowForm(false);
  }

  async function deleteLog(id: string) {
    await supabase.from("diet_logs").delete().eq("id", id);
    onUpdate();
  }

  return (
    <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <UtensilsCrossed className="w-5 h-5 text-diet" />
          <h3 className="text-white font-semibold">Diet</h3>
        </div>
        <span className="text-sm text-gray-400">
          {totalCalories} / {calorieGoal} kcal
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 bg-gray-800 rounded-full mb-4">
        <div
          className="h-full bg-diet rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Macro summary */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="text-center p-2 rounded-lg bg-gray-800/50">
          <p className="text-xs text-gray-500">Protein</p>
          <p className="text-sm font-medium text-white">{Math.round(totalProtein)}g</p>
        </div>
        <div className="text-center p-2 rounded-lg bg-gray-800/50">
          <p className="text-xs text-gray-500">Carbs</p>
          <p className="text-sm font-medium text-white">{Math.round(totalCarbs)}g</p>
        </div>
        <div className="text-center p-2 rounded-lg bg-gray-800/50">
          <p className="text-xs text-gray-500">Fat</p>
          <p className="text-sm font-medium text-white">{Math.round(totalFat)}g</p>
        </div>
      </div>

      {/* Meal type chips */}
      <div className="flex gap-2 mb-4">
        {MEAL_TYPES.map((m) => (
          <div
            key={m.value}
            className={`px-3 py-1.5 rounded-full text-xs font-medium ${
              mealCounts[m.value]
                ? "bg-diet/10 text-diet"
                : "bg-gray-800 text-gray-500"
            }`}
          >
            {m.label}
            {mealCounts[m.value] ? ` (${mealCounts[m.value]})` : ""}
          </div>
        ))}
      </div>

      {/* Add form */}
      {showForm ? (
        <form
          onSubmit={addLog}
          className="p-4 rounded-lg bg-gray-800/50 border border-gray-700 space-y-3 mb-4"
        >
          <select
            value={mealType}
            onChange={(e) => setMealType(e.target.value as MealType)}
            className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-diet"
          >
            {MEAL_TYPES.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What did you eat?"
            className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-diet"
          />

          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              value={calories}
              onChange={(e) =>
                setCalories(e.target.value ? Number(e.target.value) : "")
              }
              placeholder="Calories"
              min={0}
              className="px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-diet"
            />
            <input
              type="number"
              value={protein}
              onChange={(e) =>
                setProtein(e.target.value ? Number(e.target.value) : "")
              }
              placeholder="Protein (g)"
              min={0}
              className="px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-diet"
            />
            <input
              type="number"
              value={carbs}
              onChange={(e) =>
                setCarbs(e.target.value ? Number(e.target.value) : "")
              }
              placeholder="Carbs (g)"
              min={0}
              className="px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-diet"
            />
            <input
              type="number"
              value={fat}
              onChange={(e) =>
                setFat(e.target.value ? Number(e.target.value) : "")
              }
              placeholder="Fat (g)"
              min={0}
              className="px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-diet"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 py-2 rounded-lg bg-diet/20 text-diet text-sm font-medium hover:bg-diet/30 transition-colors"
            >
              Add Meal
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
          className="w-full py-2 rounded-lg border border-dashed border-gray-700 text-gray-500 text-sm hover:text-diet hover:border-diet/30 transition-colors mb-4"
        >
          <Plus className="w-3 h-3 inline mr-1" />
          Log meal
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
                  <span className="text-xs text-diet/70 capitalize font-medium">
                    {log.meal_type}
                  </span>
                  {log.calories && (
                    <>
                      <span className="text-gray-600">·</span>
                      <span className="text-gray-400">{log.calories} kcal</span>
                    </>
                  )}
                </div>
                {log.description && (
                  <p className="text-gray-500 text-xs truncate mt-0.5">
                    {log.description}
                  </p>
                )}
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
