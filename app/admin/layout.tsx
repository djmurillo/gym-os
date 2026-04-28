import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/utils";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminMobileHeader } from "@/components/admin/admin-mobile-header";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const currentUser = await getCurrentUser();

  if (!currentUser?.profile) {
    redirect("/login");
  }

  if (currentUser.profile.role !== "admin") {
    redirect("/member");
  }

  const user = {
    firstName: currentUser.profile.firstName,
    lastName: currentUser.profile.lastName,
    email: currentUser.profile.email,
    role: currentUser.profile.role,
  };

  return (
    <div className="min-h-dvh bg-background">
      <AdminSidebar user={user} />
      <AdminMobileHeader user={user} />
      <main className="md:ml-64">
        <div className="p-4 md:p-6">{children}</div>
      </main>
    </div>
  );
}
