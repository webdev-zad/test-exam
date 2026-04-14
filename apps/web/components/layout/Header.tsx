"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Bell } from "lucide-react";
import { useAuthStore } from "@/lib/auth/auth.store";
import { Button } from "@/components/ui/button";
import { UserMenu } from "@/components/layout/UserMenu";

const breadcrumbMap: Record<string, string> = {
  "/": "Dashboard",
  "/residents": "Residents",
  "/residents/new": "Add Resident",
  "/documents": "Documents",
  "/documents/new": "New Request",
  "/blotter": "Blotter Records",
  "/blotter/new": "File Blotter",
  "/cashier": "Cashiering",
  "/cashier/report": "Collection Reports",
  "/officials": "Officials",
  "/reports": "Reports",
  "/settings": "Settings",
  "/settings/users": "User Management",
  "/settings/fees": "Fee Configuration",
  "/settings/templates": "Templates",
};

function getBreadcrumbs(pathname: string) {
  const segments = pathname.split("/").filter(Boolean);
  const crumbs: Array<{ label: string; href: string }> = [];
  let currentPath = "";

  for (const segment of segments) {
    currentPath += `/${segment}`;
    const label = breadcrumbMap[currentPath] || segment.charAt(0).toUpperCase() + segment.slice(1);
    crumbs.push({ label, href: currentPath });
  }

  if (crumbs.length === 0) {
    crumbs.push({ label: "Dashboard", href: "/" });
  }

  return crumbs;
}

export function Header() {
  const pathname = usePathname();
  const barangay = useAuthStore((s) => s.barangay);
  const breadcrumbs = getBreadcrumbs(pathname);

  return (
    <header className="flex h-16 items-center justify-between border-b bg-white px-6">
      <div className="flex flex-col">
        <h2 className="text-sm font-semibold text-navy-800">
          {barangay?.name || "Barangay Management System"}
        </h2>
        <nav className="flex items-center text-xs text-muted-foreground">
          {breadcrumbs.map((crumb, index) => (
            <React.Fragment key={crumb.href}>
              {index > 0 && <span className="mx-1.5">/</span>}
              <span
                className={
                  index === breadcrumbs.length - 1
                    ? "font-medium text-foreground"
                    : ""
                }
              >
                {crumb.label}
              </span>
            </React.Fragment>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5 text-gray-500" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-destructive" />
        </Button>
        <UserMenu />
      </div>
    </header>
  );
}
