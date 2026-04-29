"use client";

import { useState, useCallback } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { checkOutByProfile } from "@/lib/actions/attendance";
import { useRouter } from "next/navigation";

export function CheckOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const handleCheckOut = useCallback(async () => {
    setPending(true);
    try {
      const result = await checkOutByProfile();
      if (result.success) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message ?? "Failed to check out.");
      }
    } catch {
      toast.error("An unexpected error occurred.");
    } finally {
      setPending(false);
    }
  }, [router]);

  return (
    <Button
      onClick={handleCheckOut}
      disabled={pending}
      variant="outline"
      data-testid="check-out-button"
    >
      <LogOut className="mr-1.5 size-4" />
      {pending ? "Checking out..." : "Check Out"}
    </Button>
  );
}
