import { getCurrentUser } from "@/lib/auth/utils";
import { getLocation } from "@/lib/actions/location";
import { LocationDetails } from "@/components/admin/location-details";

export default async function LocationPage() {
  const currentUser = await getCurrentUser();

  if (!currentUser?.profile?.locationId) {
    return (
      <div>
        <h1
          className="text-2xl font-semibold tracking-tight"
          data-testid="location-heading"
        >
          Location
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          No location is assigned to your account. Please contact the system
          administrator.
        </p>
      </div>
    );
  }

  const location = await getLocation(
    currentUser.profile.locationId,
    currentUser.profile.tenantId
  );

  if (!location) {
    return (
      <div>
        <h1
          className="text-2xl font-semibold tracking-tight"
          data-testid="location-heading"
        >
          Location
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Location data could not be loaded. Please try again later.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1
        className="text-2xl font-semibold tracking-tight"
        data-testid="location-heading"
      >
        Location
      </h1>
      <p className="mt-1 mb-4 text-sm text-muted-foreground">
        View and manage your gym location
      </p>
      <div className="max-w-2xl">
        <LocationDetails location={location} />
      </div>
    </div>
  );
}
