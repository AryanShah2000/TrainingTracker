"use client";

import Image from "next/image";
import { Profile, Goal, DailyScore } from "@/lib/types";
import ScoreRing from "./ScoreRing";

interface ProfileCardProps {
  profile: Profile;
  activeGoal?: Goal | null;
  todayScore?: DailyScore | null;
  followerCount?: number;
  followingCount?: number;
  isOwnProfile?: boolean;
  isFollowing?: boolean;
  onFollow?: () => void;
  onUnfollow?: () => void;
}

export default function ProfileCard({
  profile,
  activeGoal,
  todayScore,
  followerCount = 0,
  followingCount = 0,
  isOwnProfile = false,
  isFollowing = false,
  onFollow,
  onUnfollow,
}: ProfileCardProps) {
  function daysUntilEvent(dateStr: string): number {
    const diff =
      new Date(dateStr + "T00:00:00").getTime() - new Date().getTime();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }

  return (
    <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className="w-16 h-16 rounded-full bg-gray-700 flex items-center justify-center overflow-hidden flex-shrink-0">
          {profile.avatar_url ? (
            <Image
              src={profile.avatar_url}
              alt={profile.username}
              width={64}
              height={64}
              className="object-cover w-full h-full"
            />
          ) : (
            <span className="text-2xl font-bold text-gray-400">
              {profile.username[0]?.toUpperCase()}
            </span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h2 className="text-white font-bold text-lg truncate">
            {profile.full_name || profile.username}
          </h2>
          <p className="text-gray-400 text-sm">@{profile.username}</p>
          {profile.bio && (
            <p className="text-gray-300 text-sm mt-1">{profile.bio}</p>
          )}

          <div className="flex gap-4 mt-2 text-sm">
            <span className="text-gray-400">
              <span className="text-white font-medium">{followerCount}</span>{" "}
              followers
            </span>
            <span className="text-gray-400">
              <span className="text-white font-medium">{followingCount}</span>{" "}
              following
            </span>
          </div>
        </div>

        {!isOwnProfile && (
          <button
            onClick={isFollowing ? onUnfollow : onFollow}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              isFollowing
                ? "bg-gray-800 text-gray-300 hover:bg-red-500/10 hover:text-red-400"
                : "bg-brand-600 text-white hover:bg-brand-700"
            }`}
          >
            {isFollowing ? "Unfollow" : "Follow"}
          </button>
        )}
      </div>

      {activeGoal && (
        <div className="mt-4 p-4 rounded-xl bg-gray-800/50 border border-gray-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">
                Training For
              </p>
              <p className="text-white font-semibold mt-0.5">
                {activeGoal.event_name}
              </p>
              <p className="text-gray-400 text-sm">
                {activeGoal.event_type.replace("-", " ")}
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-brand-400">
                {daysUntilEvent(activeGoal.event_date)}
              </p>
              <p className="text-xs text-gray-500">days left</p>
            </div>
          </div>
        </div>
      )}

      {todayScore && (
        <div className="mt-4 flex justify-center">
          <ScoreRing
            total={todayScore.total_score}
            hydration={todayScore.hydration_score}
            diet={todayScore.diet_score}
            exercise={todayScore.exercise_score}
            size={120}
            showLabels={false}
          />
        </div>
      )}
    </div>
  );
}
