"use client";

import { useState, useMemo } from "react";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isToday,
  addMonths,
  subMonths,
  isSameDay,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DailyScore } from "@/lib/types";

interface CalendarViewProps {
  scores: DailyScore[];
  onSelectDate?: (date: Date) => void;
  selectedDate?: Date | null;
}

export default function CalendarView({
  scores,
  onSelectDate,
  selectedDate,
}: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const scoreMap = useMemo(() => {
    const map = new Map<string, DailyScore>();
    scores.forEach((s) => map.set(s.score_date, s));
    return map;
  }, [scores]);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calStart = startOfWeek(monthStart);
  const calEnd = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  function getScoreColor(total: number): string {
    if (total >= 85) return "bg-green-500";
    if (total >= 70) return "bg-green-600/70";
    if (total >= 50) return "bg-yellow-500/70";
    if (total >= 30) return "bg-orange-500/70";
    return "bg-red-500/60";
  }

  return (
    <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
      {/* Month navigation */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h2 className="text-white font-semibold text-lg">
          {format(currentMonth, "MMMM yyyy")}
        </h2>
        <button
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div
            key={d}
            className="text-center text-xs font-medium text-gray-500 py-2"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Calendar days */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const dateKey = format(day, "yyyy-MM-dd");
          const score = scoreMap.get(dateKey);
          const inMonth = isSameMonth(day, currentMonth);
          const today = isToday(day);
          const selected = selectedDate && isSameDay(day, selectedDate);

          return (
            <button
              key={dateKey}
              onClick={() => onSelectDate?.(day)}
              className={`relative aspect-square flex flex-col items-center justify-center rounded-lg text-sm transition-colors ${
                !inMonth
                  ? "text-gray-700"
                  : selected
                  ? "ring-2 ring-brand-500 text-white"
                  : today
                  ? "text-brand-400 font-semibold"
                  : "text-gray-300 hover:bg-gray-800"
              }`}
            >
              <span>{format(day, "d")}</span>
              {score && inMonth && (
                <span
                  className={`absolute bottom-1 w-1.5 h-1.5 rounded-full ${getScoreColor(
                    score.total_score
                  )}`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-3 mt-4 text-xs text-gray-500">
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-green-500" />
          85+
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-yellow-500/70" />
          50-84
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-red-500/60" />
          &lt;50
        </div>
      </div>
    </div>
  );
}
