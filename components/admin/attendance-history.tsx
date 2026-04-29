"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ChevronLeft, ChevronRight, Search, ClipboardList } from "lucide-react";

type AttendanceLog = {
  logId: string;
  status: "checked_in" | "checked_out" | "auto_timeout";
  checkInAt: Date;
  checkOutAt: Date | null;
  profileId: string;
  firstName: string;
  lastName: string;
  email: string;
};

type AttendanceHistoryProps = {
  data: {
    logs: AttendanceLog[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  } | null;
  filters: {
    search: string;
    status: string;
    dateFrom: string;
    dateTo: string;
  };
};

const statusVariants: Record<
  string,
  "default" | "secondary" | "destructive"
> = {
  checked_in: "default",
  checked_out: "secondary",
  auto_timeout: "destructive",
};

const statusLabels: Record<string, string> = {
  checked_in: "Checked In",
  checked_out: "Checked Out",
  auto_timeout: "Auto Timeout",
};

function formatDuration(checkIn: Date, checkOut: Date | null): string {
  if (!checkOut) return "\u2014";
  const ms = new Date(checkOut).getTime() - new Date(checkIn).getTime();
  const minutes = Math.floor(ms / 60000);
  const hours = Math.floor(minutes / 60);
  const remainingMins = minutes % 60;

  if (hours > 0) {
    return `${hours}h ${remainingMins}m`;
  }
  return `${minutes}m`;
}

function formatDateTime(date: Date): string {
  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function AttendanceHistory({ data, filters }: AttendanceHistoryProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchValue, setSearchValue] = useState(filters.search);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(null);

  const updateParams = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString());
      // Ensure we're on the history tab
      params.set("tab", "history");
      for (const [key, value] of Object.entries(updates)) {
        if (value) {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      }
      // Reset to page 1 when filters change
      if (!("page" in updates)) {
        params.delete("page");
      }
      router.push(`/admin/attendance?${params.toString()}`);
    },
    [router, searchParams]
  );

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchValue(value);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        updateParams({ search: value });
      }, 300);
    },
    [updateParams]
  );

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  // If data hasn't loaded yet (tab just switched), trigger navigation to load
  useEffect(() => {
    if (!data) {
      const params = new URLSearchParams(searchParams.toString());
      params.set("tab", "history");
      router.push(`/admin/attendance?${params.toString()}`);
    }
  }, [data, router, searchParams]);

  if (!data) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        Loading history...
      </p>
    );
  }

  const { logs, total, page, pageSize, totalPages } = data;
  const startItem = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, total);

  return (
    <div className="space-y-3" data-testid="attendance-history">
      {/* Filters */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search members..."
            value={searchValue}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-9"
            data-testid="history-search-input"
          />
        </div>
        <Select
          value={filters.status || "all"}
          onValueChange={(val) =>
            val && updateParams({ status: val === "all" ? "" : val })
          }
        >
          <SelectTrigger data-testid="history-status-filter">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="checked_in">Checked In</SelectItem>
            <SelectItem value="checked_out">Checked Out</SelectItem>
            <SelectItem value="auto_timeout">Auto Timeout</SelectItem>
          </SelectContent>
        </Select>
        <Input
          type="date"
          value={filters.dateFrom}
          onChange={(e) => updateParams({ dateFrom: e.target.value })}
          className="w-auto"
          data-testid="history-date-from"
        />
        <Input
          type="date"
          value={filters.dateTo}
          onChange={(e) => updateParams({ dateTo: e.target.value })}
          className="w-auto"
          data-testid="history-date-to"
        />
      </div>

      {/* Table */}
      {logs.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center rounded-lg border border-dashed py-12"
          data-testid="history-empty-state"
        >
          <ClipboardList className="size-10 text-muted-foreground/50" />
          <p className="mt-3 text-sm font-medium text-muted-foreground">
            No attendance records found
          </p>
          <p className="mt-1 text-xs text-muted-foreground/70">
            {filters.search || filters.status !== "all" || filters.dateFrom || filters.dateTo
              ? "Try adjusting your filters"
              : "Attendance logs will appear here once members check in"}
          </p>
        </div>
      ) : (
        <>
          <Table data-testid="history-table">
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden sm:table-cell">
                  Check-in
                </TableHead>
                <TableHead className="hidden sm:table-cell">
                  Check-out
                </TableHead>
                <TableHead className="hidden md:table-cell">
                  Duration
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => (
                <TableRow key={log.logId}>
                  <TableCell>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {log.firstName} {log.lastName}
                      </p>
                      <p className="truncate text-xs text-muted-foreground sm:hidden">
                        {formatDateTime(log.checkInAt)}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusVariants[log.status]}>
                      {statusLabels[log.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden text-sm text-muted-foreground sm:table-cell">
                    {formatDateTime(log.checkInAt)}
                  </TableCell>
                  <TableCell className="hidden text-sm text-muted-foreground sm:table-cell">
                    {log.checkOutAt
                      ? formatDateTime(log.checkOutAt)
                      : "\u2014"}
                  </TableCell>
                  <TableCell className="hidden text-sm font-medium md:table-cell">
                    {formatDuration(log.checkInAt, log.checkOutAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Pagination */}
          <div
            className="flex items-center justify-between text-sm text-muted-foreground"
            data-testid="history-pagination"
          >
            <span>
              Showing {startItem}&ndash;{endItem} of {total}
            </span>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon-sm"
                disabled={page <= 1}
                onClick={() => updateParams({ page: String(page - 1) })}
                data-testid="history-pagination-prev"
              >
                <ChevronLeft className="size-4" />
              </Button>
              <span className="px-2 text-xs">
                {page} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="icon-sm"
                disabled={page >= totalPages}
                onClick={() => updateParams({ page: String(page + 1) })}
                data-testid="history-pagination-next"
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
