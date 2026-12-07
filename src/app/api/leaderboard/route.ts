import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, hasAdminSecretConfigured } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  totalXp: number;
  weeklyXp: number;
  currentStreak: number;
  levelBadge: string;
  isCurrentUser: boolean;
}

function getRankTitle(xp: number): string {
  if (xp >= 1500) return "Học giả Kim Cương";
  if (xp >= 700) return "Học viên Vàng";
  if (xp >= 300) return "Học viên Bạc";
  if (xp >= 100) return "Học viên Đồng";
  return "Người mới khởi đầu";
}

function maskDisplayName(name: string, isCurrentUser = false): string {
  const trimmed = name.trim();
  if (!trimmed) return "Học viên";
  if (isCurrentUser) return trimmed;
  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    const word = parts[0];
    return word.length <= 2 ? `${word[0]}*` : `${word.slice(0, 2)}***`;
  }
  const first = parts[0];
  const restInitials = parts
    .slice(1)
    .map((p) => `${p[0]?.toUpperCase() ?? ""}.`)
    .join(" ");
  return `${first} ${restInitials}`;
}

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { success: false, error: "Vui lòng đăng nhập để xem bảng xếp hạng học viên." },
        { status: 401 }
      );
    }
    const { searchParams } = new URL(request.url);
    const period = searchParams.get("period") === "weekly" ? "weekly" : "all";

    if (shouldUseInMemoryRepository() || !isSupabaseConfigured()) {
      const entries: LeaderboardEntry[] = [];
      if (authUser) {
        const [totalXp, streak] = await Promise.all([
          repository.getUserTotalXp(authUser.id),
          repository.getUserStreak(authUser.id),
        ]);
        entries.push({
          rank: 1,
          userId: authUser.id,
          displayName: maskDisplayName(authUser.fullName, true),
          totalXp,
          weeklyXp: totalXp,
          currentStreak: streak.currentStreak,
          levelBadge: getRankTitle(totalXp),
          isCurrentUser: true,
        });
      }
      return NextResponse.json({
        success: true,
        period,
        entries,
        currentUserRank: entries.length > 0 ? 1 : null,
        showOnLeaderboard: true,
        scope: "personal_fallback",
      });
    }

    const weekAgoIso = new Date(Date.now() - 7 * 86_400_000).toISOString();

    // If admin secret is configured on server, compute real multi-learner ranking respecting opt-out privacy
    if (hasAdminSecretConfigured()) {
      const admin = createAdminClient();
      const [profilesRes, xpRes, streaksRes, settingsRes] = await Promise.all([
        admin.from("profiles").select("id, full_name").limit(200),
        admin.from("xp_transactions").select("user_id, amount, created_at").limit(5000),
        admin.from("user_streaks").select("user_id, current_streak").limit(200),
        admin.from("user_settings").select("user_id, show_on_leaderboard").limit(200),
      ]);

      const hiddenUserIds = new Set<string>();
      for (const s of settingsRes.data || []) {
        if (s.show_on_leaderboard === false) {
          hiddenUserIds.add(String(s.user_id));
        }
      }

      const totals = new Map<string, { totalXp: number; weeklyXp: number }>();
      for (const tx of xpRes.data || []) {
        const uid = String(tx.user_id);
        const curr = totals.get(uid) || { totalXp: 0, weeklyXp: 0 };
        const amt = Number(tx.amount) || 0;
        curr.totalXp += amt;
        if (String(tx.created_at) >= weekAgoIso) {
          curr.weeklyXp += amt;
        }
        totals.set(uid, curr);
      }

      const streakMap = new Map<string, number>();
      for (const st of streaksRes.data || []) {
        streakMap.set(String(st.user_id), Number(st.current_streak) || 0);
      }

      const rawEntries: Omit<LeaderboardEntry, "rank">[] = [];
      for (const p of profilesRes.data || []) {
        const uid = String(p.id);
        const isMe = authUser?.id === uid;
        if (hiddenUserIds.has(uid) && !isMe) continue;
        const score = totals.get(uid) || { totalXp: 0, weeklyXp: 0 };
        if (score.totalXp === 0 && !isMe) continue;
        rawEntries.push({
          userId: isMe ? uid : `learner_${rawEntries.length + 1}`,
          displayName: maskDisplayName(String(p.full_name || "Học viên"), isMe),
          totalXp: score.totalXp,
          weeklyXp: score.weeklyXp,
          currentStreak: streakMap.get(uid) || 0,
          levelBadge: getRankTitle(score.totalXp),
          isCurrentUser: isMe,
        });
      }

      rawEntries.sort((a, b) =>
        period === "weekly" ? b.weeklyXp - a.weeklyXp : b.totalXp - a.totalXp
      );

      const entries: LeaderboardEntry[] = rawEntries.slice(0, 50).map((item, idx) => ({
        ...item,
        rank: idx + 1,
      }));
      const myEntry = entries.find((e) => e.isCurrentUser);
      const myOptIn = authUser ? !hiddenUserIds.has(authUser.id) : true;

      return NextResponse.json({
        success: true,
        period,
        entries,
        currentUserRank: myEntry?.rank ?? null,
        showOnLeaderboard: myOptIn,
        scope: "community",
      });
    }

    // RLS-only mode (no service role key on deployment): return authenticated learner's real verified rank entry (zero fake accounts!)
    const entries: LeaderboardEntry[] = [];
    let showOnLeaderboard = true;
    if (authUser) {
      const supabase = createClient();
      const [xpRes, streakRes, settingRes] = await Promise.all([
        supabase
          .from("xp_transactions")
          .select("amount, created_at")
          .eq("user_id", authUser.id),
        supabase
          .from("user_streaks")
          .select("current_streak")
          .eq("user_id", authUser.id)
          .maybeSingle(),
        supabase
          .from("user_settings")
          .select("show_on_leaderboard")
          .eq("user_id", authUser.id)
          .maybeSingle(),
      ]);

      let totalXp = 0;
      let weeklyXp = 0;
      for (const tx of xpRes.data || []) {
        const amt = Number(tx.amount) || 0;
        totalXp += amt;
        if (String(tx.created_at) >= weekAgoIso) weeklyXp += amt;
      }

      if (settingRes.data && typeof settingRes.data.show_on_leaderboard === "boolean") {
        showOnLeaderboard = settingRes.data.show_on_leaderboard;
      }

      entries.push({
        rank: 1,
        userId: authUser.id,
        displayName: maskDisplayName(authUser.fullName),
        totalXp,
        weeklyXp,
        currentStreak: Number(streakRes.data?.current_streak) || 0,
        levelBadge: getRankTitle(totalXp),
        isCurrentUser: true,
      });
    }

    return NextResponse.json({
      success: true,
      period,
      entries,
      currentUserRank: entries.length > 0 ? 1 : null,
      showOnLeaderboard,
      scope: "rls_verified",
    });
  } catch {
    return NextResponse.json({
      success: true,
      period: "all",
      entries: [],
      currentUserRank: null,
      showOnLeaderboard: true,
      scope: "rls_verified",
    });
  }
}
