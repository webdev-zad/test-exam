"use client";

import React from "react";
import { useParams } from "next/navigation";
import { useResident } from "@/lib/hooks/useResidents";
import { ResidentProfile } from "@/components/residents/ResidentProfile";

export default function ResidentDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const residentQuery = useResident(id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-800">Resident Profile</h1>
        <p className="text-sm text-muted-foreground">
          View detailed resident information
        </p>
      </div>
      <ResidentProfile
        resident={residentQuery.data}
        isLoading={residentQuery.isLoading}
      />
    </div>
  );
}
