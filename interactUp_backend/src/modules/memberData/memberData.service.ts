import { Op, fn, col } from "sequelize";
import { MemberProfile, User, CircleMatch, PracticeSession, UserActivity } from "../../models/index.js";
import { ApiError } from "../../utils/ApiError.js";
import type { DecodedIdToken } from "firebase-admin/auth";

export async function getOrCreateMember(identity: DecodedIdToken) {
  const email = identity.email?.trim().toLowerCase();
  if (!email) throw new ApiError(403, "EMAIL_REQUIRED", "A verified email is required");

  let user = await User.findOne({ where: { firebaseUid: identity.uid } });
  if (!user) user = await User.findOne({ where: { email } });
  if (!user) {
    user = await User.create({
      name: identity.name?.trim().slice(0, 120) || email.split("@")[0] || "Member",
      email,
      firebaseUid: identity.uid,
    });
  } else {
    if (!user.isActive) throw new ApiError(403, "ACCOUNT_INACTIVE", "This account is inactive");
    await user.update({ firebaseUid: identity.uid, email });
  }
  return user;
}

export async function getMemberProfile(identity: DecodedIdToken) {
  const user = await getOrCreateMember(identity);
  const profile = await MemberProfile.findOne({ where: { userId: user.id } });
  return serializeProfile(user, profile);
}

export async function updateMemberProfile(
  identity: DecodedIdToken,
  input: { name?: string; photoURL?: string | null },
) {
  const user = await getOrCreateMember(identity);
  if (input.name !== undefined) await user.update({ name: input.name.trim() });
  const values: { profileImage?: string | null } = {};
  if (input.photoURL !== undefined) values.profileImage = input.photoURL;
  if (Object.keys(values).length > 0) {
    await MemberProfile.findOrCreate({
      where: { userId: user.id },
      defaults: { userId: user.id, ...values },
    }).then(([profile, created]) => created ? profile : profile.update(values));
  }
  const profile = await MemberProfile.findOne({ where: { userId: user.id } });
  return serializeProfile(user, profile);
}

function serializeProfile(user: InstanceType<typeof User>, profile: InstanceType<typeof MemberProfile> | null) {
  return {
    uid: user.firebaseUid,
    name: user.name,
    email: user.email,
    photoURL: profile?.profileImage ?? null,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function getCircleMatch(identity: DecodedIdToken) {
  const user = await getOrCreateMember(identity);
  const circleMatch = await CircleMatch.findOne({ where: { userId: user.id } });
  return circleMatch?.answers ?? null;
}

export async function saveCircleMatch(
  identity: DecodedIdToken,
  answers: { profile: string; priority: string; commitment: string },
) {
  const user = await getOrCreateMember(identity);
  const [circleMatch, created] = await CircleMatch.findOrCreate({
    where: { userId: user.id },
    defaults: { userId: user.id, answers },
  });
  if (!created) await circleMatch.update({ answers });
  return circleMatch.answers;
}

export type PracticeInput = {
  promptId: string;
  prompt: string;
  durationSeconds: number;
  transcript: string;
  fluency: number;
  relevance: number;
  wordsPerMinute: number;
  fillerCount: number;
};

export async function savePracticeSession(identity: DecodedIdToken, input: PracticeInput) {
  const user = await getOrCreateMember(identity);
  const session = await PracticeSession.create({ userId: user.id, ...input });
  return { id: session.id, createdAt: session.createdAt };
}

export async function getPracticeSummary(identity: DecodedIdToken) {
  const user = await getOrCreateMember(identity);
  const weekStart = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
  const [totalSessions, sessionsThisWeek, activeDays] = await Promise.all([
    PracticeSession.count({ where: { userId: user.id } }),
    PracticeSession.count({ where: { userId: user.id, createdAt: { [Op.gte]: weekStart } } }),
    PracticeSession.findAll({
      attributes: [[fn("DISTINCT", fn("DATE", col("created_at"))), "practiceDate"]],
      where: { userId: user.id, createdAt: { [Op.gte]: ninetyDaysAgo } },
      raw: true,
    }),
  ]);
  return { totalSessions, sessionsThisWeek, activeDays: activeDays.length };
}

export type ActivityType = "visit" | "link_click" | "practice_session" | "circle_match" | "event_participation";

function localDateFor(timeZone: string, at = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(at);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export async function recordUserActivity(
  identity: DecodedIdToken,
  input: { type: ActivityType; description: string; targetUrl?: string | undefined; timeZone: string },
) {
  const user = await getOrCreateMember(identity);
  const activityDate = localDateFor(input.timeZone);

  // A page visit is the daily check-in; repeated refreshes on the same day
  // should not clutter the feed.
  if (input.type === "visit") {
    const existingVisit = await UserActivity.findOne({
      where: { userId: user.id, type: "visit", activityDate },
    });
    if (existingVisit) return { id: existingVisit.id, createdAt: existingVisit.createdAt, recorded: false };
  }

  const activity = await UserActivity.create({
    userId: user.id,
    type: input.type,
    description: input.description,
    targetUrl: input.targetUrl ?? null,
    activityDate,
  });
  return { id: activity.id, createdAt: activity.createdAt, recorded: true };
}

export async function getStreakSummary(identity: DecodedIdToken, timeZone: string) {
  const user = await getOrCreateMember(identity);
  const today = localDateFor(timeZone);
  const yesterdayDate = new Date(`${today}T12:00:00Z`);
  yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1);
  const yesterday = yesterdayDate.toISOString().slice(0, 10);
  const activeDateRows = await UserActivity.findAll({
    attributes: [[fn("DISTINCT", col("activity_date")), "activityDate"]],
    where: { userId: user.id },
    order: [[col("activity_date"), "DESC"]],
    raw: true,
  });
  const activeDates = activeDateRows
    .map((row) => String(Reflect.get(row, "activityDate")).slice(0, 10))
    .filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date));
  const dateSet = new Set(activeDates);

  let currentStreak = 0;
  const streakAnchor = dateSet.has(today) ? today : dateSet.has(yesterday) ? yesterday : null;
  if (streakAnchor) {
    const cursor = new Date(`${streakAnchor}T12:00:00Z`);
    while (dateSet.has(cursor.toISOString().slice(0, 10))) {
      currentStreak += 1;
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    }
  }

  const todayActivities = await UserActivity.findAll({
    where: { userId: user.id, activityDate: today },
    order: [["createdAt", "DESC"]],
    limit: 50,
  });
  const week = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(`${today}T12:00:00Z`);
    day.setUTCDate(day.getUTCDate() - (6 - index));
    const date = day.toISOString().slice(0, 10);
    return { date, active: dateSet.has(date), today: date === today };
  });
  return {
    today,
    timeZone,
    currentStreak,
    activeDays: activeDates.length,
    week,
    todayActivities: todayActivities.map((activity) => ({
      id: activity.id,
      type: activity.type,
      description: activity.description,
      targetUrl: activity.targetUrl,
      createdAt: activity.createdAt,
    })),
  };
}
