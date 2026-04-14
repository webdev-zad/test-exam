"use client";

import React from "react";
import { format } from "date-fns";
import { Banknote, Receipt, TrendingUp } from "lucide-react";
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
import type { OfficialReceipt } from "@/lib/hooks/useCashier";

interface CashierDashboardProps {
  totalAmount?: number;
  totalReceipts?: number;
  recentReceipts?: OfficialReceipt[];
  isLoading: boolean;
}

export function CashierDashboard({
  totalAmount = 0,
  totalReceipts = 0,
  recentReceipts = [],
  isLoading,
}: CashierDashboardProps) {
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="mt-2 h-8 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
        <Skeleton className="h-[300px] w-full rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-start justify-between p-6">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Today&apos;s Collection
              </p>
              <p className="mt-1 text-2xl font-bold text-navy-800">
                ₱{totalAmount.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="rounded-lg bg-green-50 p-2.5">
              <Banknote className="h-5 w-5 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-start justify-between p-6">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Receipts Issued
              </p>
              <p className="mt-1 text-2xl font-bold text-navy-800">{totalReceipts}</p>
            </div>
            <div className="rounded-lg bg-blue-50 p-2.5">
              <Receipt className="h-5 w-5 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-start justify-between p-6">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Average per Receipt
              </p>
              <p className="mt-1 text-2xl font-bold text-navy-800">
                ₱
                {totalReceipts > 0
                  ? (totalAmount / totalReceipts).toLocaleString("en-PH", {
                      minimumFractionDigits: 2,
                    })
                  : "0.00"}
              </p>
            </div>
            <div className="rounded-lg bg-amber-50 p-2.5">
              <TrendingUp className="h-5 w-5 text-amber-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Receipts</CardTitle>
        </CardHeader>
        <CardContent>
          {recentReceipts.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No receipts issued today yet.
            </p>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>OR Number</TableHead>
                    <TableHead>Payer</TableHead>
                    <TableHead>Purpose</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentReceipts.map((receipt) => (
                    <TableRow key={receipt.id}>
                      <TableCell className="font-medium">
                        {receipt.orNumber}
                      </TableCell>
                      <TableCell>{receipt.payerName}</TableCell>
                      <TableCell>{receipt.purpose}</TableCell>
                      <TableCell>
                        ₱
                        {receipt.amount.toLocaleString("en-PH", {
                          minimumFractionDigits: 2,
                        })}
                      </TableCell>
                      <TableCell className="capitalize">
                        {receipt.paymentMethod.toLowerCase()}
                      </TableCell>
                      <TableCell className="text-sm">
                        {format(new Date(receipt.createdAt), "h:mm a")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
