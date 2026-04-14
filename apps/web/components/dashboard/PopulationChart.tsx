"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface PopulationChartProps {
  data?: Array<{ ageGroup: string; male: number; female: number }>;
  isLoading: boolean;
}

const defaultData = [
  { ageGroup: "0-14", male: 320, female: 310 },
  { ageGroup: "15-24", male: 280, female: 290 },
  { ageGroup: "25-34", male: 350, female: 360 },
  { ageGroup: "35-44", male: 300, female: 310 },
  { ageGroup: "45-54", male: 220, female: 240 },
  { ageGroup: "55-64", male: 150, female: 170 },
  { ageGroup: "65+", male: 90, female: 120 },
];

export function PopulationChart({ data, isLoading }: PopulationChartProps) {
  const chartData = data ?? defaultData;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Population by Age Group</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-[300px] w-full" />
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="ageGroup"
                tick={{ fontSize: 12 }}
                className="text-muted-foreground"
              />
              <YAxis tick={{ fontSize: 12 }} className="text-muted-foreground" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(0 0% 100%)",
                  border: "1px solid hsl(214 32% 91%)",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar dataKey="male" name="Male" fill="#1e3a5f" radius={[2, 2, 0, 0]} />
              <Bar dataKey="female" name="Female" fill="#d4a843" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
