import {
  pgTable,
  pgEnum,
  uuid,
  text,
  varchar,
  integer,
  decimal,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ─── Enums ───────────────────────────────────────────────

export const userRoleEnum = pgEnum("user_role", ["admin", "member"]);

export const memberStatusEnum = pgEnum("member_status", [
  "active",
  "expired",
  "pending",
  "suspended",
]);

export const subscriptionStatusEnum = pgEnum("subscription_status", [
  "active",
  "expired",
  "pending",
  "cancelled",
]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "paid",
  "pending",
  "overdue",
  "refunded",
]);

export const attendanceStatusEnum = pgEnum("attendance_status", [
  "checked_in",
  "checked_out",
  "auto_timeout",
]);

// ─── Tables ──────────────────────────────────────────────

export const tenants = pgTable("tenants", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  email: varchar("email", { length: 255 }),
  phone: varchar("phone", { length: 50 }),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const locations = pgTable("locations", {
  id: uuid("id").defaultRandom().primaryKey(),
  tenantId: uuid("tenant_id")
    .references(() => tenants.id, { onDelete: "cascade" })
    .notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  capacity: integer("capacity"),
  autoTimeoutMinutes: integer("auto_timeout_minutes").default(720).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const profiles = pgTable("profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().unique(), // Links to Supabase Auth user
  tenantId: uuid("tenant_id")
    .references(() => tenants.id, { onDelete: "cascade" })
    .notNull(),
  locationId: uuid("location_id").references(() => locations.id, {
    onDelete: "set null",
  }),
  role: userRoleEnum("role").default("member").notNull(),
  firstName: varchar("first_name", { length: 100 }).notNull(),
  lastName: varchar("last_name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  avatarUrl: text("avatar_url"),
  memberStatus: memberStatusEnum("member_status").default("pending").notNull(),
  qrCode: varchar("qr_code", { length: 255 }).unique(), // Unique QR identity
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const membershipPlans = pgTable("membership_plans", {
  id: uuid("id").defaultRandom().primaryKey(),
  tenantId: uuid("tenant_id")
    .references(() => tenants.id, { onDelete: "cascade" })
    .notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  durationDays: integer("duration_days").notNull(), // e.g., 30, 365, 1 (walk-in)
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").defaultRandom().primaryKey(),
  tenantId: uuid("tenant_id")
    .references(() => tenants.id, { onDelete: "cascade" })
    .notNull(),
  profileId: uuid("profile_id")
    .references(() => profiles.id, { onDelete: "cascade" })
    .notNull(),
  planId: uuid("plan_id")
    .references(() => membershipPlans.id, { onDelete: "restrict" })
    .notNull(),
  status: subscriptionStatusEnum("status").default("pending").notNull(),
  startDate: timestamp("start_date", { withTimezone: true }).notNull(),
  endDate: timestamp("end_date", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const attendanceLogs = pgTable("attendance_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  tenantId: uuid("tenant_id")
    .references(() => tenants.id, { onDelete: "cascade" })
    .notNull(),
  profileId: uuid("profile_id")
    .references(() => profiles.id, { onDelete: "cascade" })
    .notNull(),
  locationId: uuid("location_id")
    .references(() => locations.id, { onDelete: "cascade" })
    .notNull(),
  status: attendanceStatusEnum("status").default("checked_in").notNull(),
  checkInAt: timestamp("check_in_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  checkOutAt: timestamp("check_out_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const payments = pgTable("payments", {
  id: uuid("id").defaultRandom().primaryKey(),
  tenantId: uuid("tenant_id")
    .references(() => tenants.id, { onDelete: "cascade" })
    .notNull(),
  profileId: uuid("profile_id")
    .references(() => profiles.id, { onDelete: "cascade" })
    .notNull(),
  subscriptionId: uuid("subscription_id")
    .references(() => subscriptions.id, { onDelete: "set null" }),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  status: paymentStatusEnum("status").default("pending").notNull(),
  method: varchar("method", { length: 50 }), // cash, gcash, card, etc.
  notes: text("notes"),
  paidAt: timestamp("paid_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

// ─── Relations ───────────────────────────────────────────

export const tenantsRelations = relations(tenants, ({ many }) => ({
  locations: many(locations),
  profiles: many(profiles),
  membershipPlans: many(membershipPlans),
  subscriptions: many(subscriptions),
  attendanceLogs: many(attendanceLogs),
  payments: many(payments),
}));

export const locationsRelations = relations(locations, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [locations.tenantId],
    references: [tenants.id],
  }),
  profiles: many(profiles),
  attendanceLogs: many(attendanceLogs),
}));

export const profilesRelations = relations(profiles, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [profiles.tenantId],
    references: [tenants.id],
  }),
  location: one(locations, {
    fields: [profiles.locationId],
    references: [locations.id],
  }),
  subscriptions: many(subscriptions),
  attendanceLogs: many(attendanceLogs),
  payments: many(payments),
}));

export const membershipPlansRelations = relations(
  membershipPlans,
  ({ one, many }) => ({
    tenant: one(tenants, {
      fields: [membershipPlans.tenantId],
      references: [tenants.id],
    }),
    subscriptions: many(subscriptions),
  })
);

export const subscriptionsRelations = relations(
  subscriptions,
  ({ one, many }) => ({
    tenant: one(tenants, {
      fields: [subscriptions.tenantId],
      references: [tenants.id],
    }),
    profile: one(profiles, {
      fields: [subscriptions.profileId],
      references: [profiles.id],
    }),
    plan: one(membershipPlans, {
      fields: [subscriptions.planId],
      references: [membershipPlans.id],
    }),
    payments: many(payments),
  })
);

export const attendanceLogsRelations = relations(
  attendanceLogs,
  ({ one }) => ({
    tenant: one(tenants, {
      fields: [attendanceLogs.tenantId],
      references: [tenants.id],
    }),
    profile: one(profiles, {
      fields: [attendanceLogs.profileId],
      references: [profiles.id],
    }),
    location: one(locations, {
      fields: [attendanceLogs.locationId],
      references: [locations.id],
    }),
  })
);

export const paymentsRelations = relations(payments, ({ one }) => ({
  tenant: one(tenants, {
    fields: [payments.tenantId],
    references: [tenants.id],
  }),
  profile: one(profiles, {
    fields: [payments.profileId],
    references: [profiles.id],
  }),
  subscription: one(subscriptions, {
    fields: [payments.subscriptionId],
    references: [subscriptions.id],
  }),
}));
