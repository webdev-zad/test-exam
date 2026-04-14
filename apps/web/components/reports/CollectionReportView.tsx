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
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api/axios.config";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

export function CollectionReportView() {
  const reportQuery = useQuery({
    queryKey: ["reports", "collections"],
    queryFn: async () => {
      const { data } = await apiClient.get(API_ENDPOINTS.REPORTS.COLLECTIONS);
      return data.data;
    },
  });

  if (reportQuery.isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-[100px] rounded-lg" />
          ))}
        </div>
        <Skeleton className="h-[300px] rounded-lg" />
      </div>
    );
  }

  const monthlyData = reportQuery.data?.monthly ?? [
    { month: "Jan", amount: 45200 },
    { month: "Feb", amount: 52400 },
    { month: "Mar", amount: 48300 },
    { month: "Apr", amount: 61200 },
    { month: "May", amount: 55800 },
    { month: "Jun", amount: 67400 },
  ];

  const topSources = reportQuery.data?.topSources ?? [
    { source: "Barangay Clearance", amount: 125000, count: 2500 },
    { source: "Business Clearance", amount: 95000, count: 475 },
    { source: "Certificate of Residency", amount: 45000, count: 900 },
    { source: "Barangay ID", amount: 35000, count: 350 },
    { source: "Cedula", amount: 25000, count: 833 },
  ];

  const totalCollection = reportQuery.data?.totalCollection ?? monthlyData.reduce((sum: number, m: { amount: number }) => sum + m.amount, 0);
  const totalReceipts = reportQuery.data?.totalReceipts ?? 5058;
  const avgPerReceipt = totalReceipts > 0 ? totalCollection / totalReceipts : 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Total Collection (YTD)</p>
            <p className="mt-1 text-2xl font-bold text-navy-800">
              ₱{totalCollection.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Total Receipts</p>
            <p className="mt-1 text-2xl font-bold text-navy-800">
              {totalReceipts.toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Avg per Receipt</p>
            <p className="mt-1 text-2xl font-bold text-navy-800">
              ₱{avgPerReceipt.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Monthly Revenue</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis
                tick={{ fontSize: 12 }}
                tickFormatter={(v) => `₱${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(value: number) => [
                  `₱${value.toLocaleString("en-PH", { minimumFractionDigits: 2 })}`,
                  "Amount",
                ]}
                contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
              />
              <Bar dataKey="amount" name="Amount" fill="#1e3a5f" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Top Revenue Sources</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Source</TableHead>
                  <TableHead className="text-right">Receipts</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topSources.map((row: { source: string; count: number; amount: number }) => (
                  <TableRow key={row.source}>
                    <TableCell className="font-medium">{row.source}</TableCell>
                    <TableCell className="text-right">{row.count.toLocaleString()}</TableCell>
                    <TableCell className="text-right font-medium">
                      ₱{row.amount.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
