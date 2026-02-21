export interface Profile {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface Goal {
  id: string;
  user_id: string;
  event_name: string;
  event_type: string;
  event_date: string;
  hydration_goal_ml: number;
  calorie_goal: number;
  exercise_goal_minutes: number;
  is_active: boolean;
  created_at: string;
}

export interface HydrationLog {
  id: string;
  user_id: string;
  amount_ml: number;
  drink_type: string;
  logged_at: string;
}

export interface DietLog {
  id: string;
  user_id: string;
  meal_type: string;
  description: string | null;
  calories: number | null;
  protein_g: number | null;
  carbs_g: number | null;
  fat_g: number | null;
  logged_at: string;
}

export interface ExerciseLog {
  id: string;
  user_id: string;
  exercise_type: string;
  duration_minutes: number;
  distance_km: number | null;
  intensity: "low" | "medium" | "high";
  notes: string | null;
  logged_at: string;
}

export interface DailyScore {
  id: string;
  user_id: string;
  score_date: string;
  hydration_score: number;
  diet_score: number;
  exercise_score: number;
  total_score: number;
  recommendations: string | null;
  created_at: string;
}

export interface Follow {
  follower_id: string;
  following_id: string;
  created_at: string;
}

export type DrinkType = "water" | "sports-drink" | "tea" | "coffee" | "juice" | "other";

export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export type ExerciseType =
  | "run"
  | "swim"
  | "cycle"
  | "strength"
  | "yoga"
  | "walk"
  | "hiit"
  | "other";

export type Intensity = "low" | "medium" | "high";

export type EventType =
  | "5k"
  | "10k"
  | "half-marathon"
  | "marathon"
  | "triathlon"
  | "century-ride"
  | "spartan-race"
  | "general-fitness"
  | "other";
