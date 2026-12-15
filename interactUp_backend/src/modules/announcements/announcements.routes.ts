import { Router, type RequestHandler } from "express";
import { z } from "zod";
import { authenticateFirebaseUser } from "../../middleware/authenticate.js";
import { ApiError } from "../../utils/ApiError.js";
import {
  createAnnouncement,
  getPublishedAnnouncement,
  listAdminAnnouncements,
  listPublishedAnnouncements,
  updateAnnouncement,
} from "./announcements.service.js";

const announcementInput = z.object({
  title: z.string().trim().min(1).max(180),
  details: z.string().trim().min(1).max(20_000),
  softSkillFocus: z.string().trim().min(1).max(500),
  status: z.enum(["active", "live", "ongoing", "closed"]),
  publicationStatus: z.enum(["draft", "published"]),
  actionLabel: z.string().trim().min(1).max(80),
  actionUrl: z.string().url().max(2048).refine(
    (value) => value.startsWith("https://") || value.startsWith("http://"),
    "Action links must use HTTP or HTTPS",
  ),
}).strict();

function parseBody<T>(schema: z.ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      result.error.issues[0]?.message ?? "Invalid request body",
    );
  }
  return result.data;
}

function identityFromRequest(req: Parameters<RequestHandler>[0]) {
  if (!req.firebaseIdentity) {
    throw new ApiError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue");
  }
  return req.firebaseIdentity;
}

export const announcementRoutes = Router();

announcementRoutes.get("/announcements", async (_req, res) => {
  res.json({ success: true, data: await listPublishedAnnouncements() });
});

announcementRoutes.get("/announcements/:slug", async (req, res) => {
  res.json({
    success: true,
    data: await getPublishedAnnouncement(req.params.slug),
  });
});

announcementRoutes.use(authenticateFirebaseUser);

announcementRoutes.get("/admin/announcements", async (req, res) => {
  res.json({
    success: true,
    data: await listAdminAnnouncements(identityFromRequest(req)),
  });
});

announcementRoutes.post("/admin/announcements", async (req, res) => {
  const input = parseBody(announcementInput, req.body);
  const announcement = await createAnnouncement(identityFromRequest(req), input);
  res.status(201).json({ success: true, data: announcement });
});

announcementRoutes.put("/admin/announcements/:id", async (req, res) => {
  const input = parseBody(announcementInput, req.body);
  const announcement = await updateAnnouncement(
    identityFromRequest(req),
    req.params.id,
    input,
  );
  res.json({ success: true, data: announcement });
});
