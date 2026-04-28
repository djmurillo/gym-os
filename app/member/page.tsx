import { getCurrentUser } from "@/lib/auth/utils";
import { logout } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";

export default async function MemberPage() {
  const currentUser = await getCurrentUser();

  return (
    <div className="flex min-h-dvh items-center justify-center">
      <div className="space-y-4 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          Member Portal
        </h1>
        <p className="text-sm text-muted-foreground">
          Welcome, {currentUser?.profile?.firstName}. Member portal coming in Step 1.4.
        </p>
        <form action={logout}>
          <Button variant="outline" size="lg">
            Sign out
          </Button>
        </form>
      </div>
    </div>
  );
}
