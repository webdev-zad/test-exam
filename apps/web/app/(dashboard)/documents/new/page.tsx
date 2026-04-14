"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useCreateDocument } from "@/lib/hooks/useDocuments";
import { NewDocumentRequestForm } from "@/components/documents/NewDocumentRequestForm";

export default function NewDocumentPage() {
  const router = useRouter();
  const createDocument = useCreateDocument();

  const handleSubmit = (values: {
    residentId: string;
    type: string;
    purpose: string;
    remarks?: string;
  }) => {
    createDocument.mutate(values, {
      onSuccess: () => {
        router.push("/documents");
      },
    });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-800">New Document Request</h1>
        <p className="text-sm text-muted-foreground">
          Process a new document request for a barangay resident
        </p>
      </div>
      <NewDocumentRequestForm
        onSubmit={handleSubmit}
        isSubmitting={createDocument.isPending}
      />
    </div>
  );
}
