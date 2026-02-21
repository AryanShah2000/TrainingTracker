"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Zap, Droplets, UtensilsCrossed, Dumbbell, Users } from "lucide-react";
import Link from "next/link";

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Hero */}
      <div className="max-w-4xl mx-auto px-4 pt-20 pb-16 text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-brand-600 mb-6">
          <Zap className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-5xl font-bold text-white mb-4">TrainTrack</h1>
        <p className="text-xl text-gray-400 max-w-xl mx-auto mb-8">
          Track your hydration, diet, and exercise. Get a daily performance
          score and AI-powered recommendations as you train for your goal event.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            href="/login"
            className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-medium text-lg transition-colors"
          >
            Get Started
          </Link>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-4xl mx-auto px-4 pb-20">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
            <div className="w-10 h-10 rounded-lg bg-hydration/10 flex items-center justify-center mb-4">
              <Droplets className="w-5 h-5 text-hydration" />
            </div>
            <h3 className="text-white font-semibold text-lg mb-2">
              Hydration Tracking
            </h3>
            <p className="text-gray-400 text-sm">
              Log every drink throughout the day. Quick-add water with one tap
              or log custom beverages. Worth 30 points of your daily score.
            </p>
          </div>

          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
            <div className="w-10 h-10 rounded-lg bg-diet/10 flex items-center justify-center mb-4">
              <UtensilsCrossed className="w-5 h-5 text-diet" />
            </div>
            <h3 className="text-white font-semibold text-lg mb-2">
              Diet Tracking
            </h3>
            <p className="text-gray-400 text-sm">
              Log meals with calories and macros. Track breakfast, lunch,
              dinner, and snacks. Earn up to 35 points for hitting your
              nutrition targets.
            </p>
          </div>

          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
            <div className="w-10 h-10 rounded-lg bg-exercise/10 flex items-center justify-center mb-4">
              <Dumbbell className="w-5 h-5 text-exercise" />
            </div>
            <h3 className="text-white font-semibold text-lg mb-2">
              Exercise Logging
            </h3>
            <p className="text-gray-400 text-sm">
              Record runs, swims, rides, strength training, and more. Track
              duration, distance, and intensity. Worth up to 35 points daily.
            </p>
          </div>

          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
            <div className="w-10 h-10 rounded-lg bg-brand-600/10 flex items-center justify-center mb-4">
              <Users className="w-5 h-5 text-brand-400" />
            </div>
            <h3 className="text-white font-semibold text-lg mb-2">
              Social & Sharing
            </h3>
            <p className="text-gray-400 text-sm">
              Follow friends to see their daily scores. Share your progress
              while keeping your detailed logs private. Stay motivated together.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
