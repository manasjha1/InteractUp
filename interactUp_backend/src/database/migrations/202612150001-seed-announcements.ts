import { randomUUID } from "node:crypto";
import type { QueryInterface } from "sequelize";

const seedAnnouncements = [
  {
    slug: "public-speaking-confidence-challenge",
    title: "Public Speaking Confidence Challenge",
    content:
      "Join the InteractUp community challenge to practice structured speaking, receive feedback, and build confidence through short daily sessions.",
    soft_skill_focus: "Public speaking, clarity, confidence",
    status: "live",
    publication_status: "published",
    action_label: "Join the challenge",
    action_url: "https://interactup.in/booth",
  },
  {
    slug: "community-circle-match",
    title: "Find Your Community Circle",
    content:
      "Discover people who share your goals, interests, and collaboration style with the InteractUp Circle Match experience.",
    soft_skill_focus: "Networking, collaboration, listening",
    status: "active",
    publication_status: "published",
    action_label: "Find a circle",
    action_url: "https://interactup.in/circle-match",
  },
  {
    slug: "daily-streak-arena",
    title: "Daily Streak Arena",
    content:
      "Keep a consistent speaking practice routine and grow your streak by completing focused activities every day.",
    soft_skill_focus: "Consistency, habit building, resilience",
    status: "ongoing",
    publication_status: "published",
    action_label: "Start practicing",
    action_url: "https://interactup.in/streak-arena",
  },
];

export const seedAnnouncementsMigration = {
  name: "202612150001-seed-announcements",
  async up({ context }: { context: QueryInterface }): Promise<void> {
    const [existing] = await context.sequelize.query(
      "SELECT slug FROM announcements WHERE slug IN (:slugs)",
      {
        replacements: {
          slugs: seedAnnouncements.map((announcement) => announcement.slug),
        },
      },
    );
    const existingSlugs = new Set(
      (existing as Array<{ slug: string }>).map((announcement) => announcement.slug),
    );
    const now = new Date();
    const rows = seedAnnouncements
      .filter((announcement) => !existingSlugs.has(announcement.slug))
      .map((announcement) => ({
        id: randomUUID(),
        title: announcement.title,
        slug: announcement.slug,
        content: announcement.content,
        thumbnail: null,
        published_at: now,
        soft_skill_focus: announcement.soft_skill_focus,
        action_label: announcement.action_label,
        action_url: announcement.action_url,
        status: announcement.status,
        publication_status: announcement.publication_status,
        created_at: now,
        updated_at: now,
      }));
    if (rows.length) await context.bulkInsert("announcements", rows);
  },
  async down({ context }: { context: QueryInterface }): Promise<void> {
    await context.bulkDelete("announcements", {
      slug: seedAnnouncements.map((announcement) => announcement.slug),
    });
  },
};
