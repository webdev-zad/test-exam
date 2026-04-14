"use client";

import React, { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReportSelector } from "@/components/reports/ReportSelector";
import { PopulationReportView } from "@/components/reports/PopulationReportView";
import { DocumentReportView } from "@/components/reports/DocumentReportView";
import { CollectionReportView } from "@/components/reports/CollectionReportView";

export default function ReportsPage() {
  const [selectedReport, setSelectedReport] = useState("population");

  const renderReport = () => {
    switch (selectedReport) {
      case "population":
        return <PopulationReportView />;
      case "documents":
        return <DocumentReportView />;
      case "collections":
        return <CollectionReportView />;
      case "blotter":
        return (
          <div className="flex h-64 items-center justify-center rounded-md border">
            <p className="text-muted-foreground">
              Blotter report view coming soon.
            </p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-800">Reports</h1>
          <p className="text-sm text-muted-foreground">
            Generate and view barangay reports
          </p>
        </div>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Export Report
        </Button>
      </div>

      <ReportSelector selected={selectedReport} onSelect={setSelectedReport} />
      {renderReport()}
    </div>
  );
}
