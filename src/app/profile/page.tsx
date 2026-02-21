"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/lib/supabase";
import { Goal, DailyScore } from "@/lib/types";
import ProfileCard from "@/components/ProfileCard";
import CalendarView from "@/components/CalendarView";
import DailyScoreCard from "@/components/DailyScoreCard";
import { Camera, Settings, Share2 } from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";

export default function ProfilePage() {
  const { user, profile, loading, refreshProfile } = useAuth();
  const router = useRouter();
  const supabase = createClient();

  const [goal, setGoal] = useState<Goal | null>(null);
  const [todayScore, setTodayScore] = useState<DailyScore | null>(null);
  const [scores, setScores] = useState<DailyScore[]>([]);
  const [followerCount, setFollowerCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [selectedScore, setSelectedScore] = useState<DailyScore | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState("");
  const [fullName, setFullName] = useState("");
  const [uploading, setUploading] = useState(false);

  const fetchData = useCallback(async () => {
    if (!user) return;

    const today = format(new Date(), "yyyy-MM-dd");

    const [goalRes, todayRes, scoresRes, followersRes, followingRes] =
      await Promise.all([
        supabase
          .from("goals")
          .select("*")
          .eq("user_id", user.id)
          .eq("is_active", true)
          .single(),
        supabase
          .from("daily_scores")
          .select("*")
          .eq("user_id", user.id)
          .eq("score_date", today)
          .single(),
        supabase
          .from("daily_scores")
          .select("*")
          .eq("user_id", user.id)
          .order("score_date", { ascending: false }),
        supabase
          .from("follows")
          .select("*", { count: "exact", head: true })
          .eq("following_id", user.id),
        supabase
          .from("follows")
          .select("*", { count: "exact", head: true })
          .eq("follower_id", user.id),
      ]);

    setGoal(goalRes.data);
    setTodayScore(todayRes.data);
    setScores(scoresRes.data ?? []);
    setFollowerCount(followersRes.count ?? 0);
    setFollowingCount(followingRes.count ?? 0);
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
      return;
    }
    if (user) fetchData();
  }, [user, loading, router, fetchData]);

  useEffect(() => {
    if (profile) {
      setBio(profile.bio ?? "");
      setFullName(profile.full_name ?? "");
    }
  }, [profile]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    await supabase
      .from("profiles")
      .update({ full_name: fullName, bio })
      .eq("id", user!.id);
    await refreshProfile();
    setEditing(false);
  }

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploading(true);
    const ext = file.name.split(".").pop();
    const filePath = `${user.id}/avatar.${ext}`;

    await supabase.storage.from("avatars").upload(filePath, file, {
      upsert: true,
    });

    const {
      data: { publicUrl },
    } = supabase.storage.from("avatars").getPublicUrl(filePath);

    await supabase
      .from("profiles")
      .update({ avatar_url: publicUrl })
      .eq("id", user.id);

    await refreshProfile();
    setUploading(false);
  }

  function handleSelectDate(date: Date) {
    setSelectedDate(date);
    const dateStr = format(date, "yyyy-MM-dd");
    setSelectedScore(scores.find((s) => s.score_date === dateStr) ?? null);
  }

  function copyProfileLink() {
    if (profile) {
      navigator.clipboard.writeText(
        `${window.location.origin}/profile/${profile.username}`
      );
    }
  }

  if (loading || !profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 space-y-6">
      {/* Actions */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Profile</h1>
        <div className="flex gap-2">
          <button
            onClick={copyProfileLink}
            className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white transition-colors"
            title="Copy profile link"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <Link
            href="/settings"
            className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white transition-colors"
          >
            <Settings className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Profile card */}
      <ProfileCard
        profile={profile}
        activeGoal={goal}
        todayScore={todayScore}
        followerCount={followerCount}
        followingCount={followingCount}
        isOwnProfile
      />

      {/* Avatar upload */}
      <div className="bg-gray-900 rounded-2xl p-5 border border-gray-800">
        <label className="flex items-center gap-3 cursor-pointer">
          <div className="p-2 rounded-lg bg-gray-800">
            <Camera className="w-4 h-4 text-gray-400" />
          </div>
          <div>
            <p className="text-sm text-white font-medium">
              {uploading ? "Uploading..." : "Change Profile Photo"}
            </p>
            <p className="text-xs text-gray-500">JPG, PNG up to 2MB</p>
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={handleAvatarUpload}
            className="hidden"
            disabled={uploading}
          />
        </label>
      </div>

      {/* Edit profile */}
      {editing ? (
        <form
          onSubmit={handleSaveProfile}
          className="bg-gray-900 rounded-2xl p-6 border border-gray-800 space-y-4"
        >
          <h3 className="text-white font-semibold">Edit Profile</h3>
          <div>
            <label className="block text-sm text-gray-400 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              maxLength={200}
              className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="px-4 py-2 rounded-lg bg-gray-800 text-gray-400 text-sm hover:text-white"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button
          onClick={() => setEditing(true)}
          className="w-full py-2.5 rounded-xl bg-gray-900 border border-gray-800 text-gray-400 text-sm hover:text-white hover:border-gray-700 transition-colors"
        >
          Edit Profile
        </button>
      )}

      {/* Calendar */}
      <CalendarView
        scores={scores}
        onSelectDate={handleSelectDate}
        selectedDate={selectedDate}
      />

      {selectedDate && selectedScore && (
        <DailyScoreCard score={selectedScore} />
      )}

      <div className="h-20 md:h-0" />
    </div>
  );
}
