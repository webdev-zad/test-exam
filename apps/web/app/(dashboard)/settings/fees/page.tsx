"use client";

import React from "react";
import { useFees, useUpdateFee, type Fee } from "@/lib/hooks/useCashier";
import { FeeConfiguration } from "@/components/cashier/FeeConfiguration";

export default function FeesSettingsPage() {
  const feesQuery = useFees();
  const updateFee = useUpdateFee();

  const handleUpdate = (fee: Fee) => {
    updateFee.mutate(fee);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-800">Fee Configuration</h1>
        <p className="text-sm text-muted-foreground">
          Set and manage document processing fees
        </p>
      </div>
      <FeeConfiguration
        fees={feesQuery.data}
        isLoading={feesQuery.isLoading}
        onUpdate={handleUpdate}
      />
    </div>
  );
}
