"use client";

import React from "react";
import { FileText, Clock, CheckCircle, XCircle, Send } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface DocumentStatsWidgetProps {
  stats?: {
    total: number;
    pending: number;
    processing: number;
    ready: number;
    released: number;
    rejected: number;
    todayRequests: number;
  };
  isLoading: boolean;
}

export function DocumentStatsWidget({ stats, isLoading }: DocumentStatsWidgetProps) {
  const items = [
    { label: "Total Requests", value: stats?.total ?? 0, icon: FileText, color: "text-navy-600 bg-navy-50" },
    { label: "Pending", value: stats?.pending ?? 0, icon: Clock, color: "text-amber-600 bg-amber-50" },
    { label: "Processing", value: stats?.processing ?? 0, icon: Send, color: "text-blue-600 bg-blue-50" },
    { label: "Ready", value: stats?.ready ?? 0, icon: CheckCircle, color: "text-green-600 bg-green-50" },
    { label: "Released", value: stats?.released ?? 0, icon: CheckCircle, color: "text-emerald-600 bg-emerald-50" },
    { label: "Today", value: stats?.todayRequests ?? 0, icon: FileText, color: "text-purple-600 bg-purple-50" },
  ];

  if (isLoading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="flex items-center gap-3 p-4">
              <Skeleton className="h-9 w-9 rounded-lg" />
              <div className="space-y-1">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-5 w-10" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.label}>
            <CardContent className="flex items-center gap-3 p-4">
              <div className={`rounded-lg p-2 ${item.color}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p className="text-lg font-bold">{item.value}</p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
