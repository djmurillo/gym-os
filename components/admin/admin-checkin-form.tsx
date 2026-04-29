"use client";

import { useActionState, useCallback, useEffect } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  adminCheckInByQrCode,
  type AttendanceActionState,
} from "@/lib/actions/attendance";
import { ScanLine } from "lucide-react";

const initialState: AttendanceActionState = {};

export function AdminCheckInForm() {
  const [state, formAction, pending] = useActionState(
    adminCheckInByQrCode,
    initialState
  );

  const showToast = useCallback(() => {
    if (state.success && state.data) {
      const action =
        state.data.action === "checked_in" ? "checked in" : "checked out";
      const name = state.data.memberName ?? "Member";
      toast.success(`${name} ${action}`);
    } else if (state.message) {
      toast.error(state.message);
    } else if (state.errors?.qrCode) {
      toast.error(state.errors.qrCode[0]);
    }
  }, [state]);

  useEffect(() => {
    showToast();
  }, [showToast]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <ScanLine className="size-4" />
          Manual Check-in
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="flex gap-2">
          <Input
            name="qrCode"
            placeholder="Enter member QR code (e.g., GF-abc123-lk12)"
            className="flex-1"
            required
            data-testid="admin-checkin-input"
          />
          <Button type="submit" disabled={pending} data-testid="admin-checkin-submit">
            {pending ? "Processing..." : "Check In/Out"}
          </Button>
        </form>
        <p className="mt-2 text-xs text-muted-foreground">
          Enter a member&apos;s QR code to toggle their check-in/check-out status.
        </p>
      </CardContent>
    </Card>
  );
}
