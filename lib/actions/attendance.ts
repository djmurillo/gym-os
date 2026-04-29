"use server";

import { db } from "@/lib/db";
import { attendanceLogs, profiles, locations } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/utils";
import { verifyQrToken } from "@/lib/attendance/qr-token";
import { adminCheckInSchema } from "@/lib/validators/attendance";
import { eq, and, desc, count, gte, lte, or, ilike } from "drizzle-orm";
import { revalidatePath } from "next/cache";

// ─── Types ───────────────────────────────────────────────

export type AttendanceActionState = {
  errors?: Record<string, string[]>;
  message?: string;
  success?: boolean;
  data?: {
    action: "checked_in" | "checked_out";
    memberName?: string;
  };
};

// ─── Query Helpers ───────────────────────────────────────

export async function getActiveMembers(tenantId: string, locationId: string) {
  const rows = await db
    .select({
      logId: attendanceLogs.id,
      checkInAt: attendanceLogs.checkInAt,
      profileId: profiles.id,
      firstName: profiles.firstName,
      lastName: profiles.lastName,
      email: profiles.email,
      avatarUrl: profiles.avatarUrl,
    })
    .from(attendanceLogs)
    .innerJoin(profiles, eq(attendanceLogs.profileId, profiles.id))
    .where(
      and(
        eq(attendanceLogs.tenantId, tenantId),
        eq(attendanceLogs.locationId, locationId),
        eq(attendanceLogs.status, "checked_in")
      )
    )
    .orderBy(desc(attendanceLogs.checkInAt));

  return rows;
}

export async function getAttendanceLogs(
  tenantId: string,
  locationId: string,
  filters: {
    search?: string;
    status?: string;
    dateFrom?: string;
    dateTo?: string;
    page?: number;
    pageSize?: number;
  }
) {
  const { search, status, dateFrom, dateTo, page = 1, pageSize = 20 } = filters;
  const offset = (page - 1) * pageSize;

  const conditions = [
    eq(attendanceLogs.tenantId, tenantId),
    eq(attendanceLogs.locationId, locationId),
  ];

  if (status && status !== "all") {
    conditions.push(
      eq(
        attendanceLogs.status,
        status as "checked_in" | "checked_out" | "auto_timeout"
      )
    );
  }

  if (dateFrom) {
    conditions.push(gte(attendanceLogs.checkInAt, new Date(dateFrom)));
  }

  if (dateTo) {
    // Include the entire end date by setting time to end of day
    const endDate = new Date(dateTo);
    endDate.setHours(23, 59, 59, 999);
    conditions.push(lte(attendanceLogs.checkInAt, endDate));
  }

  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    conditions.push(
      or(
        ilike(profiles.firstName, term),
        ilike(profiles.lastName, term),
        ilike(profiles.email, term)
      )!
    );
  }

  const whereClause = and(...conditions);

  const [rows, [totalResult]] = await Promise.all([
    db
      .select({
        logId: attendanceLogs.id,
        status: attendanceLogs.status,
        checkInAt: attendanceLogs.checkInAt,
        checkOutAt: attendanceLogs.checkOutAt,
        profileId: profiles.id,
        firstName: profiles.firstName,
        lastName: profiles.lastName,
        email: profiles.email,
      })
      .from(attendanceLogs)
      .innerJoin(profiles, eq(attendanceLogs.profileId, profiles.id))
      .where(whereClause)
      .orderBy(desc(attendanceLogs.checkInAt))
      .limit(pageSize)
      .offset(offset),
    db
      .select({ count: count() })
      .from(attendanceLogs)
      .innerJoin(profiles, eq(attendanceLogs.profileId, profiles.id))
      .where(whereClause),
  ]);

  return {
    logs: rows,
    total: totalResult.count,
    page,
    pageSize,
    totalPages: Math.ceil(totalResult.count / pageSize),
  };
}

export async function getAttendanceStats(
  tenantId: string,
  locationId: string
) {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [currentlyInsideResult, todayCheckInsResult, todayCheckOutsResult, locationResult] =
    await Promise.all([
      db
        .select({ count: count() })
        .from(attendanceLogs)
        .where(
          and(
            eq(attendanceLogs.tenantId, tenantId),
            eq(attendanceLogs.locationId, locationId),
            eq(attendanceLogs.status, "checked_in")
          )
        ),
      db
        .select({ count: count() })
        .from(attendanceLogs)
        .where(
          and(
            eq(attendanceLogs.tenantId, tenantId),
            eq(attendanceLogs.locationId, locationId),
            gte(attendanceLogs.checkInAt, todayStart)
          )
        ),
      db
        .select({ count: count() })
        .from(attendanceLogs)
        .where(
          and(
            eq(attendanceLogs.tenantId, tenantId),
            eq(attendanceLogs.locationId, locationId),
            gte(attendanceLogs.checkOutAt, todayStart)
          )
        ),
      db
        .select({ capacity: locations.capacity })
        .from(locations)
        .where(
          and(eq(locations.id, locationId), eq(locations.tenantId, tenantId))
        )
        .limit(1),
    ]);

  return {
    currentlyInside: currentlyInsideResult[0].count,
    todayCheckIns: todayCheckInsResult[0].count,
    todayCheckOuts: todayCheckOutsResult[0].count,
    locationCapacity: locationResult[0]?.capacity ?? null,
  };
}

export async function getActiveAttendanceForProfile(
  profileId: string,
  tenantId: string
) {
  const [log] = await db
    .select()
    .from(attendanceLogs)
    .where(
      and(
        eq(attendanceLogs.profileId, profileId),
        eq(attendanceLogs.tenantId, tenantId),
        eq(attendanceLogs.status, "checked_in")
      )
    )
    .orderBy(desc(attendanceLogs.checkInAt))
    .limit(1);

  return log ?? null;
}

// ─── Form Actions ────────────────────────────────────────

async function toggleCheckInOut(
  profileRow: typeof profiles.$inferSelect,
  locationId: string
): Promise<AttendanceActionState> {
  const memberName = `${profileRow.firstName} ${profileRow.lastName}`;

  // Check if member is active
  if (profileRow.memberStatus !== "active") {
    return {
      message: `Cannot check in: membership is ${profileRow.memberStatus}. Please contact the front desk.`,
    };
  }

  // Check for existing active log
  const activeLog = await getActiveAttendanceForProfile(
    profileRow.id,
    profileRow.tenantId
  );

  if (activeLog) {
    // Check out
    await db
      .update(attendanceLogs)
      .set({
        status: "checked_out",
        checkOutAt: new Date(),
      })
      .where(eq(attendanceLogs.id, activeLog.id));

    revalidatePath("/admin/attendance");
    revalidatePath("/member");

    return {
      success: true,
      message: `${memberName} checked out successfully.`,
      data: { action: "checked_out", memberName },
    };
  }

  // Check capacity before check-in
  const location = await db
    .select({ capacity: locations.capacity })
    .from(locations)
    .where(eq(locations.id, locationId))
    .limit(1);

  if (location[0]?.capacity) {
    const [insideCount] = await db
      .select({ count: count() })
      .from(attendanceLogs)
      .where(
        and(
          eq(attendanceLogs.locationId, locationId),
          eq(attendanceLogs.tenantId, profileRow.tenantId),
          eq(attendanceLogs.status, "checked_in")
        )
      );

    if (insideCount.count >= location[0].capacity) {
      return {
        message:
          "The gym is currently at full capacity. Please try again later.",
      };
    }
  }

  // Check in
  await db.insert(attendanceLogs).values({
    tenantId: profileRow.tenantId,
    profileId: profileRow.id,
    locationId,
    status: "checked_in",
    checkInAt: new Date(),
  });

  revalidatePath("/admin/attendance");
  revalidatePath("/member");

  return {
    success: true,
    message: `${memberName} checked in successfully.`,
    data: { action: "checked_in", memberName },
  };
}

export async function checkInByToken(
  token: string
): Promise<AttendanceActionState> {
  const currentUser = await getCurrentUser();

  if (!currentUser?.profile) {
    return { message: "You must be logged in to check in." };
  }

  const verification = verifyQrToken(token);
  if (!verification.valid) {
    return { message: verification.error ?? "Invalid QR code." };
  }

  const locationId = verification.locationId!;

  // Verify location belongs to member's tenant
  const [location] = await db
    .select()
    .from(locations)
    .where(
      and(
        eq(locations.id, locationId),
        eq(locations.tenantId, currentUser.profile.tenantId)
      )
    )
    .limit(1);

  if (!location) {
    return { message: "Invalid location. This QR code is not for your gym." };
  }

  return toggleCheckInOut(currentUser.profile, locationId);
}

export async function checkOutByProfile(): Promise<AttendanceActionState> {
  const currentUser = await getCurrentUser();

  if (!currentUser?.profile) {
    return { message: "You must be logged in." };
  }

  const activeLog = await getActiveAttendanceForProfile(
    currentUser.profile.id,
    currentUser.profile.tenantId
  );

  if (!activeLog) {
    return { message: "You are not currently checked in." };
  }

  await db
    .update(attendanceLogs)
    .set({
      status: "checked_out",
      checkOutAt: new Date(),
    })
    .where(eq(attendanceLogs.id, activeLog.id));

  revalidatePath("/admin/attendance");
  revalidatePath("/member");

  return {
    success: true,
    message: "You have been checked out successfully.",
    data: { action: "checked_out" },
  };
}

export async function adminCheckInByQrCode(
  _prevState: AttendanceActionState,
  formData: FormData
): Promise<AttendanceActionState> {
  const currentUser = await getCurrentUser();

  if (!currentUser?.profile) {
    return { message: "You must be logged in." };
  }

  if (currentUser.profile.role !== "admin") {
    return { message: "Only administrators can perform manual check-ins." };
  }

  const raw = { qrCode: (formData.get("qrCode") as string)?.trim() };
  const result = adminCheckInSchema.safeParse(raw);

  if (!result.success) {
    return {
      errors: result.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  // Look up member by QR code in the same tenant
  const [member] = await db
    .select()
    .from(profiles)
    .where(
      and(
        eq(profiles.qrCode, result.data.qrCode),
        eq(profiles.tenantId, currentUser.profile.tenantId)
      )
    )
    .limit(1);

  if (!member) {
    return { message: "No member found with this QR code." };
  }

  if (!currentUser.profile.locationId) {
    return { message: "No location configured. Please set up your location first." };
  }

  return toggleCheckInOut(member, currentUser.profile.locationId);
}
