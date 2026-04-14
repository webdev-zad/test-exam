"use client";

import React from "react";
import { useParams } from "next/navigation";
import { useBlotterRecord, useAddHearing, useUpdateBlotterStatus } from "@/lib/hooks/useBlotter";
import { BlotterDetail } from "@/components/blotter/BlotterDetail";

export default function BlotterDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const recordQuery = useBlotterRecord(id);
  const addHearing = useAddHearing();
  const updateStatus = useUpdateBlotterStatus();

  const handleAddHearing = (data: {
    date: string;
    time: string;
    type: string;
    notes: string;
  }) => {
    addHearing.mutate({ blotterId: id, ...data });
  };

  const handleUpdateStatus = (status: string, resolution?: string) => {
    updateStatus.mutate({ id, status, resolution });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-800">Blotter Detail</h1>
        <p className="text-sm text-muted-foreground">
          View and manage blotter case details
        </p>
      </div>
      <BlotterDetail
        record={recordQuery.data}
        isLoading={recordQuery.isLoading}
        onAddHearing={handleAddHearing}
        onUpdateStatus={handleUpdateStatus}
      />
    </div>
  );
}
