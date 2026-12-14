import { randomUUID } from "node:crypto";
import { Op } from "sequelize";
import type { DecodedIdToken } from "firebase-admin/auth";
import type { AnnouncementFields } from "../../models/index.js";
import { Announcement } from "../../models/index.js";
import { ApiError } from "../../utils/ApiError.js";
import { getOrCreateMember } from "../memberData/memberData.service.js";

export type AnnouncementStatus = AnnouncementFields["status"];

export type AnnouncementInput = {
  title: string;
  details: string;
  softSkillFocus: string;
  status: AnnouncementStatus;
  publicationStatus: "draft" | "published";
  actionLabel: string;
  actionUrl: string;
};

function serializeAnnouncement(
  announcement: InstanceType<typeof Announcement>,
  includePublicationStatus = false,
) {
  const result = {
    id: announcement.id,
    title: announcement.title,
    slug: announcement.slug,
    details: announcement.content,
    softSkillFocus: announcement.softSkillFocus,
    status: announcement.status,
    actionLabel: announcement.actionLabel,
    actionUrl: announcement.actionUrl,
    publishedAt: announcement.publishedAt,
    createdAt: announcement.createdAt,
    updatedAt: announcement.updatedAt,
  };
  return includePublicationStatus
    ? { ...result, publicationStatus: announcement.publicationStatus }
    : result;
}

function slugForTitle(title: string) {
  const base = title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 180) || "announcement";
  return `${base}-${randomUUID().slice(0, 8)}`;
}

async function getAdministrator(identity: DecodedIdToken) {
  const user = await getOrCreateMember(identity);
  if (user.role !== "admin" && user.role !== "super_admin") {
    throw new ApiError(403, "ADMIN_REQUIRED", "Administrator access is required");
  }
  return user;
}

export async function listPublishedAnnouncements() {
  const announcements = await Announcement.findAll({
    where: { publicationStatus: "published" },
    order: [["publishedAt", "DESC"], ["createdAt", "DESC"]],
    limit: 50,
  });
  return announcements.map((announcement) => serializeAnnouncement(announcement));
}

export async function getPublishedAnnouncement(slug: string) {
  const announcement = await Announcement.findOne({
    where: { slug, publicationStatus: "published" },
  });
  if (!announcement) {
    throw new ApiError(404, "ANNOUNCEMENT_NOT_FOUND", "This announcement is no longer available");
  }
  return serializeAnnouncement(announcement);
}

export async function listAdminAnnouncements(identity: DecodedIdToken) {
  await getAdministrator(identity);
  const announcements = await Announcement.findAll({
    order: [["updatedAt", "DESC"]],
  });
  return announcements.map((announcement) =>
    serializeAnnouncement(announcement, true),
  );
}

function nextPublishedAt(
  publicationStatus: "draft" | "published",
  existingPublishedAt?: Date | null,
) {
  if (publicationStatus === "draft") return null;
  return existingPublishedAt ?? new Date();
}

export async function createAnnouncement(
  identity: DecodedIdToken,
  input: AnnouncementInput,
) {
  await getAdministrator(identity);
  const announcement = await Announcement.create({
    title: input.title,
    slug: slugForTitle(input.title),
    content: input.details,
    softSkillFocus: input.softSkillFocus,
    status: input.status,
    publicationStatus: input.publicationStatus,
    actionLabel: input.actionLabel,
    actionUrl: input.actionUrl,
    publishedAt: nextPublishedAt(input.publicationStatus),
  });
  return serializeAnnouncement(announcement, true);
}

export async function updateAnnouncement(
  identity: DecodedIdToken,
  id: string,
  input: AnnouncementInput,
) {
  await getAdministrator(identity);
  const announcement = await Announcement.findByPk(id);
  if (!announcement) {
    throw new ApiError(404, "ANNOUNCEMENT_NOT_FOUND", "Announcement not found");
  }
  await announcement.update({
    title: input.title,
    content: input.details,
    softSkillFocus: input.softSkillFocus,
    status: input.status,
    publicationStatus: input.publicationStatus,
    actionLabel: input.actionLabel,
    actionUrl: input.actionUrl,
    publishedAt: nextPublishedAt(
      input.publicationStatus,
      announcement.publishedAt,
    ),
  });
  return serializeAnnouncement(announcement, true);
}
