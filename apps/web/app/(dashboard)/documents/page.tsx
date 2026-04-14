"use client";

import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useDocuments, useDocumentStats, useUpdateDocumentStatus, useReleaseDocument } from "@/lib/hooks/useDocuments";
import { Button } from "@/components/ui/button";
import { DocumentQueue } from "@/components/documents/DocumentQueue";
import { DocumentStatsWidget } from "@/components/documents/DocumentStatsWidget";

export default function DocumentsPage() {
  const documentsQuery = useDocuments();
  const statsQuery = useDocumentStats();
  const updateStatus = useUpdateDocumentStatus();
  const releaseDoc = useReleaseDocument();

  const documents = documentsQuery.data?.data ?? [];

  const handleStatusChange = (id: string, status: string) => {
    updateStatus.mutate({ id, status });
  };

  const handleRelease = (id: string, orNumber: string) => {
    releaseDoc.mutate({ id, orNumber });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-800">Documents</h1>
          <p className="text-sm text-muted-foreground">
            Manage document requests and releases
          </p>
        </div>
        <Button className="bg-navy-800 hover:bg-navy-700" asChild>
          <Link href="/documents/new">
            <Plus className="mr-2 h-4 w-4" />
            New Request
          </Link>
        </Button>
      </div>

      <DocumentStatsWidget
        stats={statsQuery.data}
        isLoading={statsQuery.isLoading}
      />

      <DocumentQueue
        documents={documents}
        isLoading={documentsQuery.isLoading}
        onStatusChange={handleStatusChange}
        onRelease={handleRelease}
      />
    </div>
  );
}
