"use client";

import React from "react";
import { Users, FileText, Banknote, BookOpen, TrendingUp, TrendingDown } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface StatCard {
  label: string;
  value: string | number;
  icon: React.ElementType;
  trend: number;
  trendLabel: string;
  color: string;
}

interface StatsCardsProps {
  stats?: {
    totalResidents: number;
    pendingDocuments: number;
    todayCollection: number;
    openBlotters: number;
  };
  isLoading: boolean;
}

export function StatsCards({ stats, isLoading }: StatsCardsProps) {
  const cards: StatCard[] = [
    {
      label: "Total Residents",
      value: stats?.totalResidents?.toLocaleString() ?? "0",
      icon: Users,
      trend: 2.5,
      trendLabel: "vs last month",
      color: "text-blue-600 bg-blue-50",
    },
    {
      label: "Pending Documents",
      value: stats?.pendingDocuments ?? 0,
      icon: FileText,
      trend: -5.2,
      trendLabel: "vs yesterday",
      color: "text-amber-600 bg-amber-50",
    },
    {
      label: "Today's Collection",
      value: `₱${(stats?.todayCollection ?? 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`,
      icon: Banknote,
      trend: 12.3,
      trendLabel: "vs yesterday",
      color: "text-green-600 bg-green-50",
    },
    {
      label: "Open Blotters",
      value: stats?.openBlotters ?? 0,
      icon: BookOpen,
      trend: -1.8,
      trendLabel: "vs last week",
      color: "text-red-600 bg-red-50",
    },
  ];

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-8 w-20" />
                  <Skeleton className="h-3 w-28" />
                </div>
                <Skeleton className="h-10 w-10 rounded-lg" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const isPositive = card.trend >= 0;
        return (
          <Card key={card.label} className="transition-shadow hover:shadow-md">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {card.label}
                  </p>
                  <p className="mt-1 text-2xl font-bold text-foreground">
                    {card.value}
                  </p>
                  <div className="mt-2 flex items-center gap-1 text-xs">
                    {isPositive ? (
                      <TrendingUp className="h-3 w-3 text-green-500" />
                    ) : (
                      <TrendingDown className="h-3 w-3 text-red-500" />
                    )}
                    <span
                      className={cn(
                        "font-medium",
                        isPositive ? "text-green-600" : "text-red-600"
                      )}
                    >
                      {Math.abs(card.trend)}%
                    </span>
                    <span className="text-muted-foreground">{card.trendLabel}</span>
                  </div>
                </div>
                <div className={cn("rounded-lg p-2.5", card.color)}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
