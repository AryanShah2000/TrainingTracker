import Anthropic from "@anthropic-ai/sdk";
import { ScoreBreakdown } from "./scoring";
import { Goal, HydrationLog, DietLog, ExerciseLog } from "./types";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

interface RecommendationInput {
  score: ScoreBreakdown;
  goal: Goal;
  hydrationLogs: HydrationLog[];
  dietLogs: DietLog[];
  exerciseLogs: ExerciseLog[];
  daysUntilEvent: number;
}

export async function generateRecommendations(
  input: RecommendationInput
): Promise<string> {
  const { score, goal, hydrationLogs, dietLogs, exerciseLogs, daysUntilEvent } =
    input;

  const totalHydration = hydrationLogs.reduce((s, l) => s + l.amount_ml, 0);
  const totalCalories = dietLogs.reduce((s, l) => s + (l.calories ?? 0), 0);
  const totalMinutes = exerciseLogs.reduce(
    (s, l) => s + l.duration_minutes,
    0
  );
  const mealTypes = [...new Set(dietLogs.map((l) => l.meal_type))];
  const exerciseTypes = [...new Set(exerciseLogs.map((l) => l.exercise_type))];

  const prompt = `You are a concise training coach for someone preparing for a ${goal.event_type.replace(
    "-",
    " "
  )} (${goal.event_name}) in ${daysUntilEvent} days.

Today's performance:
- Overall score: ${score.total}/100
- Hydration: ${score.hydration.total}/30 (drank ${totalHydration}ml of ${goal.hydration_goal_ml}ml goal)
- Diet: ${score.diet.total}/35 (ate ${totalCalories} of ${goal.calorie_goal} kcal target, meals: ${mealTypes.join(", ") || "none logged"})
- Exercise: ${score.exercise.total}/35 (${totalMinutes} of ${goal.exercise_goal_minutes} min goal, types: ${exerciseTypes.join(", ") || "none logged"})

Give 2-3 brief, actionable recommendations to improve their training today. Be specific and encouraging. Keep it under 100 words. Do not use bullet points or markdown — just plain text paragraphs.`;

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 200,
    messages: [{ role: "user", content: prompt }],
  });

  const block = message.content[0];
  return block.type === "text" ? block.text : "";
}

export async function generateScoreInsight(
  score: ScoreBreakdown,
  goal: Goal
): Promise<string> {
  const prompt = `Given a training score of ${score.total}/100 for someone training for a ${goal.event_type.replace(
    "-",
    " "
  )}, with hydration ${score.hydration.total}/30, diet ${score.diet.total}/35, exercise ${score.exercise.total}/35 — write one short encouraging sentence (under 20 words) summarizing their day.`;

  const message = await anthropic.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 50,
    messages: [{ role: "user", content: prompt }],
  });

  const block = message.content[0];
  return block.type === "text" ? block.text : "";
}
