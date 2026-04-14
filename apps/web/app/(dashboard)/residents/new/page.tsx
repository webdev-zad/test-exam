"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ResidentForm } from "@/components/residents/ResidentForm";
import { useCreateResident } from "@/lib/hooks/useResidents";

export default function NewResidentPage() {
  const router = useRouter();
  const createResident = useCreateResident();

  const handleSubmit = (values: Record<string, unknown>) => {
    const payload = {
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

    createResident.mutate(payload, {
      onSuccess: () => {
        router.push("/residents");
      },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-800">Register New Resident</h1>
        <p className="text-sm text-muted-foreground">
          Fill in the details to register a new barangay resident
        </p>
      </div>
      <ResidentForm onSubmit={handleSubmit} isSubmitting={createResident.isPending} />
    </div>
  );
}
