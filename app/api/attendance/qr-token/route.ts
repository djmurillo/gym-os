import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/utils";
import { generateQrToken } from "@/lib/attendance/qr-token";
import { db } from "@/lib/db";
import { locations } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const currentUser = await getCurrentUser();

  if (!currentUser?.profile || currentUser.profile.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const locationId =
    request.nextUrl.searchParams.get("locationId") ??
    currentUser.profile.locationId;

  if (!locationId) {
    return NextResponse.json(
      { error: "No location configured" },
      { status: 400 }
    );
  }

  // Verify location belongs to admin's tenant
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
    return NextResponse.json(
      { error: "Location not found" },
      { status: 404 }
    );
  }

  const { token, expiresAt } = generateQrToken(locationId);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const checkInUrl = `${siteUrl}/check-in?token=${encodeURIComponent(token)}`;

  return NextResponse.json({
    token,
    expiresAt,
    checkInUrl,
    locationName: location.name,
  });
}
