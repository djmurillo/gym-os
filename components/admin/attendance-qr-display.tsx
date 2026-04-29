"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type AttendanceQrDisplayProps = {
  locationId: string;
  locationName: string;
};

const REFRESH_INTERVAL_MS = 30_000; // 30 seconds

type QrState = {
  checkInUrl: string | null;
  error: string | null;
  countdown: number;
};

/**
 * External store for QR token state — avoids React 19 set-state-in-effect lint
 * error by using useSyncExternalStore for subscription-based state.
 */
function createQrStore(locationId: string) {
  let state: QrState = {
    checkInUrl: null,
    error: null,
    countdown: REFRESH_INTERVAL_MS / 1000,
  };
  const listeners = new Set<() => void>();

  function emit() {
    for (const fn of listeners) fn();
  }

  function set(partial: Partial<QrState>) {
    state = { ...state, ...partial };
    emit();
  }

  async function fetchToken() {
    try {
      const res = await fetch(
        `/api/attendance/qr-token?locationId=${encodeURIComponent(locationId)}`
      );
      if (!res.ok) {
        const data = await res.json();
        set({ error: data.error || "Failed to fetch QR token" });
        return;
      }
      const data = await res.json();
      set({
        checkInUrl: data.checkInUrl,
        error: null,
        countdown: REFRESH_INTERVAL_MS / 1000,
      });
    } catch {
      set({ error: "Network error. Retrying..." });
    }
  }

  let refreshInterval: ReturnType<typeof setInterval> | null = null;
  let countdownInterval: ReturnType<typeof setInterval> | null = null;

  function start() {
    fetchToken();
    refreshInterval = setInterval(fetchToken, REFRESH_INTERVAL_MS);
    countdownInterval = setInterval(() => {
      set({
        countdown:
          state.countdown <= 1
            ? REFRESH_INTERVAL_MS / 1000
            : state.countdown - 1,
      });
    }, 1000);
  }

  function stop() {
    if (refreshInterval) clearInterval(refreshInterval);
    if (countdownInterval) clearInterval(countdownInterval);
  }

  return {
    subscribe(listener: () => void) {
      if (listeners.size === 0) start();
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) stop();
      };
    },
    getSnapshot() {
      return state;
    },
  };
}

export function AttendanceQrDisplay({
  locationId,
  locationName,
}: AttendanceQrDisplayProps) {
  const router = useRouter();
  const [store] = useState(() => createQrStore(locationId));

  const { checkInUrl, error, countdown } = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getSnapshot
  );

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950"
      data-testid="qr-display-overlay"
    >
      {/* Close button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute right-4 top-4 text-white hover:bg-white/10"
        onClick={() => router.push("/admin/attendance")}
        data-testid="qr-display-close"
      >
        <X className="size-6" />
      </Button>

      {/* Location name */}
      <h1 className="mb-8 text-2xl font-semibold text-white">
        {locationName}
      </h1>

      {/* QR Code */}
      {error ? (
        <div className="text-center">
          <p className="text-lg text-red-400">{error}</p>
          <Loader2 className="mx-auto mt-4 size-8 animate-spin text-white/50" />
        </div>
      ) : checkInUrl ? (
        <div
          className="rounded-2xl bg-white p-6"
          data-testid="qr-display-code"
        >
          <QRCodeSVG
            value={checkInUrl}
            size={400}
            level="M"
            bgColor="#ffffff"
            fgColor="#000000"
          />
        </div>
      ) : (
        <Loader2 className="size-12 animate-spin text-white/50" />
      )}

      {/* Instructions */}
      <p className="mt-8 text-lg text-white/80">
        Scan to Check In / Check Out
      </p>

      {/* Countdown */}
      <p className="mt-2 text-sm text-white/40">Refreshes in {countdown}s</p>
    </div>
  );
}
