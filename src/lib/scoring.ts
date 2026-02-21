import { HydrationLog, DietLog, ExerciseLog, Goal } from "./types";

/**
 * Scoring breakdown (total 100 points):
 *
 * HYDRATION (30 points):
 *   - Volume goal met (20 pts): linear scale based on % of daily goal
 *   - Consistency (10 pts): drinking spread throughout day vs all at once
 *
 * DIET (35 points):
 *   - Calorie target (15 pts): hitting calorie range (±15% of goal)
 *   - Meal regularity (10 pts): eating 3+ meals at reasonable intervals
 *   - Macro balance (10 pts): protein/carb/fat distribution
 *
 * EXERCISE (35 points):
 *   - Workout completion (15 pts): did at least one workout
 *   - Duration goal (10 pts): meeting daily minutes target
 *   - Intensity match (10 pts): appropriate intensity for training plan
 */

export interface ScoreBreakdown {
  hydration: {
    total: number;
    volume: number;
    consistency: number;
  };
  diet: {
    total: number;
    calories: number;
    regularity: number;
    macros: number;
  };
  exercise: {
    total: number;
    completion: number;
    duration: number;
    intensity: number;
  };
  total: number;
}

export function calculateHydrationScore(
  logs: HydrationLog[],
  goalMl: number
): ScoreBreakdown["hydration"] {
  if (logs.length === 0) return { total: 0, volume: 0, consistency: 0 };

  // Volume score (20 pts)
  const totalMl = logs.reduce((sum, l) => sum + l.amount_ml, 0);
  const volumeRatio = Math.min(totalMl / goalMl, 1.0);
  const volume = Math.round(volumeRatio * 20);

  // Consistency score (10 pts) — reward spread-out drinking
  let consistency = 0;
  if (logs.length >= 6) {
    consistency = 10;
  } else if (logs.length >= 4) {
    consistency = 7;
  } else if (logs.length >= 2) {
    consistency = 4;
  } else {
    consistency = 1;
  }

  // If they also spread across different hours, bonus
  const hours = new Set(logs.map((l) => new Date(l.logged_at).getHours()));
  if (hours.size >= 5) {
    consistency = Math.min(consistency + 2, 10);
  }

  const total = Math.min(volume + consistency, 30);
  return { total, volume, consistency };
}

export function calculateDietScore(
  logs: DietLog[],
  calorieGoal: number
): ScoreBreakdown["diet"] {
  if (logs.length === 0) return { total: 0, calories: 0, regularity: 0, macros: 0 };

  // Calorie score (15 pts) — reward being within ±15% of goal
  const totalCalories = logs.reduce((sum, l) => sum + (l.calories ?? 0), 0);
  let calories = 0;
  if (totalCalories > 0) {
    const ratio = totalCalories / calorieGoal;
    if (ratio >= 0.85 && ratio <= 1.15) {
      calories = 15;
    } else if (ratio >= 0.7 && ratio <= 1.3) {
      calories = 10;
    } else if (ratio >= 0.5) {
      calories = 5;
    } else {
      calories = 2;
    }
  }

  // Meal regularity (10 pts) — reward eating 3+ distinct meals
  const mealTypes = new Set(logs.map((l) => l.meal_type));
  let regularity = 0;
  if (mealTypes.size >= 3) {
    regularity = 10;
  } else if (mealTypes.size === 2) {
    regularity = 6;
  } else {
    regularity = 3;
  }

  // Macro balance (10 pts) — reward logging macros and having balance
  const totalProtein = logs.reduce((sum, l) => sum + (l.protein_g ?? 0), 0);
  const totalCarbs = logs.reduce((sum, l) => sum + (l.carbs_g ?? 0), 0);
  const totalFat = logs.reduce((sum, l) => sum + (l.fat_g ?? 0), 0);
  const totalMacroGrams = totalProtein + totalCarbs + totalFat;

  let macros = 0;
  if (totalMacroGrams > 0) {
    const proteinPct = totalProtein / totalMacroGrams;
    const carbsPct = totalCarbs / totalMacroGrams;
    const fatPct = totalFat / totalMacroGrams;

    // Ideal ranges: protein 20-35%, carbs 40-55%, fat 20-35%
    let balanced = 0;
    if (proteinPct >= 0.15 && proteinPct <= 0.40) balanced++;
    if (carbsPct >= 0.35 && carbsPct <= 0.60) balanced++;
    if (fatPct >= 0.15 && fatPct <= 0.40) balanced++;

    if (balanced === 3) macros = 10;
    else if (balanced === 2) macros = 7;
    else macros = 4;
  } else {
    // They logged meals but no macros — give partial credit
    macros = 3;
  }

  const total = Math.min(calories + regularity + macros, 35);
  return { total, calories, regularity, macros };
}

export function calculateExerciseScore(
  logs: ExerciseLog[],
  goalMinutes: number
): ScoreBreakdown["exercise"] {
  if (logs.length === 0) return { total: 0, completion: 0, duration: 0, intensity: 0 };

  // Completion score (15 pts) — did at least one workout
  const completion = logs.length > 0 ? 15 : 0;

  // Duration score (10 pts) — meeting daily minutes target
  const totalMinutes = logs.reduce((sum, l) => sum + l.duration_minutes, 0);
  const durationRatio = Math.min(totalMinutes / goalMinutes, 1.0);
  const duration = Math.round(durationRatio * 10);

  // Intensity score (10 pts) — reward variety and appropriate intensity
  const intensities = logs.map((l) => l.intensity);
  const hasHigh = intensities.includes("high");
  const hasMedium = intensities.includes("medium");
  const hasLow = intensities.includes("low");

  let intensity = 0;
  if (hasHigh && hasMedium) {
    intensity = 10; // Good mix
  } else if (hasHigh) {
    intensity = 8;
  } else if (hasMedium) {
    intensity = 7;
  } else if (hasLow) {
    intensity = 4;
  }

  // Bonus for multiple workout types
  const types = new Set(logs.map((l) => l.exercise_type));
  if (types.size >= 2) {
    intensity = Math.min(intensity + 2, 10);
  }

  const total = Math.min(completion + duration + intensity, 35);
  return { total, completion, duration, intensity };
}

export function calculateDailyScore(
  hydrationLogs: HydrationLog[],
  dietLogs: DietLog[],
  exerciseLogs: ExerciseLog[],
  goal: Goal
): ScoreBreakdown {
  const hydration = calculateHydrationScore(hydrationLogs, goal.hydration_goal_ml);
  const diet = calculateDietScore(dietLogs, goal.calorie_goal);
  const exercise = calculateExerciseScore(exerciseLogs, goal.exercise_goal_minutes);

  return {
    hydration,
    diet,
    exercise,
    total: hydration.total + diet.total + exercise.total,
  };
}
