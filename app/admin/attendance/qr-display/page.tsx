import { getCurrentUser } from "@/lib/auth/utils";
import { getLocation } from "@/lib/actions/location";
import { redirect } from "next/navigation";
import { AttendanceQrDisplay } from "@/components/admin/attendance-qr-display";

export default async function QrDisplayPage() {
  const currentUser = await getCurrentUser();

  if (!currentUser?.profile || currentUser.profile.role !== "admin") {
    redirect("/login");
  }

  const { locationId, tenantId } = currentUser.profile;

  if (!locationId) {
    redirect("/admin/attendance");
  }

  const location = await getLocation(locationId, tenantId);

  if (!location) {
    redirect("/admin/attendance");
  }

  return (
    <AttendanceQrDisplay
      locationId={locationId}
      locationName={location.name}
    />
  );
}
