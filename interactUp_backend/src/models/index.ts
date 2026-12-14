import { DataTypes } from "sequelize";
import type { Model as SequelizeModel, Optional } from "sequelize";

import { sequelize } from "../config/database.js";
import { USER_ROLES, type UserRole } from "../types/role.js";

type BaseFields = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
};

type Create<T extends BaseFields, K extends keyof T = never> = Optional<
  T,
  "id" | "createdAt" | "updatedAt" | K
>;

type DefinedModel<
  T extends BaseFields,
  K extends keyof T = never,
> = SequelizeModel<T, Create<T, K>> & T;

export interface UserFields extends BaseFields {
  name: string;
  email: string;
  firebaseUid: string | null;
  role: UserRole;
  isActive: boolean;
}
export interface MemberProfileFields extends BaseFields {
  userId: string;
  profileImage: string | null;
  phoneNumber: string | null;
  institution: string | null;
  course: string | null;
  academicYear: string | null;
  bio: string | null;
  linkedinUrl: string | null;
}
export interface CircleMatchFields extends BaseFields {
  userId: string;
  answers: { profile: string; priority: string; commitment: string };
}
export interface PracticeSessionFields extends BaseFields {
  userId: string;
  promptId: string;
  prompt: string;
  durationSeconds: number;
  transcript: string;
  fluency: number;
  relevance: number;
  wordsPerMinute: number;
  fillerCount: number;
}
export interface UserActivityFields extends BaseFields {
  userId: string;
  type: "visit" | "link_click" | "practice_session" | "circle_match" | "event_participation";
  description: string;
  targetUrl: string | null;
  activityDate: string;
}
export interface InitiativeFields extends BaseFields {
  title: string;
  slug: string;
  description: string;
  category: string;
  thumbnail: string | null;
  status: "draft" | "published";
}
export interface EventFields extends BaseFields {
  title: string;
  slug: string;
  description: string;
  eventType: "online" | "offline";
  location: string | null;
  startDate: Date;
  endDate: Date;
  registrationDeadline: Date | null;
  thumbnail: string | null;
  capacity: number | null;
  status: "draft" | "published" | "completed" | "cancelled";
}
export interface EventRegistrationFields extends BaseFields {
  userId: string;
  eventId: string;
  registrationStatus: "registered" | "cancelled" | "attended";
  registeredAt: Date;
}
export interface ExperienceFields extends BaseFields {
  title: string;
  description: string;
  category: string;
  image: string | null;
  eventDate: Date | null;
  status: "draft" | "published" | "completed";
}
export interface CertificateFields extends BaseFields {
  userId: string;
  title: string;
  certificateNumber: string;
  certificateType: string;
  issueDate: Date;
  fileUrl: string | null;
  verificationStatus: "valid" | "revoked";
}
export interface AnnouncementFields extends BaseFields {
  title: string;
  slug: string;
  content: string;
  softSkillFocus: string;
  thumbnail: string | null;
  actionLabel: string | null;
  actionUrl: string | null;
  publishedAt: Date | null;
  status: "active" | "live" | "ongoing" | "closed";
  publicationStatus: "draft" | "published";
}
export interface ApplicationFields extends BaseFields {
  applicantUserId: string | null;
  applicantName: string;
  email: string;
  phoneNumber: string | null;
  institution: string | null;
  applicationType:
    | "Membership"
    | "Core Committee"
    | "Volunteer"
    | "Partnership";
  answers: Record<string, unknown>;
  status: "pending" | "under_review" | "approved" | "rejected";
  reviewedBy: string | null;
  reviewedAt: Date | null;
}
export interface TeamMemberFields extends BaseFields {
  name: string;
  designation: string;
  department: string | null;
  profileImage: string | null;
  bio: string | null;
  linkedinUrl: string | null;
  displayOrder: number;
  status: "active" | "inactive";
}
export interface PartnerInquiryFields extends BaseFields {
  name: string;
  email: string;
  organization: string;
  subject: string;
  message: string;
  status: "new" | "in_review" | "responded" | "closed";
}
export interface AuditLogFields {
  id: string;
  userId: string | null;
  action: string;
  entity: string;
  entityId: string | null;
  metadata: Record<string, unknown> | null;
  ipAddress: string | null;
  createdAt: Date;
}
function tableOptions(tableName: string) {
  return {
    tableName,
    underscored: true,
    timestamps: true,
    freezeTableName: true,
  };
}

function baseAttributes() {
  return {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  };
}

export const User = sequelize.define<
  DefinedModel<UserFields, "firebaseUid" | "isActive" | "role">,
  Create<UserFields, "firebaseUid" | "isActive" | "role">
>(
  "User",
  {
    ...baseAttributes(),
    name: { type: DataTypes.STRING(120), allowNull: false },
    email: {
      type: DataTypes.STRING(254),
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    firebaseUid: {
      type: DataTypes.STRING(128),
      allowNull: true,
      unique: true,
      field: "firebase_uid",
    },
    role: {
      type: DataTypes.ENUM(...USER_ROLES),
      allowNull: false,
      defaultValue: "member",
    },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  tableOptions("users"),
);

export const CircleMatch = sequelize.define<
  DefinedModel<CircleMatchFields, never>,
  Create<CircleMatchFields, never>
>(
  "CircleMatch",
  {
    ...baseAttributes(),
    userId: { type: DataTypes.UUID, allowNull: false, unique: true },
    answers: { type: DataTypes.JSON, allowNull: false },
  },
  tableOptions("circle_matches"),
);

export const PracticeSession = sequelize.define<
  DefinedModel<PracticeSessionFields>,
  Create<PracticeSessionFields>
>(
  "PracticeSession",
  {
    ...baseAttributes(),
    userId: { type: DataTypes.UUID, allowNull: false },
    promptId: { type: DataTypes.STRING(80), allowNull: false },
    prompt: { type: DataTypes.STRING(500), allowNull: false },
    durationSeconds: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    transcript: { type: DataTypes.TEXT, allowNull: false },
    fluency: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    relevance: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    wordsPerMinute: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    fillerCount: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  },
  {
    ...tableOptions("practice_sessions"),
    indexes: [{ fields: ["user_id", "created_at"] }],
  },
);

export const UserActivity = sequelize.define<
  DefinedModel<UserActivityFields, "targetUrl">,
  Create<UserActivityFields, "targetUrl">
>(
  "UserActivity",
  {
    ...baseAttributes(),
    userId: { type: DataTypes.UUID, allowNull: false },
    type: {
      type: DataTypes.ENUM("visit", "link_click", "practice_session", "circle_match", "event_participation"),
      allowNull: false,
    },
    description: { type: DataTypes.STRING(200), allowNull: false },
    targetUrl: { type: DataTypes.STRING(2048), allowNull: true },
    activityDate: { type: DataTypes.DATEONLY, allowNull: false },
  },
  {
    ...tableOptions("user_activities"),
    indexes: [
      { fields: ["user_id", "activity_date"] },
      { fields: ["user_id", "created_at"] },
    ],
  },
);

export const MemberProfile = sequelize.define<
  DefinedModel<
    MemberProfileFields,
    | "profileImage"
    | "phoneNumber"
    | "institution"
    | "course"
    | "academicYear"
    | "bio"
    | "linkedinUrl"
  >,
  Create<
    MemberProfileFields,
    | "profileImage"
    | "phoneNumber"
    | "institution"
    | "course"
    | "academicYear"
    | "bio"
    | "linkedinUrl"
  >
>(
  "MemberProfile",
  {
    ...baseAttributes(),
    userId: { type: DataTypes.UUID, allowNull: false, unique: true },
    profileImage: {
      type: DataTypes.STRING(2048),
      allowNull: true,
      defaultValue: null,
    },
    phoneNumber: {
      type: DataTypes.STRING(32),
      allowNull: true,
      defaultValue: null,
    },
    institution: {
      type: DataTypes.STRING(180),
      allowNull: true,
      defaultValue: null,
    },
    course: {
      type: DataTypes.STRING(180),
      allowNull: true,
      defaultValue: null,
    },
    academicYear: {
      type: DataTypes.STRING(40),
      allowNull: true,
      defaultValue: null,
    },
    bio: { type: DataTypes.TEXT, allowNull: true, defaultValue: null },
    linkedinUrl: {
      type: DataTypes.STRING(2048),
      allowNull: true,
      defaultValue: null,
    },
  },
  tableOptions("member_profiles"),
);

export const Initiative = sequelize.define<
  DefinedModel<InitiativeFields, "thumbnail" | "status">,
  Create<InitiativeFields, "thumbnail" | "status">
>(
  "Initiative",
  {
    ...baseAttributes(),
    title: { type: DataTypes.STRING(180), allowNull: false },
    slug: { type: DataTypes.STRING(200), allowNull: false, unique: true },
    description: { type: DataTypes.TEXT, allowNull: false },
    category: { type: DataTypes.STRING(100), allowNull: false },
    thumbnail: {
      type: DataTypes.STRING(2048),
      allowNull: true,
      defaultValue: null,
    },
    status: {
      type: DataTypes.ENUM("draft", "published"),
      allowNull: false,
      defaultValue: "draft",
    },
  },
  tableOptions("initiatives"),
);

export const Event = sequelize.define<
  DefinedModel<
    EventFields,
    "location" | "registrationDeadline" | "thumbnail" | "capacity" | "status"
  >,
  Create<
    EventFields,
    "location" | "registrationDeadline" | "thumbnail" | "capacity" | "status"
  >
>(
  "Event",
  {
    ...baseAttributes(),
    title: { type: DataTypes.STRING(180), allowNull: false },
    slug: { type: DataTypes.STRING(200), allowNull: false, unique: true },
    description: { type: DataTypes.TEXT, allowNull: false },
    eventType: { type: DataTypes.ENUM("online", "offline"), allowNull: false },
    location: {
      type: DataTypes.STRING(255),
      allowNull: true,
      defaultValue: null,
    },
    startDate: { type: DataTypes.DATE, allowNull: false },
    endDate: { type: DataTypes.DATE, allowNull: false },
    registrationDeadline: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: null,
    },
    thumbnail: {
      type: DataTypes.STRING(2048),
      allowNull: true,
      defaultValue: null,
    },
    capacity: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      defaultValue: null,
    },
    status: {
      type: DataTypes.ENUM("draft", "published", "completed", "cancelled"),
      allowNull: false,
      defaultValue: "draft",
    },
  },
  {
    ...tableOptions("events"),
    indexes: [
      { fields: ["status", "start_date"] },
      { fields: ["registration_deadline"] },
    ],
  },
);

export const EventRegistration = sequelize.define<
  DefinedModel<EventRegistrationFields, "registrationStatus" | "registeredAt">,
  Create<EventRegistrationFields, "registrationStatus" | "registeredAt">
>(
  "EventRegistration",
  {
    ...baseAttributes(),
    userId: { type: DataTypes.UUID, allowNull: false },
    eventId: { type: DataTypes.UUID, allowNull: false },
    registrationStatus: {
      type: DataTypes.ENUM("registered", "cancelled", "attended"),
      allowNull: false,
      defaultValue: "registered",
    },
    registeredAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    ...tableOptions("event_registrations"),
    indexes: [
      {
        unique: true,
        fields: ["user_id", "event_id"],
        name: "event_registrations_user_event_uq",
      },
      { fields: ["event_id", "registration_status"] },
    ],
  },
);

export const Experience = sequelize.define<
  DefinedModel<ExperienceFields, "image" | "eventDate" | "status">,
  Create<ExperienceFields, "image" | "eventDate" | "status">
>(
  "Experience",
  {
    ...baseAttributes(),
    title: { type: DataTypes.STRING(180), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    category: { type: DataTypes.STRING(100), allowNull: false },
    image: {
      type: DataTypes.STRING(2048),
      allowNull: true,
      defaultValue: null,
    },
    eventDate: { type: DataTypes.DATE, allowNull: true, defaultValue: null },
    status: {
      type: DataTypes.ENUM("draft", "published", "completed"),
      allowNull: false,
      defaultValue: "draft",
    },
  },
  {
    ...tableOptions("experiences"),
    indexes: [{ fields: ["status", "event_date"] }],
  },
);

export const Certificate = sequelize.define<
  DefinedModel<CertificateFields, "fileUrl" | "verificationStatus">,
  Create<CertificateFields, "fileUrl" | "verificationStatus">
>(
  "Certificate",
  {
    ...baseAttributes(),
    userId: { type: DataTypes.UUID, allowNull: false },
    title: { type: DataTypes.STRING(180), allowNull: false },
    certificateNumber: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    certificateType: { type: DataTypes.STRING(100), allowNull: false },
    issueDate: { type: DataTypes.DATEONLY, allowNull: false },
    fileUrl: {
      type: DataTypes.STRING(2048),
      allowNull: true,
      defaultValue: null,
    },
    verificationStatus: {
      type: DataTypes.ENUM("valid", "revoked"),
      allowNull: false,
      defaultValue: "valid",
    },
  },
  {
    ...tableOptions("certificates"),
    indexes: [{ fields: ["user_id", "issue_date"] }],
  },
);

export const Announcement = sequelize.define<
  DefinedModel<
    AnnouncementFields,
    | "thumbnail"
    | "actionLabel"
    | "actionUrl"
    | "publishedAt"
    | "status"
    | "publicationStatus"
  >,
  Create<
    AnnouncementFields,
    | "thumbnail"
    | "actionLabel"
    | "actionUrl"
    | "publishedAt"
    | "status"
    | "publicationStatus"
  >
>(
  "Announcement",
  {
    ...baseAttributes(),
    title: { type: DataTypes.STRING(180), allowNull: false },
    slug: { type: DataTypes.STRING(200), allowNull: false, unique: true },
    content: { type: DataTypes.TEXT("long"), allowNull: false },
    softSkillFocus: {
      type: DataTypes.STRING(500),
      allowNull: false,
      defaultValue: "",
    },
    thumbnail: {
      type: DataTypes.STRING(2048),
      allowNull: true,
      defaultValue: null,
    },
    actionLabel: {
      type: DataTypes.STRING(80),
      allowNull: true,
      defaultValue: null,
    },
    actionUrl: {
      type: DataTypes.STRING(2048),
      allowNull: true,
      defaultValue: null,
    },
    publishedAt: { type: DataTypes.DATE, allowNull: true, defaultValue: null },
    status: {
      type: DataTypes.ENUM("active", "live", "ongoing", "closed"),
      allowNull: false,
      defaultValue: "active",
    },
    publicationStatus: {
      type: DataTypes.ENUM("draft", "published"),
      allowNull: false,
      defaultValue: "draft",
      field: "publication_status",
    },
  },
  {
    ...tableOptions("announcements"),
    indexes: [{ fields: ["publication_status", "published_at"] }],
  },
);

export const Application = sequelize.define<
  DefinedModel<
    ApplicationFields,
    | "applicantUserId"
    | "phoneNumber"
    | "institution"
    | "answers"
    | "status"
    | "reviewedBy"
    | "reviewedAt"
  >,
  Create<
    ApplicationFields,
    | "applicantUserId"
    | "phoneNumber"
    | "institution"
    | "answers"
    | "status"
    | "reviewedBy"
    | "reviewedAt"
  >
>(
  "Application",
  {
    ...baseAttributes(),
    applicantUserId: {
      type: DataTypes.UUID,
      allowNull: true,
      defaultValue: null,
    },
    applicantName: { type: DataTypes.STRING(120), allowNull: false },
    email: {
      type: DataTypes.STRING(254),
      allowNull: false,
      validate: { isEmail: true },
    },
    phoneNumber: {
      type: DataTypes.STRING(32),
      allowNull: true,
      defaultValue: null,
    },
    institution: {
      type: DataTypes.STRING(180),
      allowNull: true,
      defaultValue: null,
    },
    applicationType: {
      type: DataTypes.ENUM(
        "Membership",
        "Core Committee",
        "Volunteer",
        "Partnership",
      ),
      allowNull: false,
    },
    answers: { type: DataTypes.JSON, allowNull: false, defaultValue: {} },
    status: {
      type: DataTypes.ENUM("pending", "under_review", "approved", "rejected"),
      allowNull: false,
      defaultValue: "pending",
    },
    reviewedBy: { type: DataTypes.UUID, allowNull: true, defaultValue: null },
    reviewedAt: { type: DataTypes.DATE, allowNull: true, defaultValue: null },
  },
  {
    ...tableOptions("applications"),
    indexes: [
      { fields: ["status", "application_type", "created_at"] },
      { fields: ["email", "application_type", "status"] },
    ],
  },
);

export const TeamMember = sequelize.define<
  DefinedModel<
    TeamMemberFields,
    | "department"
    | "profileImage"
    | "bio"
    | "linkedinUrl"
    | "displayOrder"
    | "status"
  >,
  Create<
    TeamMemberFields,
    | "department"
    | "profileImage"
    | "bio"
    | "linkedinUrl"
    | "displayOrder"
    | "status"
  >
>(
  "TeamMember",
  {
    ...baseAttributes(),
    name: { type: DataTypes.STRING(120), allowNull: false },
    designation: { type: DataTypes.STRING(120), allowNull: false },
    department: {
      type: DataTypes.STRING(120),
      allowNull: true,
      defaultValue: null,
    },
    profileImage: {
      type: DataTypes.STRING(2048),
      allowNull: true,
      defaultValue: null,
    },
    bio: { type: DataTypes.TEXT, allowNull: true, defaultValue: null },
    linkedinUrl: {
      type: DataTypes.STRING(2048),
      allowNull: true,
      defaultValue: null,
    },
    displayOrder: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 0,
    },
    status: {
      type: DataTypes.ENUM("active", "inactive"),
      allowNull: false,
      defaultValue: "active",
    },
  },
  {
    ...tableOptions("team_members"),
    indexes: [{ fields: ["status", "display_order"] }],
  },
);

export const PartnerInquiry = sequelize.define<
  DefinedModel<PartnerInquiryFields, "status">,
  Create<PartnerInquiryFields, "status">
>(
  "PartnerInquiry",
  {
    ...baseAttributes(),
    name: { type: DataTypes.STRING(120), allowNull: false },
    email: {
      type: DataTypes.STRING(254),
      allowNull: false,
      validate: { isEmail: true },
    },
    organization: { type: DataTypes.STRING(180), allowNull: false },
    subject: { type: DataTypes.STRING(180), allowNull: false },
    message: { type: DataTypes.TEXT, allowNull: false },
    status: {
      type: DataTypes.ENUM("new", "in_review", "responded", "closed"),
      allowNull: false,
      defaultValue: "new",
    },
  },
  {
    ...tableOptions("partner_inquiries"),
    indexes: [{ fields: ["status", "created_at"] }],
  },
);

export const AuditLog = sequelize.define<
  SequelizeModel<
    AuditLogFields,
    Optional<
      AuditLogFields,
      "id" | "createdAt" | "userId" | "entityId" | "metadata" | "ipAddress"
    >
  >,
  Optional<
    AuditLogFields,
    "id" | "createdAt" | "userId" | "entityId" | "metadata" | "ipAddress"
  >
>(
  "AuditLog",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
      defaultValue: null,
    },
    action: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    entity: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    entityId: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: null,
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: null,
    },
    ipAddress: {
      type: DataTypes.STRING(45),
      allowNull: true,
      defaultValue: null,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    ...tableOptions("audit_logs"),
    timestamps: false,
    indexes: [
      { fields: ["user_id", "created_at"] },
      { fields: ["entity", "entity_id"] },
      { fields: ["created_at"] },
    ],
  },
);
let associationsInitialized = false;

export function initializeAssociations(): void {
  if (associationsInitialized) return;

  User.hasOne(MemberProfile, {
    as: "profile",
    foreignKey: "userId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });
  MemberProfile.belongsTo(User, { as: "user", foreignKey: "userId" });

  User.hasMany(EventRegistration, {
    as: "eventRegistrations",
    foreignKey: "userId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });
  EventRegistration.belongsTo(User, { as: "user", foreignKey: "userId" });
  Event.hasMany(EventRegistration, {
    as: "registrations",
    foreignKey: "eventId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });
  EventRegistration.belongsTo(Event, { as: "event", foreignKey: "eventId" });

  User.hasMany(Certificate, {
    as: "certificates",
    foreignKey: "userId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });
  Certificate.belongsTo(User, { as: "user", foreignKey: "userId" });
  User.hasMany(AuditLog, {
    as: "auditLogs",
    foreignKey: "userId",
    onDelete: "SET NULL",
    onUpdate: "CASCADE",
  });
  AuditLog.belongsTo(User, { as: "actor", foreignKey: "userId" });
  User.hasMany(Application, {
    as: "applications",
    foreignKey: "applicantUserId",
    onDelete: "SET NULL",
    onUpdate: "CASCADE",
  });
  Application.belongsTo(User, {
    as: "applicant",
    foreignKey: "applicantUserId",
  });
  User.hasMany(Application, {
    as: "applicationsReviewed",
    foreignKey: "reviewedBy",
    onDelete: "SET NULL",
    onUpdate: "CASCADE",
  });
  Application.belongsTo(User, { as: "reviewer", foreignKey: "reviewedBy" });

  User.hasOne(CircleMatch, {
    as: "circleMatch",
    foreignKey: "userId",
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  });
  CircleMatch.belongsTo(User, { as: "user", foreignKey: "userId" });
  User.hasMany(PracticeSession, {
    as: "practiceSessions",
    foreignKey: "userId",
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  });
  PracticeSession.belongsTo(User, { as: "user", foreignKey: "userId" });
  User.hasMany(UserActivity, { as: "activities", foreignKey: "userId", onDelete: "CASCADE", onUpdate: "CASCADE" });
  UserActivity.belongsTo(User, { as: "user", foreignKey: "userId" });
  associationsInitialized = true;
}

initializeAssociations();

export const models = {
  User,
  MemberProfile,
  Initiative,
  Event,
  EventRegistration,
  Experience,
  Certificate,
  Announcement,
  Application,
  TeamMember,
  PartnerInquiry,
  AuditLog,
  CircleMatch,
  PracticeSession,
  UserActivity,

} as const;


