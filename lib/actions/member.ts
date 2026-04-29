"use server";

import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { getCurrentUser, generateQrCode } from "@/lib/auth/utils";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  createMemberSchema,
  updateMemberSchema,
} from "@/lib/validators/member";
import { eq, and, or, ilike, count, asc } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export type MemberActionState = {
  errors?: Record<string, string[]>;
  message?: string;
  success?: boolean;
};

type GetMembersOptions = {
  search?: string;
  status?: string;
  page?: number;
  pageSize?: number;
};

export async function getMembers(tenantId: string, options: GetMembersOptions = {}) {
  const { search, status, page = 1, pageSize = 20 } = options;
  const offset = (page - 1) * pageSize;

  const conditions = [
    eq(profiles.tenantId, tenantId),
    eq(profiles.role, "member"),
  ];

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

  if (status && status !== "all") {
    const validStatuses = ["active", "expired", "pending", "suspended"] as const;
    if (validStatuses.includes(status as (typeof validStatuses)[number])) {
      conditions.push(
        eq(profiles.memberStatus, status as (typeof validStatuses)[number])
      );
    }
  }

  const where = and(...conditions);

  const [members, [total]] = await Promise.all([
    db
      .select()
      .from(profiles)
      .where(where)
      .orderBy(asc(profiles.createdAt))
      .limit(pageSize)
      .offset(offset),
    db.select({ count: count() }).from(profiles).where(where),
  ]);

  return { members, totalCount: total.count };
}

export async function getMember(memberId: string, tenantId: string) {
  const [member] = await db
    .select()
    .from(profiles)
    .where(
      and(
        eq(profiles.id, memberId),
        eq(profiles.tenantId, tenantId),
        eq(profiles.role, "member")
      )
    )
    .limit(1);

  return member ?? null;
}

export async function createMember(
  _prevState: MemberActionState,
  formData: FormData
): Promise<MemberActionState> {
  const currentUser = await getCurrentUser();

  if (!currentUser?.profile) {
    return { message: "You must be logged in to perform this action." };
  }

  if (currentUser.profile.role !== "admin") {
    return { message: "Only administrators can create members." };
  }

  const raw = {
    firstName: formData.get("firstName") as string,
    lastName: formData.get("lastName") as string,
    email: formData.get("email") as string,
    phone: formData.get("phone") as string,
    memberStatus: formData.get("memberStatus") as string,
  };

  const result = createMemberSchema.safeParse(raw);
  if (!result.success) {
    return {
      errors: result.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  // Create Supabase auth user via admin client
  const adminClient = createAdminClient();
  const { data: authData, error: authError } =
    await adminClient.auth.admin.createUser({
      email: result.data.email,
      email_confirm: true,
    });

  if (authError) {
    if (
      authError.message.includes("already been registered") ||
      authError.message.includes("already exists")
    ) {
      return { message: "A user with this email already exists." };
    }
    return { message: `Failed to create user: ${authError.message}` };
  }

  if (!authData.user) {
    return { message: "An unexpected error occurred creating the user." };
  }

  // Insert profile with same tenant/location as admin
  await db.insert(profiles).values({
    userId: authData.user.id,
    tenantId: currentUser.profile.tenantId,
    locationId: currentUser.profile.locationId,
    role: "member",
    firstName: result.data.firstName,
    lastName: result.data.lastName,
    email: result.data.email,
    phone: result.data.phone || null,
    memberStatus: result.data.memberStatus,
    qrCode: generateQrCode(),
  });

  revalidatePath("/admin/members");

  return { success: true, message: "Member created successfully." };
}

export async function updateMember(
  _prevState: MemberActionState,
  formData: FormData
): Promise<MemberActionState> {
  const currentUser = await getCurrentUser();

  if (!currentUser?.profile) {
    return { message: "You must be logged in to perform this action." };
  }

  if (currentUser.profile.role !== "admin") {
    return { message: "Only administrators can update members." };
  }

  const raw = {
    memberId: formData.get("memberId") as string,
    firstName: formData.get("firstName") as string,
    lastName: formData.get("lastName") as string,
    email: formData.get("email") as string,
    phone: formData.get("phone") as string,
    memberStatus: formData.get("memberStatus") as string,
  };

  const result = updateMemberSchema.safeParse(raw);
  if (!result.success) {
    return {
      errors: result.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  // Verify the member belongs to the admin's tenant
  const existing = await getMember(
    result.data.memberId,
    currentUser.profile.tenantId
  );

  if (!existing) {
    return { message: "Member not found or you do not have access." };
  }

  await db
    .update(profiles)
    .set({
      firstName: result.data.firstName,
      lastName: result.data.lastName,
      email: result.data.email,
      phone: result.data.phone || null,
      memberStatus: result.data.memberStatus,
      updatedAt: new Date(),
    })
    .where(eq(profiles.id, result.data.memberId));

  revalidatePath("/admin/members");
  revalidatePath(`/admin/members/${result.data.memberId}`);

  return { success: true, message: "Member updated successfully." };
}
