import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth/utils";
import { redirect } from "next/navigation";
import { CheckInHandler } from "@/components/shared/check-in-handler";
import { Loader2 } from "lucide-react";

type CheckInPageProps = {
  searchParams: Promise<{ token?: string }>;
};

function CheckInLoading() {
  return (
    <div className="text-center" data-testid="check-in-loading">
      <Loader2 className="mx-auto size-12 animate-spin text-primary" />
      <p className="mt-4 text-lg font-medium">Processing check-in...</p>
    </div>
  );
}

export default async function CheckInPage({ searchParams }: CheckInPageProps) {
  const params = await searchParams;
  const token = params.token;

  if (!token) {
    return (
      <div className="text-center" data-testid="check-in-no-token">
        <h1 className="text-xl font-semibold">Invalid Link</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This check-in link is missing a valid token. Please scan the QR code
          at the gym.
        </p>
      </div>
    );
  }

  const currentUser = await getCurrentUser();

  if (!currentUser?.profile) {
    const returnUrl = `/check-in?token=${encodeURIComponent(token)}`;
    redirect(`/login?next=${encodeURIComponent(returnUrl)}`);
  }

  return (
    <Suspense fallback={<CheckInLoading />}>
      <CheckInHandler token={token} />
    </Suspense>
  );
}
