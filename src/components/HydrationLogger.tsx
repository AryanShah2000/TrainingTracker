"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase";
import { HydrationLog, DrinkType } from "@/lib/types";
import { Droplets, Plus, Trash2 } from "lucide-react";

const DRINK_TYPES: { value: DrinkType; label: string; defaultMl: number }[] = [
  { value: "water", label: "Water", defaultMl: 250 },
  { value: "sports-drink", label: "Sports Drink", defaultMl: 500 },
  { value: "tea", label: "Tea", defaultMl: 240 },
  { value: "coffee", label: "Coffee", defaultMl: 240 },
  { value: "juice", label: "Juice", defaultMl: 200 },
  { value: "other", label: "Other", defaultMl: 250 },
];

const QUICK_ADD = [
  { label: "Glass", ml: 250 },
  { label: "Bottle", ml: 500 },
  { label: "Large", ml: 750 },
];

interface HydrationLoggerProps {
  userId: string;
  logs: HydrationLog[];
  goalMl: number;
  onUpdate: () => void;
}

export default function HydrationLogger({
  userId,
  logs,
  goalMl,
  onUpdate,
}: HydrationLoggerProps) {
  const [drinkType, setDrinkType] = useState<DrinkType>("water");
  const [amount, setAmount] = useState(250);
  const [showForm, setShowForm] = useState(false);
  const supabase = createClient();

  const totalMl = logs.reduce((sum, l) => sum + l.amount_ml, 0);
  const progress = Math.min((totalMl / goalMl) * 100, 100);

  async function addLog() {
    await supabase.from("hydration_logs").insert({
      user_id: userId,
      amount_ml: amount,
      drink_type: drinkType,
    });
    onUpdate();
    setShowForm(false);
  }

  async function quickAdd(ml: number) {
    await supabase.from("hydration_logs").insert({
      user_id: userId,
      amount_ml: ml,
      drink_type: "water",
    });
    onUpdate();
  }

  async function deleteLog(id: string) {
    await supabase.from("hydration_logs").delete().eq("id", id);
    onUpdate();
  }

  return (
    <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Droplets className="w-5 h-5 text-hydration" />
          <h3 className="text-white font-semibold">Hydration</h3>
        </div>
        <span className="text-sm text-gray-400">
          {totalMl}ml / {goalMl}ml
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 bg-gray-800 rounded-full mb-4">
        <div
          className="h-full bg-hydration rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Quick add */}
      <div className="flex gap-2 mb-4">
        {QUICK_ADD.map((q) => (
          <button
            key={q.label}
            onClick={() => quickAdd(q.ml)}
            className="flex-1 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-sm text-gray-300 hover:text-white transition-colors border border-gray-700"
          >
            <Plus className="w-3 h-3 inline mr-1" />
            {q.label} ({q.ml}ml)
          </button>
        ))}
      </div>

      {/* Custom add */}
      {showForm ? (
        <div className="p-4 rounded-lg bg-gray-800/50 border border-gray-700 space-y-3 mb-4">
          <div className="flex gap-3">
            <select
              value={drinkType}
              onChange={(e) => {
                const type = e.target.value as DrinkType;
                setDrinkType(type);
                const d = DRINK_TYPES.find((t) => t.value === type);
                if (d) setAmount(d.defaultMl);
              }}
              className="flex-1 px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-hydration"
            >
              {DRINK_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              min={1}
              className="w-24 px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-hydration"
              placeholder="ml"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={addLog}
              className="flex-1 py-2 rounded-lg bg-hydration/20 text-hydration text-sm font-medium hover:bg-hydration/30 transition-colors"
            >
              Add
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-lg bg-gray-800 text-gray-400 text-sm hover:text-white transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowForm(true)}
          className="w-full py-2 rounded-lg border border-dashed border-gray-700 text-gray-500 text-sm hover:text-hydration hover:border-hydration/30 transition-colors mb-4"
        >
          + Custom drink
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
              <div className="flex items-center gap-2">
                <span className="text-gray-300">{log.amount_ml}ml</span>
                <span className="text-gray-600">·</span>
                <span className="text-gray-500">{log.drink_type}</span>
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
