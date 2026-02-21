import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { generateRecommendations } from "@/lib/llm";
import { calculateDailyScore } from "@/lib/scoring";
import { format } from "date-fns";

export async function GET(req: NextRequest) {
  const supabase = createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const dateStr = format(new Date(), "yyyy-MM-dd");
  const startOfDay = `${dateStr}T00:00:00`;
  const endOfDay = `${dateStr}T23:59:59`;

  const { data: goal } = await supabase
    .from("goals")
    .select("*")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .single();

  if (!goal) {
    return NextResponse.json(
      { error: "No active goal set" },
      { status: 400 }
    );
  }

  const [hydrationRes, dietRes, exerciseRes] = await Promise.all([
    supabase
      .from("hydration_logs")
      .select("*")
      .eq("user_id", user.id)
      .gte("logged_at", startOfDay)
      .lte("logged_at", endOfDay),
    supabase
      .from("diet_logs")
      .select("*")
      .eq("user_id", user.id)
      .gte("logged_at", startOfDay)
      .lte("logged_at", endOfDay),
    supabase
      .from("exercise_logs")
      .select("*")
      .eq("user_id", user.id)
      .gte("logged_at", startOfDay)
      .lte("logged_at", endOfDay),
  ]);

  const hydrationLogs = hydrationRes.data ?? [];
  const dietLogs = dietRes.data ?? [];
  const exerciseLogs = exerciseRes.data ?? [];

  const score = calculateDailyScore(hydrationLogs, dietLogs, exerciseLogs, goal);
  const daysUntilEvent = Math.max(
    0,
    Math.ceil(
      (new Date(goal.event_date + "T00:00:00").getTime() - new Date().getTime()) /
        (1000 * 60 * 60 * 24)
    )
  );

  try {
    const recommendations = await generateRecommendations({
      score,
      goal,
      hydrationLogs,
      dietLogs,
      exerciseLogs,
      daysUntilEvent,
    });

    // Update stored recommendations
    await supabase.from("daily_scores").upsert(
      {
        user_id: user.id,
        score_date: dateStr,
        hydration_score: score.hydration.total,
        diet_score: score.diet.total,
        exercise_score: score.exercise.total,
        total_score: score.total,
        recommendations,
      },
      { onConflict: "user_id,score_date" }
    );

    return NextResponse.json({ recommendations });
  } catch (err) {
    console.error("LLM error:", err);
    return NextResponse.json(
      { error: "Failed to generate recommendations" },
      { status: 500 }
    );
  }
}
