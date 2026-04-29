"use server";

import { createClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { redirect } from "next/navigation";
import {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "@/lib/validators/auth";
import {
  getProfileByUserId,
  isFirstUserForTenant,
  generateQrCode,
} from "./utils";

export type AuthActionState = {
  errors?: Record<string, string[]>;
  message?: string;
  success?: boolean;
};

export async function login(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const raw = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const result = loginSchema.safeParse(raw);
  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: result.data.email,
    password: result.data.password,
  });

  if (error) {
    return { message: "Invalid email or password" };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { message: "An unexpected error occurred" };
  }

  const next = formData.get("next") as string | null;
  if (next && next.startsWith("/")) {
    redirect(next);
  }

  const profile = await getProfileByUserId(user.id);
  const destination = profile?.role === "admin" ? "/admin" : "/member";

  redirect(destination);
}

export async function register(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const raw = {
    firstName: formData.get("firstName") as string,
    lastName: formData.get("lastName") as string,
    email: formData.get("email") as string,
    password: formData.get("password") as string,
    confirmPassword: formData.get("confirmPassword") as string,
  };

  const result = registerSchema.safeParse(raw);
  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const tenantId = process.env.DEFAULT_TENANT_ID;
  const locationId = process.env.DEFAULT_LOCATION_ID;

  if (!tenantId || !locationId) {
    return {
      message: "System is not configured. Please contact the administrator.",
    };
  }

  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: result.data.email,
    password: result.data.password,
    options: {
      data: {
        first_name: result.data.firstName,
        last_name: result.data.lastName,
      },
    },
  });

  if (authError) {
    if (authError.message.includes("already registered")) {
      return { message: "An account with this email already exists" };
    }
    return { message: authError.message };
  }

  if (!authData.user) {
    return { message: "An unexpected error occurred" };
  }

  const isFirst = await isFirstUserForTenant(tenantId);
  const role = isFirst ? "admin" : "member";

  await db.insert(profiles).values({
    userId: authData.user.id,
    tenantId,
    locationId,
    role,
    firstName: result.data.firstName,
    lastName: result.data.lastName,
    email: result.data.email,
    memberStatus: "active",
    qrCode: generateQrCode(),
  });

  const destination = role === "admin" ? "/admin" : "/member";
  redirect(destination);
}

export async function forgotPassword(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const raw = {
    email: formData.get("email") as string,
  };

  const result = forgotPasswordSchema.safeParse(raw);
  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(result.data.email, {
    redirectTo: `${siteUrl}/auth/callback?next=/auth/reset-password`,
  });

  // Always return success to prevent email enumeration
  return {
    success: true,
    message: "If an account exists with that email, you will receive a reset link.",
  };
}

export async function resetPassword(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const raw = {
    password: formData.get("password") as string,
    confirmPassword: formData.get("confirmPassword") as string,
  };

  const result = resetPasswordSchema.safeParse(raw);
  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: result.data.password,
  });

  if (error) {
    return { message: "Failed to update password. The link may have expired." };
  }

  return {
    success: true,
    message: "Password updated successfully. You can now sign in.",
  };
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
