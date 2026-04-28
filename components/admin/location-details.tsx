"use client";

import { useActionState, useState, useCallback } from "react";
import { updateLocation, type LocationActionState } from "@/lib/actions/location";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardAction,
} from "@/components/ui/card";
import { MapPin, Pencil, Users, Calendar } from "lucide-react";
import { toast } from "sonner";

type LocationData = {
  id: string;
  name: string;
  address: string | null;
  city: string | null;
  capacity: number | null;
  isActive: boolean;
  createdAt: Date;
};

type LocationDetailsProps = {
  location: LocationData;
};

export function LocationDetails({ location }: LocationDetailsProps) {
  const [isEditing, setIsEditing] = useState(false);

  const handleUpdate = useCallback(
    async (prev: LocationActionState, formData: FormData) => {
      const result = await updateLocation(prev, formData);
      if (result.success) {
        setIsEditing(false);
        toast.success(result.message);
      } else if (result.message) {
        toast.error(result.message);
      }
      return result;
    },
    []
  );

  const [state, formAction, isPending] = useActionState<LocationActionState, FormData>(
    handleUpdate,
    {}
  );

  if (isEditing) {
    return (
      <Card data-testid="location-edit-card">
        <CardHeader>
          <CardTitle>Edit Location</CardTitle>
          <CardDescription>
            Update your gym location details
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} data-testid="location-edit-form">
            <input type="hidden" name="locationId" value={location.id} />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="name">Location Name</Label>
                <Input
                  id="name"
                  name="name"
                  defaultValue={location.name}
                  required
                  data-testid="location-name-input"
                />
                {state.errors?.name && (
                  <p className="text-sm text-destructive">{state.errors.name[0]}</p>
                )}
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  name="address"
                  defaultValue={location.address ?? ""}
                  data-testid="location-address-input"
                />
                {state.errors?.address && (
                  <p className="text-sm text-destructive">{state.errors.address[0]}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  name="city"
                  defaultValue={location.city ?? ""}
                  data-testid="location-city-input"
                />
                {state.errors?.city && (
                  <p className="text-sm text-destructive">{state.errors.city[0]}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="capacity">Max Capacity</Label>
                <Input
                  id="capacity"
                  name="capacity"
                  type="number"
                  min="1"
                  defaultValue={location.capacity ?? ""}
                  data-testid="location-capacity-input"
                />
                {state.errors?.capacity && (
                  <p className="text-sm text-destructive">{state.errors.capacity[0]}</p>
                )}
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <Button
                type="submit"
                disabled={isPending}
                data-testid="location-save-button"
              >
                {isPending ? "Saving..." : "Save Changes"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditing(false)}
                disabled={isPending}
                data-testid="location-cancel-button"
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="location-detail-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="size-5 text-primary" />
          {location.name}
        </CardTitle>
        <CardDescription>
          Gym location details and settings
        </CardDescription>
        <CardAction>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsEditing(true)}
            data-testid="location-edit-button"
          >
            <Pencil className="mr-1.5 size-4" />
            Edit
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-muted-foreground">Address</dt>
            <dd className="mt-0.5 text-sm" data-testid="location-address-value">
              {location.address || "Not set"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-muted-foreground">City</dt>
            <dd className="mt-0.5 text-sm" data-testid="location-city-value">
              {location.city || "Not set"}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
              <Users className="size-3.5" />
              Max Capacity
            </dt>
            <dd className="mt-0.5 text-sm" data-testid="location-capacity-value">
              {location.capacity != null ? `${location.capacity} members` : "Not set"}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
              <Calendar className="size-3.5" />
              Created
            </dt>
            <dd className="mt-0.5 text-sm" data-testid="location-created-value">
              {location.createdAt.toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-muted-foreground">Status</dt>
            <dd className="mt-1" data-testid="location-status-value">
              <Badge variant={location.isActive ? "default" : "secondary"}>
                {location.isActive ? "Active" : "Inactive"}
              </Badge>
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
