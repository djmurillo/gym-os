import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq, count } from "drizzle-orm";
import { createClient } from "@/lib/supabase/server";
import { randomBytes } from "crypto";

export async function getProfileByUserId(userId: string) {
  const [profile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.userId, userId))
    .limit(1);

  return profile ?? null;
}

export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const profile = await getProfileByUserId(user.id);

  return { user, profile };
}

export async function isFirstUserForTenant(tenantId: string) {
  const [result] = await db
    .select({ count: count() })
    .from(profiles)
    .where(eq(profiles.tenantId, tenantId));

  return result.count === 0;
}

export function generateQrCode(): string {
  const random = randomBytes(6).toString("hex");
  const timestamp = Date.now().toString(36);
  return `GF-${random}-${timestamp}`;
}
