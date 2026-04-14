"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { useBlotterRecords } from "@/lib/hooks/useBlotter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BlotterList } from "@/components/blotter/BlotterList";

export default function BlotterPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const params = {
    page,
    limit: 20,
    search: search || undefined,
    status: status !== "all" ? status : undefined,
  };

  const blotterQuery = useBlotterRecords(params);
  const records = blotterQuery.data?.data ?? [];
  const meta = blotterQuery.data?.meta;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-800">Blotter Records</h1>
          <p className="text-sm text-muted-foreground">
            Manage barangay blotter entries and cases
          </p>
        </div>
        <Button className="bg-navy-800 hover:bg-navy-700" asChild>
          <Link href="/blotter/new">
            <Plus className="mr-2 h-4 w-4" />
            File Blotter
          </Link>
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by case number, names..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="FILED">Filed</SelectItem>
            <SelectItem value="UNDER_MEDIATION">Under Mediation</SelectItem>
            <SelectItem value="SCHEDULED_HEARING">Hearing Scheduled</SelectItem>
            <SelectItem value="RESOLVED">Resolved</SelectItem>
            <SelectItem value="ESCALATED">Escalated</SelectItem>
            <SelectItem value="DISMISSED">Dismissed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <BlotterList records={records} isLoading={blotterQuery.isLoading} />

      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {meta.page} of {meta.totalPages}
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
