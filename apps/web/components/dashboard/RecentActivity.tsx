"use client";

import React from "react";
import { format } from "date-fns";
import { FileText, Users, BookOpen, Banknote } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface Activity {
  id: string;
  type: "document" | "resident" | "blotter" | "cashier";
  action: string;
  description: string;
  timestamp: string;
  status?: string;
}

interface RecentActivityProps {
  activities?: Activity[];
  isLoading: boolean;
}

const typeConfig = {
  document: {
    icon: FileText,
    color: "text-blue-600 bg-blue-50",
  },
  resident: {
    icon: Users,
    color: "text-green-600 bg-green-50",
  },
  blotter: {
    icon: BookOpen,
    color: "text-red-600 bg-red-50",
  },
  cashier: {
    icon: Banknote,
    color: "text-amber-600 bg-amber-50",
  },
};

const statusVariant = (status?: string) => {
  switch (status?.toLowerCase()) {
    case "completed":
    case "released":
      return "default" as const;
    case "pending":
      return "secondary" as const;
    case "processing":
      return "outline" as const;
    default:
      return "secondary" as const;
  }
};

export function RecentActivity({ activities, isLoading }: RecentActivityProps) {
  const displayActivities: Activity[] = activities ?? [
    {
      id: "1",
      type: "document",
      action: "Document Request",
      description: "Barangay Clearance requested by Juan Dela Cruz",
      timestamp: new Date().toISOString(),
      status: "Pending",
    },
    {
      id: "2",
      type: "resident",
      action: "New Registration",
      description: "Maria Santos registered as a new resident",
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      status: "Completed",
    },
    {
      id: "3",
      type: "blotter",
      action: "Blotter Filed",
      description: "Noise complaint filed by Pedro Reyes",
      timestamp: new Date(Date.now() - 7200000).toISOString(),
      status: "Processing",
    },
    {
      id: "4",
      type: "cashier",
      action: "Payment Received",
      description: "OR #2024-0145 issued - Barangay Clearance fee",
      timestamp: new Date(Date.now() - 10800000).toISOString(),
      status: "Completed",
    },
    {
      id: "5",
      type: "document",
      action: "Document Released",
      description: "Certificate of Residency released to Ana Lim",
      timestamp: new Date(Date.now() - 14400000).toISOString(),
      status: "Released",
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-start gap-3">
                <Skeleton className="h-9 w-9 rounded-lg" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-64" />
                </div>
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {displayActivities.map((activity) => {
              const config = typeConfig[activity.type];
              const Icon = config.icon;
              return (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className={cn("rounded-lg p-2", config.color)}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{activity.action}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {activity.description}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {format(new Date(activity.timestamp), "MMM d, h:mm a")}
                    </p>
                  </div>
                  {activity.status && (
                    <Badge variant={statusVariant(activity.status)} className="shrink-0 text-xs">
                      {activity.status}
                    </Badge>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
