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
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api/axios.config";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const COLORS = ["#1e3a5f", "#d4a843", "#2563eb", "#c4922a", "#3f76b2", "#a67420", "#284c7a"];

export function DocumentReportView() {
  const reportQuery = useQuery({
    queryKey: ["reports", "documents"],
    queryFn: async () => {
      const { data } = await apiClient.get(API_ENDPOINTS.REPORTS.DOCUMENTS);
      return data.data;
    },
  });

  if (reportQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-[300px] w-full rounded-lg" />
        <Skeleton className="h-[250px] w-full rounded-lg" />
      </div>
    );
  }

  const monthlyData = reportQuery.data?.monthly ?? [
    { month: "Jan", requests: 65, released: 58 },
    { month: "Feb", requests: 72, released: 68 },
    { month: "Mar", requests: 80, released: 75 },
    { month: "Apr", requests: 90, released: 82 },
    { month: "May", requests: 85, released: 80 },
    { month: "Jun", requests: 95, released: 88 },
  ];

  const typeData = reportQuery.data?.byType ?? [
    { name: "Barangay Clearance", value: 245 },
    { name: "Certificate of Residency", value: 180 },
    { name: "Business Clearance", value: 95 },
    { name: "Certificate of Indigency", value: 120 },
    { name: "Barangay ID", value: 75 },
    { name: "Others", value: 45 },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Monthly Document Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ borderRadius: "8px", fontSize: "12px" }} />
              <Legend />
              <Line
                type="monotone"
                dataKey="requests"
                name="Requests"
                stroke="#1e3a5f"
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="released"
                name="Released"
                stroke="#d4a843"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Documents by Type</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={typeData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="value"
                label={({ name, percent }) =>
                  `${name}: ${(percent * 100).toFixed(0)}%`
                }
                labelLine
              >
                {typeData.map((_: unknown, index: number) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
