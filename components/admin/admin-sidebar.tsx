"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, MapPin, Users, ClipboardCheck, LogOut } from "lucide-react";
import { logout } from "@/lib/auth/actions";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/members", label: "Members", icon: Users },
  { href: "/admin/attendance", label: "Attendance", icon: ClipboardCheck },
  { href: "/admin/location", label: "Location", icon: MapPin },
];

type AdminSidebarProps = {
  user: {
    firstName: string;
    lastName: string;
    email: string;
    role: string;
  };
};

export function AdminSidebar({ user }: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      data-testid="admin-sidebar"
      className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar md:flex"
    >
      {/* Brand */}
      <div className="flex h-14 items-center border-b border-sidebar-border px-4">
        <Link
          href="/admin"
          className="text-lg font-semibold tracking-tight text-sidebar-foreground"
          data-testid="sidebar-brand"
        >
          GymFlow
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-2 py-3" data-testid="sidebar-nav">
        {navItems.map((item) => {
          const isActive =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              data-testid={`sidebar-link-${item.label.toLowerCase()}`}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <item.icon className="size-5 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User info + logout */}
      <div className="border-t border-sidebar-border p-3">
        <div className="mb-2 px-1">
          <p
            className="truncate text-sm font-medium text-sidebar-foreground"
            data-testid="sidebar-user-name"
          >
            {user.firstName} {user.lastName}
          </p>
          <p
            className="truncate text-xs text-sidebar-foreground/60"
            data-testid="sidebar-user-email"
          >
            {user.email}
          </p>
        </div>
        <form action={logout}>
          <button
            type="submit"
            data-testid="logout-button"
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <LogOut className="size-5 shrink-0" />
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
