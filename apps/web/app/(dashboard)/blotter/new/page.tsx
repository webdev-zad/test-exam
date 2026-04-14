"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useCreateBlotter } from "@/lib/hooks/useBlotter";
import { BlotterForm } from "@/components/blotter/BlotterForm";

export default function NewBlotterPage() {
  const router = useRouter();
  const createBlotter = useCreateBlotter();

  const handleSubmit = (values: Record<string, string | undefined>) => {
    const payload = {
      incidentType: values.incidentType!,
      incidentDate: values.incidentDate!,
      incidentTime: values.incidentTime!,
      incidentLocation: values.incidentLocation!,
      narrative: values.narrative!,
      complainant: {
        name: values.complainantName!,
        address: values.complainantAddress!,
        contactNumber: values.complainantContact!,
      },
      respondent: {
        name: values.respondentName!,
        address: values.respondentAddress!,
        contactNumber: values.respondentContact,
      },
    };

    createBlotter.mutate(payload as never, {
      onSuccess: () => {
        router.push("/blotter");
      },
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-800">File Blotter Record</h1>
        <p className="text-sm text-muted-foreground">
          Record a new blotter entry for the barangay
        </p>
      </div>
      <BlotterForm onSubmit={handleSubmit} isSubmitting={createBlotter.isPending} />
    </div>
  );
}
