"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/lib/supabase";
import { Profile, DailyScore } from "@/lib/types";
import Image from "next/image";
import Link from "next/link";
import { Search, UserPlus, Users } from "lucide-react";
import ScoreRing from "@/components/ScoreRing";
import { format } from "date-fns";

interface FriendWithScore extends Profile {
  todayScore?: DailyScore | null;
}

export default function FriendsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const supabase = createClient();

  const [following, setFollowing] = useState<FriendWithScore[]>([]);
  const [followers, setFollowers] = useState<Profile[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Profile[]>([]);
  const [searching, setSearching] = useState(false);
  const [tab, setTab] = useState<"following" | "followers">("following");
  const [dataLoading, setDataLoading] = useState(true);

  const fetchFriends = useCallback(async () => {
    if (!user) return;

    const today = format(new Date(), "yyyy-MM-dd");

    // Fetch who I follow
    const { data: followingData } = await supabase
      .from("follows")
      .select("following_id")
      .eq("follower_id", user.id);

    const followingIds = (followingData ?? []).map((f) => f.following_id);

    // Fetch who follows me
    const { data: followersData } = await supabase
      .from("follows")
      .select("follower_id")
      .eq("following_id", user.id);

    const followerIds = (followersData ?? []).map((f) => f.follower_id);

    // Fetch profiles for both lists
    const [followingProfiles, followerProfiles] = await Promise.all([
      followingIds.length > 0
        ? supabase.from("profiles").select("*").in("id", followingIds)
        : { data: [] },
      followerIds.length > 0
        ? supabase.from("profiles").select("*").in("id", followerIds)
        : { data: [] },
    ]);

    // Fetch today's scores for people I follow
    let friendScores: DailyScore[] = [];
    if (followingIds.length > 0) {
      const { data: scoresData } = await supabase
        .from("daily_scores")
        .select("user_id, score_date, hydration_score, diet_score, exercise_score, total_score")
        .in("user_id", followingIds)
        .eq("score_date", today);
      friendScores = scoresData ?? [];
    }

    const scoreMap = new Map(friendScores.map((s) => [s.user_id, s]));

    const enriched: FriendWithScore[] = (followingProfiles.data ?? []).map(
      (p) => ({
        ...p,
        todayScore: (scoreMap.get(p.id) as DailyScore) ?? null,
      })
    );

    // Sort: friends with scores first, then by score
    enriched.sort((a, b) => {
      const sa = a.todayScore?.total_score ?? -1;
      const sb = b.todayScore?.total_score ?? -1;
      return sb - sa;
    });

    setFollowing(enriched);
    setFollowers(followerProfiles.data ?? []);
    setDataLoading(false);
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
      return;
    }
    if (user) fetchFriends();
  }, [user, loading, router, fetchFriends]);

  async function handleSearch() {
    if (!searchQuery.trim()) return;
    setSearching(true);

    const { data } = await supabase
      .from("profiles")
      .select("*")
      .or(
        `username.ilike.%${searchQuery}%,full_name.ilike.%${searchQuery}%`
      )
      .neq("id", user!.id)
      .limit(10);

    setSearchResults(data ?? []);
    setSearching(false);
  }

  async function followUser(targetId: string) {
    await supabase.from("follows").insert({
      follower_id: user!.id,
      following_id: targetId,
    });
    await fetchFriends();
    setSearchResults((prev) => prev.filter((p) => p.id !== targetId));
  }

  if (loading || dataLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 space-y-6">
      <h1 className="text-2xl font-bold text-white">Friends</h1>

      {/* Search */}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder="Search by username or name..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-gray-900 border border-gray-800 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <button
          onClick={handleSearch}
          disabled={searching}
          className="px-4 py-2.5 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 disabled:opacity-50"
        >
          {searching ? "..." : "Search"}
        </button>
      </div>

      {/* Search results */}
      {searchResults.length > 0 && (
        <div className="bg-gray-900 rounded-2xl border border-gray-800 divide-y divide-gray-800">
          <p className="px-4 py-3 text-sm text-gray-400">Search Results</p>
          {searchResults.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between px-4 py-3"
            >
              <Link
                href={`/profile/${p.username}`}
                className="flex items-center gap-3 min-w-0"
              >
                <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {p.avatar_url ? (
                    <Image
                      src={p.avatar_url}
                      alt={p.username}
                      width={40}
                      height={40}
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <span className="text-sm font-medium text-gray-400">
                      {p.username[0]?.toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-white text-sm font-medium truncate">
                    {p.full_name || p.username}
                  </p>
                  <p className="text-gray-500 text-xs">@{p.username}</p>
                </div>
              </Link>
              <button
                onClick={() => followUser(p.id)}
                className="px-3 py-1.5 rounded-lg bg-brand-600 text-white text-xs font-medium hover:bg-brand-700 flex items-center gap-1"
              >
                <UserPlus className="w-3 h-3" />
                Follow
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-900 rounded-lg p-1 border border-gray-800">
        <button
          onClick={() => setTab("following")}
          className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
            tab === "following"
              ? "bg-gray-800 text-white"
              : "text-gray-500 hover:text-white"
          }`}
        >
          Following ({following.length})
        </button>
        <button
          onClick={() => setTab("followers")}
          className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
            tab === "followers"
              ? "bg-gray-800 text-white"
              : "text-gray-500 hover:text-white"
          }`}
        >
          Followers ({followers.length})
        </button>
      </div>

      {/* Friend list */}
      {tab === "following" && (
        <div className="space-y-3">
          {following.length === 0 ? (
            <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800 text-center">
              <Users className="w-8 h-8 text-gray-700 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">
                You&apos;re not following anyone yet. Search to find friends!
              </p>
            </div>
          ) : (
            following.map((friend) => (
              <Link
                key={friend.id}
                href={`/profile/${friend.username}`}
                className="flex items-center justify-between bg-gray-900 rounded-xl p-4 border border-gray-800 hover:border-gray-700 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center overflow-hidden flex-shrink-0">
                    {friend.avatar_url ? (
                      <Image
                        src={friend.avatar_url}
                        alt={friend.username}
                        width={40}
                        height={40}
                        className="object-cover w-full h-full"
                      />
                    ) : (
                      <span className="text-sm font-medium text-gray-400">
                        {friend.username[0]?.toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-white text-sm font-medium truncate">
                      {friend.full_name || friend.username}
                    </p>
                    <p className="text-gray-500 text-xs">
                      @{friend.username}
                    </p>
                  </div>
                </div>

                {friend.todayScore ? (
                  <ScoreRing
                    total={friend.todayScore.total_score}
                    hydration={friend.todayScore.hydration_score}
                    diet={friend.todayScore.diet_score}
                    exercise={friend.todayScore.exercise_score}
                    size={48}
                    showLabels={false}
                  />
                ) : (
                  <span className="text-xs text-gray-600">No score today</span>
                )}
              </Link>
            ))
          )}
        </div>
      )}

      {tab === "followers" && (
        <div className="space-y-3">
          {followers.length === 0 ? (
            <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800 text-center">
              <Users className="w-8 h-8 text-gray-700 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">No followers yet.</p>
            </div>
          ) : (
            followers.map((follower) => (
              <Link
                key={follower.id}
                href={`/profile/${follower.username}`}
                className="flex items-center gap-3 bg-gray-900 rounded-xl p-4 border border-gray-800 hover:border-gray-700 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {follower.avatar_url ? (
                    <Image
                      src={follower.avatar_url}
                      alt={follower.username}
                      width={40}
                      height={40}
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <span className="text-sm font-medium text-gray-400">
                      {follower.username[0]?.toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-white text-sm font-medium truncate">
                    {follower.full_name || follower.username}
                  </p>
                  <p className="text-gray-500 text-xs">
                    @{follower.username}
                  </p>
                </div>
              </Link>
            ))
          )}
        </div>
      )}

      <div className="h-20 md:h-0" />
    </div>
  );
}
