import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { attendanceLogs, locations } from "@/lib/db/schema";
import { eq, and, lte } from "drizzle-orm";

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Get all active locations with their auto-timeout settings
  const activeLocations = await db
    .select({
      id: locations.id,
      tenantId: locations.tenantId,
      autoTimeoutMinutes: locations.autoTimeoutMinutes,
    })
    .from(locations)
    .where(eq(locations.isActive, true));

  let totalTimedOut = 0;

  for (const location of activeLocations) {
    const cutoff = new Date(
      Date.now() - location.autoTimeoutMinutes * 60 * 1000
    );

    const result = await db
      .update(attendanceLogs)
      .set({
        status: "auto_timeout",
        checkOutAt: new Date(),
      })
      .where(
        and(
          eq(attendanceLogs.locationId, location.id),
          eq(attendanceLogs.tenantId, location.tenantId),
          eq(attendanceLogs.status, "checked_in"),
          lte(attendanceLogs.checkInAt, cutoff)
        )
      )
      .returning({ id: attendanceLogs.id });

    totalTimedOut += result.length;
  }

  return NextResponse.json({ timedOut: totalTimedOut });
}
