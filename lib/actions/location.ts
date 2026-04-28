"use server";

import { db } from "@/lib/db";
import { locations } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/utils";
import { updateLocationSchema } from "@/lib/validators/location";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export type LocationActionState = {
  errors?: Record<string, string[]>;
  message?: string;
  success?: boolean;
};

export async function getLocation(locationId: string, tenantId: string) {
  const [location] = await db
    .select()
    .from(locations)
    .where(and(eq(locations.id, locationId), eq(locations.tenantId, tenantId)))
    .limit(1);

  return location ?? null;
}

export async function updateLocation(
  _prevState: LocationActionState,
  formData: FormData
): Promise<LocationActionState> {
  const currentUser = await getCurrentUser();

  if (!currentUser?.profile) {
    return { message: "You must be logged in to perform this action." };
  }

  if (currentUser.profile.role !== "admin") {
    return { message: "Only administrators can update location settings." };
  }

  const raw = {
    locationId: formData.get("locationId") as string,
    name: formData.get("name") as string,
    address: formData.get("address") as string,
    city: formData.get("city") as string,
    capacity: formData.get("capacity") as string,
  };

  const result = updateLocationSchema.safeParse(raw);
  if (!result.success) {
    return {
      errors: result.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  // Verify the location belongs to the admin's tenant
  const existing = await getLocation(
    result.data.locationId,
    currentUser.profile.tenantId
  );

  if (!existing) {
    return { message: "Location not found or you do not have access." };
  }

  await db
    .update(locations)
    .set({
      name: result.data.name,
      address: result.data.address || null,
      city: result.data.city || null,
      capacity: result.data.capacity ?? null,
      updatedAt: new Date(),
    })
    .where(eq(locations.id, result.data.locationId));

  revalidatePath("/admin/location");

  return { success: true, message: "Location updated successfully." };
}
