import { Op, fn, col } from "sequelize";
import { MemberProfile, User, CircleMatch, PracticeSession } from "../../models/index.js";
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
