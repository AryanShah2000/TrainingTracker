"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/lib/supabase";
import { Profile, Goal, DailyScore } from "@/lib/types";
import ProfileCard from "@/components/ProfileCard";
import CalendarView from "@/components/CalendarView";
import ScoreRing from "@/components/ScoreRing";
import { format } from "date-fns";

export default function PublicProfilePage() {
  const params = useParams();
  const username = params.username as string;
  const { user } = useAuth();
  const supabase = createClient();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [scores, setScores] = useState<DailyScore[]>([]);
  const [todayScore, setTodayScore] = useState<DailyScore | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedScore, setSelectedScore] = useState<DailyScore | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    // Fetch profile by username
    const { data: profileData } = await supabase
      .from("profiles")
      .select("*")
      .eq("username", username)
      .single();

    if (!profileData) {
      setNotFound(true);
      setDataLoading(false);
      return;
    }

    setProfile(profileData);

    const today = format(new Date(), "yyyy-MM-dd");

    const [goalRes, scoresRes, todayRes, followersRes, followingRes] =
      await Promise.all([
        supabase
          .from("goals")
          .select("*")
          .eq("user_id", profileData.id)
          .eq("is_active", true)
          .single(),
        supabase
          .from("daily_scores")
          .select("id, user_id, score_date, hydration_score, diet_score, exercise_score, total_score")
          .eq("user_id", profileData.id)
          .order("score_date", { ascending: false }),
        supabase
          .from("daily_scores")
          .select("*")
          .eq("user_id", profileData.id)
          .eq("score_date", today)
          .single(),
        supabase
          .from("follows")
          .select("*", { count: "exact", head: true })
          .eq("following_id", profileData.id),
        supabase
          .from("follows")
          .select("*", { count: "exact", head: true })
          .eq("follower_id", profileData.id),
      ]);

    setGoal(goalRes.data);
    setScores(scoresRes.data ?? []);
    setTodayScore(todayRes.data);
    setFollowerCount(followersRes.count ?? 0);
    setFollowingCount(followingRes.count ?? 0);

    // Check if current user follows this profile
    if (user) {
      const { data: followData } = await supabase
        .from("follows")
        .select("*")
        .eq("follower_id", user.id)
        .eq("following_id", profileData.id)
        .single();
      setIsFollowing(!!followData);
    }

    setDataLoading(false);
  }, [username, user]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  async function handleFollow() {
    if (!user || !profile) return;
    await supabase.from("follows").insert({
      follower_id: user.id,
      following_id: profile.id,
    });
    setIsFollowing(true);
    setFollowerCount((c) => c + 1);
  }

  async function handleUnfollow() {
    if (!user || !profile) return;
    await supabase
      .from("follows")
      .delete()
      .eq("follower_id", user.id)
      .eq("following_id", profile.id);
    setIsFollowing(false);
    setFollowerCount((c) => c - 1);
  }

  function handleSelectDate(date: Date) {
    setSelectedDate(date);
    const dateStr = format(date, "yyyy-MM-dd");
    setSelectedScore(scores.find((s) => s.score_date === dateStr) ?? null);
  }

  if (dataLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-4xl font-bold text-gray-700 mb-2">404</p>
          <p className="text-gray-500">User not found</p>
        </div>
      </div>
    );
  }

  const isOwn = user?.id === profile?.id;

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 space-y-6">
      {/* Profile card — scores visible, but NOT detailed logs */}
      <ProfileCard
        profile={profile!}
        activeGoal={goal}
        todayScore={todayScore}
        followerCount={followerCount}
        followingCount={followingCount}
        isOwnProfile={isOwn}
        isFollowing={isFollowing}
        onFollow={handleFollow}
        onUnfollow={handleUnfollow}
      />

      {/* Score calendar — friends see scores, NOT log details */}
      <CalendarView
        scores={scores}
        onSelectDate={handleSelectDate}
        selectedDate={selectedDate}
      />

      {/* Selected date — only show scores, not underlying data */}
      {selectedDate && selectedScore && (
        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
          <p className="text-white font-semibold mb-4">
            {format(selectedDate, "MMMM d, yyyy")}
          </p>
          <div className="flex justify-center mb-4">
            <ScoreRing
              total={selectedScore.total_score}
              hydration={selectedScore.hydration_score}
              diet={selectedScore.diet_score}
              exercise={selectedScore.exercise_score}
              size={140}
            />
          </div>
          {/* Note: recommendations and raw log data are NOT shown to friends */}
        </div>
      )}

      <div className="h-20 md:h-0" />
    </div>
  );
}
