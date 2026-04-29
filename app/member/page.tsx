import { getCurrentUser } from "@/lib/auth/utils";
import { getLocation } from "@/lib/actions/location";
import { getActiveAttendanceForProfile } from "@/lib/actions/attendance";
import { logout } from "@/lib/auth/actions";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MemberQrCode } from "@/components/shared/member-qr-code";
import { CheckOutButton } from "@/components/member/check-out-button";
import { Mail, Phone, MapPin, Calendar, LogIn, QrCode } from "lucide-react";

const statusVariants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  pending: "secondary",
  expired: "destructive",
  suspended: "outline",
};

export default async function MemberPage() {
  const currentUser = await getCurrentUser();

  if (!currentUser?.profile) {
    redirect("/login");
  }

  const profile = currentUser.profile;

  const [location, activeAttendance] = await Promise.all([
    profile.locationId
      ? getLocation(profile.locationId, profile.tenantId)
      : null,
    getActiveAttendanceForProfile(profile.id, profile.tenantId),
  ]);

  return (
    <div className="mx-auto max-w-2xl p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">My Profile</h1>
        <form action={logout}>
          <Button
            type="submit"
            variant="outline"
            size="sm"
            data-testid="logout-button"
          >
            Sign out
          </Button>
        </form>
      </div>

      {/* Profile Card */}
      <Card className="mt-4" data-testid="member-profile-card">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Avatar size="lg">
              <AvatarFallback className="text-base">
                {profile.firstName[0]}
                {profile.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle>
                {profile.firstName} {profile.lastName}
              </CardTitle>
              <CardDescription>{profile.email}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Mail className="size-3.5" />
                Email
              </dt>
              <dd className="mt-0.5 text-sm" data-testid="profile-email">
                {profile.email}
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Phone className="size-3.5" />
                Phone
              </dt>
              <dd className="mt-0.5 text-sm" data-testid="profile-phone">
                {profile.phone || "Not set"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                Status
              </dt>
              <dd className="mt-1" data-testid="profile-status">
                <Badge variant={statusVariants[profile.memberStatus]}>
                  {profile.memberStatus}
                </Badge>
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Calendar className="size-3.5" />
                Member Since
              </dt>
              <dd className="mt-0.5 text-sm" data-testid="profile-joined">
                {profile.createdAt.toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </dd>
            </div>
            {location && (
              <div className="sm:col-span-2">
                <dt className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                  <MapPin className="size-3.5" />
                  Location
                </dt>
                <dd className="mt-0.5 text-sm" data-testid="profile-location">
                  {location.name}
                  {location.address ? ` \u2014 ${location.address}` : ""}
                </dd>
              </div>
            )}
          </dl>
        </CardContent>
      </Card>

      {/* Attendance Status Card */}
      <Card className="mt-4" data-testid="member-attendance-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <LogIn className="size-5" />
            Attendance
          </CardTitle>
        </CardHeader>
        <CardContent>
          {activeAttendance ? (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                  Checked in since{" "}
                  {activeAttendance.checkInAt.toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                    hour12: true,
                  })}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {activeAttendance.checkInAt.toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
              <CheckOutButton />
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <QrCode className="size-8 text-muted-foreground/50" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Not currently checked in
                </p>
                <p className="text-xs text-muted-foreground/70">
                  Scan the QR code at the gym to check in
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* QR Code Card */}
      {profile.qrCode && (
        <Card className="mt-4" data-testid="member-qr-card">
          <CardHeader>
            <CardTitle className="text-center text-lg">
              Your Check-in QR Code
            </CardTitle>
            <CardDescription className="text-center">
              Show this code at the gym to check in
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center pb-6">
            <MemberQrCode value={profile.qrCode} size={240} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
