"use client";

import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface DocumentsChartProps {
  data?: Array<{ month: string; requests: number; released: number }>;
  isLoading: boolean;
}

const defaultData = [
  { month: "Jan", requests: 65, released: 58 },
  { month: "Feb", requests: 72, released: 68 },
  { month: "Mar", requests: 80, released: 75 },
  { month: "Apr", requests: 90, released: 82 },
  { month: "May", requests: 85, released: 80 },
  { month: "Jun", requests: 95, released: 88 },
  { month: "Jul", requests: 78, released: 74 },
  { month: "Aug", requests: 88, released: 85 },
  { month: "Sep", requests: 92, released: 87 },
  { month: "Oct", requests: 98, released: 90 },
  { month: "Nov", requests: 105, released: 96 },
  { month: "Dec", requests: 110, released: 102 },
];

export function DocumentsChart({ data, isLoading }: DocumentsChartProps) {
  const chartData = data ?? defaultData;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Document Requests Overview</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-[300px] w-full" />
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="month"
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
              <Line
                type="monotone"
                dataKey="requests"
                name="Requests"
                stroke="#1e3a5f"
                strokeWidth={2}
                dot={{ fill: "#1e3a5f", r: 3 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="released"
                name="Released"
                stroke="#d4a843"
                strokeWidth={2}
                dot={{ fill: "#d4a843", r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
