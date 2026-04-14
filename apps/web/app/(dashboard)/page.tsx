"use client";

import React from "react";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { PopulationChart } from "@/components/dashboard/PopulationChart";
import { DocumentsChart } from "@/components/dashboard/DocumentsChart";
import { QuickActions } from "@/components/dashboard/QuickActions";
import {
  useDashboardStats,
  useRecentActivity,
  usePopulationChart,
  useDocumentsChart,
} from "@/lib/hooks/useDashboard";

export default function DashboardPage() {
  const statsQuery = useDashboardStats();
  const activityQuery = useRecentActivity();
  const populationQuery = usePopulationChart();
  const documentsQuery = useDocumentsChart();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-800">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Overview of your barangay operations
        </p>
      </div>

      <StatsCards stats={statsQuery.data} isLoading={statsQuery.isLoading} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PopulationChart
            data={populationQuery.data}
            isLoading={populationQuery.isLoading}
          />
        </div>
        <QuickActions />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DocumentsChart
            data={documentsQuery.data}
            isLoading={documentsQuery.isLoading}
          />
        </div>
        <RecentActivity
          activities={activityQuery.data}
          isLoading={activityQuery.isLoading}
        />
      </div>
    </div>
  );
}
