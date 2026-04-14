"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, BarChart3 } from "lucide-react";
import { useTodayCollections, useCreateReceipt } from "@/lib/hooks/useCashier";
import { Button } from "@/components/ui/button";
import { CashierDashboard } from "@/components/cashier/CashierDashboard";
import { CreateORModal } from "@/components/cashier/CreateORModal";

export default function CashierPage() {
  const [orModalOpen, setOrModalOpen] = useState(false);
  const todayQuery = useTodayCollections();
  const createReceipt = useCreateReceipt();

  const handleCreateOR = (data: {
    payerName: string;
    payerAddress?: string;
    amount: number;
    purpose: string;
    paymentMethod: string;
  }) => {
    createReceipt.mutate(data, {
      onSuccess: () => {
        setOrModalOpen(false);
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-800">Cashiering</h1>
          <p className="text-sm text-muted-foreground">
            Manage payments and official receipts
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/cashier/report">
              <BarChart3 className="mr-2 h-4 w-4" />
              Reports
            </Link>
          </Button>
          <Button
            className="bg-navy-800 hover:bg-navy-700"
            onClick={() => setOrModalOpen(true)}
          >
            <Plus className="mr-2 h-4 w-4" />
            Issue Receipt
          </Button>
        </div>
      </div>

      <CashierDashboard
        totalAmount={todayQuery.data?.totalAmount}
        totalReceipts={todayQuery.data?.totalReceipts}
        recentReceipts={todayQuery.data?.receipts}
        isLoading={todayQuery.isLoading}
      />

      <CreateORModal
        open={orModalOpen}
        onOpenChange={setOrModalOpen}
        onSubmit={handleCreateOR}
        isSubmitting={createReceipt.isPending}
      />
    </div>
  );
}
