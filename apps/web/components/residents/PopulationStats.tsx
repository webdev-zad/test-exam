"use client";

import React from "react";
import { Users, UserCheck, Baby, PersonStanding } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface PopulationStatsProps {
  stats?: {
    total: number;
    male: number;
    female: number;
    voters: number;
    seniors: number;
    youth: number;
  };
  isLoading: boolean;
}

export function PopulationStats({ stats, isLoading }: PopulationStatsProps) {
  const items = [
    { label: "Total", value: stats?.total ?? 0, icon: Users, color: "text-navy-600 bg-navy-50" },
    { label: "Male", value: stats?.male ?? 0, icon: Users, color: "text-blue-600 bg-blue-50" },
    { label: "Female", value: stats?.female ?? 0, icon: Users, color: "text-pink-600 bg-pink-50" },
    { label: "Registered Voters", value: stats?.voters ?? 0, icon: UserCheck, color: "text-green-600 bg-green-50" },
    { label: "Senior Citizens", value: stats?.seniors ?? 0, icon: PersonStanding, color: "text-amber-600 bg-amber-50" },
    { label: "Youth (15-30)", value: stats?.youth ?? 0, icon: Baby, color: "text-purple-600 bg-purple-50" },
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
                <p className="text-lg font-bold">{item.value.toLocaleString()}</p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
