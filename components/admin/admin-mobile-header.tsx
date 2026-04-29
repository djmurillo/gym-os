"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, MapPin, Users, ClipboardCheck, LogOut, Menu } from "lucide-react";
import { logout } from "@/lib/auth/actions";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/members", label: "Members", icon: Users },
  { href: "/admin/attendance", label: "Attendance", icon: ClipboardCheck },
  { href: "/admin/location", label: "Location", icon: MapPin },
];

type AdminMobileHeaderProps = {
  user: {
    firstName: string;
    lastName: string;
    email: string;
    role: string;
  };
};

export function AdminMobileHeader({ user }: AdminMobileHeaderProps) {
  const pathname = usePathname();

  return (
    <header
      data-testid="admin-mobile-header"
      className="sticky top-0 z-30 flex h-14 items-center border-b border-border bg-background px-4 md:hidden"
    >
      <Sheet>
        <SheetTrigger
          render={
            <Button variant="ghost" size="icon" data-testid="mobile-menu-button" />
          }
        >
          <Menu className="size-5" />
          <span className="sr-only">Open menu</span>
        </SheetTrigger>

        <SheetContent side="left" className="w-64 p-0">
          <SheetHeader className="border-b border-border px-4">
            <SheetTitle>GymFlow</SheetTitle>
          </SheetHeader>

          <nav
            className="flex-1 space-y-1 px-2 py-3"
            data-testid="mobile-nav"
          >
            {navItems.map((item) => {
              const isActive =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);

              return (
                <SheetClose
                  key={item.href}
                  render={
                    <Link
                      href={item.href}
                      data-testid={`mobile-link-${item.label.toLowerCase()}`}
                      className={cn(
                        "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-accent text-accent-foreground"
                          : "text-foreground/70 hover:bg-accent hover:text-accent-foreground"
                      )}
                    />
                  }
                >
                  <item.icon className="size-5 shrink-0" />
                  {item.label}
                </SheetClose>
              );
            })}
          </nav>

          <div className="mt-auto border-t border-border p-3">
            <div className="mb-2 px-1">
              <p className="truncate text-sm font-medium">
                {user.firstName} {user.lastName}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
            </div>
            <form action={logout}>
              <button
                type="submit"
                data-testid="mobile-logout-button"
                className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-foreground/70 transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                <LogOut className="size-5 shrink-0" />
                Sign out
              </button>
            </form>
          </div>
        </SheetContent>
      </Sheet>

      <span className="ml-3 text-lg font-semibold tracking-tight">
        GymFlow
      </span>
    </header>
  );
}
