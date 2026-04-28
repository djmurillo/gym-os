import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/utils";

export default async function MemberLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const currentUser = await getCurrentUser();

  if (!currentUser?.profile) {
    redirect("/login");
  }

  // Suspended accounts cannot access member portal
  if (currentUser.profile.memberStatus === "suspended") {
    redirect("/login?message=Your account has been suspended. Please contact the gym.");
  }

  // Admins can access member routes (no redirect)
  return <>{children}</>;
}
