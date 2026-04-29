"use client";

import { useState, use } from "react";
import Link from "next/link";
import {
  checkInByToken,
  type AttendanceActionState,
} from "@/lib/actions/attendance";
import { XCircle, LogIn, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

type CheckInHandlerProps = {
  token: string;
};

function createCheckInPromise(token: string) {
  return checkInByToken(token).catch(
    (): AttendanceActionState => ({
      message: "An unexpected error occurred. Please try again.",
    })
  );
}

export function CheckInHandler({ token }: CheckInHandlerProps) {
  const [promise] = useState(() => createCheckInPromise(token));

  return <CheckInResult promise={promise} />;
}

function CheckInResult({
  promise,
}: {
  promise: Promise<AttendanceActionState>;
}) {
  const state = use(promise);

  if (state.success) {
    const isCheckIn = state.data?.action === "checked_in";
    return (
      <div className="text-center" data-testid="check-in-success">
        <div
          className={`mx-auto flex size-16 items-center justify-center rounded-full ${
            isCheckIn
              ? "bg-emerald-100 dark:bg-emerald-900/30"
              : "bg-blue-100 dark:bg-blue-900/30"
          }`}
        >
          {isCheckIn ? (
            <LogIn className="size-8 text-emerald-600" />
          ) : (
            <LogOut className="size-8 text-blue-600" />
          )}
        </div>
        <h1 className="mt-4 text-2xl font-semibold">
          {isCheckIn ? "Checked In!" : "Checked Out!"}
        </h1>
        {state.data?.memberName && (
          <p className="mt-1 text-muted-foreground">{state.data.memberName}</p>
        )}
        <p className="mt-1 text-sm text-muted-foreground">{state.message}</p>
        <Button className="mt-6" render={<Link href="/member" />}>
          Go to My Profile
        </Button>
      </div>
    );
  }

  return (
    <div className="text-center" data-testid="check-in-error">
      <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
        <XCircle className="size-8 text-destructive" />
      </div>
      <h1 className="mt-4 text-xl font-semibold">Check-in Failed</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {state.message ?? "Something went wrong."}
      </p>
      <p className="mt-4 text-xs text-muted-foreground">
        Try scanning the current QR code at the gym.
      </p>
      <Button
        variant="outline"
        className="mt-4"
        render={<Link href="/member" />}
      >
        Go to My Profile
      </Button>
    </div>
  );
}
