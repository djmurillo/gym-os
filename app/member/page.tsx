import { getCurrentUser } from "@/lib/auth/utils";
import { logout } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";

export default async function MemberPage() {
  const currentUser = await getCurrentUser();

  return (
    <div className="p-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Member Portal
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Welcome, {currentUser?.profile?.firstName}. Member portal coming in
            Step 1.4.
          </p>
        </div>
        <form action={logout}>
          <Button type="submit" variant="outline" size="sm" data-testid="logout-button">
            Sign out
          </Button>
        </form>
      </div>
    </div>
  );
}
