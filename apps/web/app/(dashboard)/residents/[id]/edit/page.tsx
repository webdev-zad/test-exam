"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { useResident, useUpdateResident } from "@/lib/hooks/useResidents";
import { ResidentForm } from "@/components/residents/ResidentForm";
import { Skeleton } from "@/components/ui/skeleton";

export default function EditResidentPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const residentQuery = useResident(id);
  const updateResident = useUpdateResident();

  const handleSubmit = (values: Record<string, unknown>) => {
    const payload = {
      id,
      firstName: values.firstName as string,
      middleName: values.middleName as string,
      lastName: values.lastName as string,
      suffix: values.suffix as string,
      birthDate: values.birthDate as string,
      gender: values.gender as "MALE" | "FEMALE",
      civilStatus: values.civilStatus as "SINGLE" | "MARRIED" | "WIDOWED" | "SEPARATED" | "DIVORCED",
      contactNumber: values.contactNumber as string,
      email: values.email as string,
      occupation: values.occupation as string,
      nationality: values.nationality as string,
      bloodType: values.bloodType as string,
      voterStatus: values.voterStatus as boolean,
      address: {
        houseNo: values.houseNo as string,
        street: values.street as string,
        purok: values.purok as string,
        phase: values.phase as string,
      },
    };

    updateResident.mutate(payload, {
      onSuccess: () => {
        router.push(`/residents/${id}`);
      },
    });
  };

  if (residentQuery.isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="mt-1 h-4 w-64" />
        </div>
        <Skeleton className="h-[600px] w-full rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-800">Edit Resident</h1>
        <p className="text-sm text-muted-foreground">
          Update resident information
        </p>
      </div>
      <ResidentForm
        resident={residentQuery.data}
        onSubmit={handleSubmit}
        isSubmitting={updateResident.isPending}
      />
    </div>
  );
}
