"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Users,
  LogIn,
  LogOut,
  ExternalLink,
  RefreshCw,
} from "lucide-react";

type Stats = {
  currentlyInside: number;
  todayCheckIns: number;
  todayCheckOuts: number;
  locationCapacity: number | null;
};

type ActiveMember = {
  logId: string;
  checkInAt: Date;
  profileId: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string | null;
};

type AttendanceCurrentProps = {
  stats: Stats;
  activeMembers: ActiveMember[];
};

function formatDuration(checkInAt: Date): string {
  const ms = Date.now() - new Date(checkInAt).getTime();
  const minutes = Math.floor(ms / 60000);
  const hours = Math.floor(minutes / 60);
  const remainingMins = minutes % 60;

  if (hours > 0) {
    return `${hours}h ${remainingMins}m`;
  }
  return `${minutes}m`;
}

function formatTime(date: Date): string {
  return new Date(date).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function AttendanceCurrent({
  stats,
  activeMembers,
}: AttendanceCurrentProps) {
  const router = useRouter();
  const [autoRefresh, setAutoRefresh] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval>>(null);

  const refresh = useCallback(() => {
    router.refresh();
  }, [router]);

  useEffect(() => {
    if (autoRefresh) {
      intervalRef.current = setInterval(refresh, 30_000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [autoRefresh, refresh]);

  return (
    <>
      {/* Stats Cards */}
      <div
        className="grid gap-3 sm:grid-cols-3"
        data-testid="attendance-stats"
      >
        <Card size="sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Users className="size-4" />
              Currently Inside
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold" data-testid="stat-inside">
              {stats.currentlyInside}
              {stats.locationCapacity != null && (
                <span className="text-sm font-normal text-muted-foreground">
                  {" "}
                  / {stats.locationCapacity}
                </span>
              )}
            </p>
          </CardContent>
        </Card>

        <Card size="sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <LogIn className="size-4" />
              Today&apos;s Check-ins
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold" data-testid="stat-checkins">
              {stats.todayCheckIns}
            </p>
          </CardContent>
        </Card>

        <Card size="sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <LogOut className="size-4" />
              Today&apos;s Check-outs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold" data-testid="stat-checkouts">
              {stats.todayCheckOuts}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Active Members */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">
              Members Inside ({activeMembers.length})
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant={autoRefresh ? "default" : "outline"}
                size="sm"
                onClick={() => setAutoRefresh((v) => !v)}
                data-testid="auto-refresh-toggle"
              >
                <RefreshCw
                  className={`mr-1.5 size-3.5 ${autoRefresh ? "animate-spin" : ""}`}
                />
                {autoRefresh ? "Auto-refresh ON" : "Auto-refresh"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  window.open("/admin/attendance/qr-display", "_blank")
                }
                data-testid="open-qr-display"
              >
                <ExternalLink className="mr-1.5 size-3.5" />
                Open QR Display
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {activeMembers.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-8"
              data-testid="no-active-members"
            >
              <Users className="size-10 text-muted-foreground/50" />
              <p className="mt-3 text-sm text-muted-foreground">
                No members currently inside
              </p>
            </div>
          ) : (
            <Table data-testid="active-members-table">
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead>Check-in Time</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activeMembers.map((member) => (
                  <TableRow key={member.logId}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Avatar size="sm">
                          <AvatarFallback>
                            {member.firstName[0]}
                            {member.lastName[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {member.firstName} {member.lastName}
                          </p>
                          <p className="truncate text-xs text-muted-foreground sm:hidden">
                            {member.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatTime(member.checkInAt)}
                    </TableCell>
                    <TableCell className="text-sm font-medium">
                      {formatDuration(member.checkInAt)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="default">checked in</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </>
  );
}
