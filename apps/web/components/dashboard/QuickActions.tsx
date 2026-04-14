"use client";

import React from "react";
import Link from "next/link";
import { UserPlus, FilePlus, BookPlus, Receipt } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const actions = [
  {
    label: "Register Resident",
    description: "Add a new resident to the system",
    icon: UserPlus,
    href: "/residents/new",
    color: "text-blue-600 hover:bg-blue-50",
  },
  {
    label: "New Document Request",
    description: "Process a document request",
    icon: FilePlus,
    href: "/documents/new",
    color: "text-green-600 hover:bg-green-50",
  },
  {
    label: "File Blotter",
    description: "Record a new blotter entry",
    icon: BookPlus,
    href: "/blotter/new",
    color: "text-red-600 hover:bg-red-50",
  },
  {
    label: "Issue Receipt",
    description: "Create an official receipt",
    icon: Receipt,
    href: "/cashier",
    color: "text-amber-600 hover:bg-amber-50",
  },
];

export function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Button
                key={action.label}
                variant="outline"
                className="h-auto flex-col items-start gap-2 p-4 text-left"
                asChild
              >
                <Link href={action.href}>
                  <Icon className={`h-5 w-5 ${action.color.split(" ")[0]}`} />
                  <div>
                    <p className="text-sm font-medium">{action.label}</p>
                    <p className="text-xs text-muted-foreground">
                      {action.description}
                    </p>
                  </div>
                </Link>
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
