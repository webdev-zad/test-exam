"use client";

import React, { useState, useCallback } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useResidents, useResidentStats } from "@/lib/hooks/useResidents";
import { Button } from "@/components/ui/button";
import { ResidentTable } from "@/components/residents/ResidentTable";
import { ResidentFilters } from "@/components/residents/ResidentFilters";
import { PopulationStats } from "@/components/residents/PopulationStats";

export default function ResidentsPage() {
  const [search, setSearch] = useState("");
  const [gender, setGender] = useState("all");
  const [civilStatus, setCivilStatus] = useState("all");
  const [purok, setPurok] = useState("all");
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("lastName");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const params = {
    page,
    limit: 20,
    search: search || undefined,
    gender: gender !== "all" ? gender : undefined,
    civilStatus: civilStatus !== "all" ? civilStatus : undefined,
    purok: purok !== "all" ? purok : undefined,
    sortBy,
    sortOrder,
  };

  const residentsQuery = useResidents(params);
  const statsQuery = useResidentStats();

  const handleSort = useCallback(
    (field: string) => {
      if (sortBy === field) {
        setSortOrder(sortOrder === "asc" ? "desc" : "asc");
      } else {
        setSortBy(field);
        setSortOrder("asc");
      }
    },
    [sortBy, sortOrder]
  );

  const handleReset = () => {
    setGender("all");
    setCivilStatus("all");
    setPurok("all");
    setSearch("");
  };

  const residents = residentsQuery.data?.data ?? [];
  const meta = residentsQuery.data?.meta;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-800">Residents</h1>
          <p className="text-sm text-muted-foreground">
            Manage barangay resident records
          </p>
        </div>
        <Button className="bg-navy-800 hover:bg-navy-700" asChild>
          <Link href="/residents/new">
            <Plus className="mr-2 h-4 w-4" />
            Add Resident
          </Link>
        </Button>
      </div>

      <PopulationStats stats={statsQuery.data} isLoading={statsQuery.isLoading} />

      <ResidentFilters
        search={search}
        onSearchChange={setSearch}
        gender={gender}
        onGenderChange={setGender}
        civilStatus={civilStatus}
        onCivilStatusChange={setCivilStatus}
        purok={purok}
        onPurokChange={setPurok}
        onReset={handleReset}
      />

      <ResidentTable
        residents={residents}
        isLoading={residentsQuery.isLoading}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={handleSort}
      />

      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {(meta.page - 1) * meta.limit + 1} to{" "}
            {Math.min(meta.page * meta.limit, meta.total)} of {meta.total} residents
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= meta.totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
