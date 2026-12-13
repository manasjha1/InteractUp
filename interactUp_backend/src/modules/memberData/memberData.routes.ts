import { Router, type RequestHandler } from "express";
import { z } from "zod";
import { authenticateFirebaseUser } from "../../middleware/authenticate.js";
import { ApiError } from "../../utils/ApiError.js";
import {
  getCircleMatch,
  getMemberProfile,
  getPracticeSummary,
  getStreakSummary,
  recordUserActivity,
  saveCircleMatch,
  savePracticeSession,
  updateMemberProfile,
} from "./memberData.service.js";

const circleMatchAnswers = z.object({
  profile: z.enum([
    "College / University Student",
    "MBA Student, CA, or Finance Professional",
    "Early Stage Founder or Entrepreneur",
    "General Corporate Working Professional",
    "Creative Writer, Actor, or Artist",
  ]),
  priority: z.enum([
    "Impromptu Speaking, Stage Fear & Fluency",
    "Personal Branding & LinkedIn Networks",
    "Mental Wellness, Support & True Friends",
    "Structured Problem-Solving, Casework & Analytical Skills",
    "Creative Writer, Actor, or Artist",
  ]),
  commitment: z.enum([
    "Highly consistent: Active weekly meetings",
    "Flexible: Bi-weekly workshops & panels",
    "Casual: Weekend debates & open DMs",
  ]),
}).strict();

const practiceSessionInput = z.object({
  promptId: z.string().trim().min(1).max(80),
  prompt: z.string().trim().min(1).max(500),
  durationSeconds: z.number().int().min(0).max(120),
  transcript: z.string().max(10_000),
  fluency: z.number().int().min(0).max(100),
  relevance: z.number().int().min(0).max(100),
  wordsPerMinute: z.number().int().min(0).max(1000),
  fillerCount: z.number().int().min(0).max(100),
}).strict();

const activityInput = z.object({
  type: z.enum(["visit", "link_click", "practice_session", "circle_match", "event_participation"]),
  description: z.string().trim().min(1).max(200),
  targetUrl: z.string().url().max(2048).refine((value) => value.startsWith("https://") || value.startsWith("http://"), "Activity links must use HTTP or HTTPS").optional(),
  timeZone: z.string().trim().min(1).max(100).refine((value) => {
    try { Intl.DateTimeFormat("en", { timeZone: value }); return true; } catch { return false; }
  }, "Provide a valid time zone"),
}).strict();

const profileUpdate = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  photoURL: z.string().url().max(2048).refine((value) => value.startsWith("https://"), "Photo URL must use HTTPS").nullable().optional(),
}).strict().refine((value) => Object.keys(value).length > 0, "Provide at least one profile field to update");

function parseBody<T>(schema: z.ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new ApiError(400, "VALIDATION_ERROR", result.error.issues[0]?.message ?? "Invalid request body");
  }
  return result.data;
}

function identityFromRequest(req: Parameters<RequestHandler>[0]) {
  if (!req.firebaseIdentity) throw new ApiError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue");
  return req.firebaseIdentity;
}

export const memberDataRoutes = Router();
memberDataRoutes.use(authenticateFirebaseUser);

memberDataRoutes.post("/activities", async (req, res) => {
  const input = parseBody(activityInput, req.body);
  const result = await recordUserActivity(identityFromRequest(req), input);
  res.status(result.recorded ? 201 : 200).json({ success: true, data: result });
});

memberDataRoutes.get("/activities/streak", async (req, res) => {
  const timeZone = typeof req.query.timeZone === "string" ? req.query.timeZone : "UTC";
  try { Intl.DateTimeFormat("en", { timeZone }); } catch {
    throw new ApiError(400, "VALIDATION_ERROR", "Provide a valid time zone");
  }
  res.json({ success: true, data: await getStreakSummary(identityFromRequest(req), timeZone) });
});

memberDataRoutes.get("/me", async (req, res) => {
  res.json({ success: true, data: await getMemberProfile(identityFromRequest(req)) });
});

memberDataRoutes.put("/me", async (req, res) => {
  const body = parseBody(profileUpdate, req.body);
  const input = {
    ...(body.name !== undefined ? { name: body.name } : {}),
    ...(body.photoURL !== undefined ? { photoURL: body.photoURL } : {}),
  };
  res.json({ success: true, data: await updateMemberProfile(identityFromRequest(req), input) });
});

memberDataRoutes.get("/circle-match", async (req, res) => {
  res.json({ success: true, data: await getCircleMatch(identityFromRequest(req)) });
});

memberDataRoutes.put("/circle-match", async (req, res) => {
  const answers = parseBody(circleMatchAnswers, req.body);
  res.json({ success: true, data: await saveCircleMatch(identityFromRequest(req), answers) });
});

memberDataRoutes.get("/practice-sessions/summary", async (req, res) => {
  res.json({ success: true, data: await getPracticeSummary(identityFromRequest(req)) });
});

memberDataRoutes.post("/practice-sessions", async (req, res) => {
  const input = parseBody(practiceSessionInput, req.body);
  const created = await savePracticeSession(identityFromRequest(req), input);
  res.status(201).json({ success: true, data: created });
});
