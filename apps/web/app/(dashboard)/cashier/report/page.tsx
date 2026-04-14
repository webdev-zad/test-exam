"use client";

import React from "react";
import { CollectionReport } from "@/components/cashier/CollectionReport";

export default function CashierReportPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-800">Collection Reports</h1>
        <p className="text-sm text-muted-foreground">
          View and export collection reports by date range
        </p>
      </div>
      <CollectionReport />
    </div>
  );
}
