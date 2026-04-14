"use client";

import React from "react";
import Link from "next/link";
import { format } from "date-fns";
import { Eye, MoreHorizontal } from "lucide-react";
import type { BlotterRecord } from "@/lib/hooks/useBlotter";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";

interface BlotterListProps {
  records: BlotterRecord[];
  isLoading: boolean;
}

const statusBadge = (status: string) => {
  switch (status) {
    case "FILED":
      return <Badge variant="secondary">Filed</Badge>;
    case "UNDER_MEDIATION":
      return <Badge variant="outline" className="border-blue-200 text-blue-700">Under Mediation</Badge>;
    case "SCHEDULED_HEARING":
      return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">Hearing Scheduled</Badge>;
    case "RESOLVED":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Resolved</Badge>;
    case "ESCALATED":
      return <Badge variant="destructive">Escalated</Badge>;
    case "DISMISSED":
      return <Badge variant="secondary" className="text-muted-foreground">Dismissed</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

export function BlotterList({ records, isLoading }: BlotterListProps) {
  if (isLoading) {
    return (
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Case No.</TableHead>
              <TableHead>Incident Type</TableHead>
              <TableHead>Complainant</TableHead>
              <TableHead>Respondent</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                {Array.from({ length: 7 }).map((__, j) => (
                  <TableCell key={j}>
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-md border">
        <p className="text-muted-foreground">No blotter records found</p>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Case No.</TableHead>
            <TableHead>Incident Type</TableHead>
            <TableHead>Complainant</TableHead>
            <TableHead>Respondent</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {records.map((record) => (
            <TableRow key={record.id}>
              <TableCell className="font-medium">{record.caseNumber}</TableCell>
              <TableCell>{record.incidentType}</TableCell>
              <TableCell>{record.complainant.name}</TableCell>
              <TableCell>{record.respondent.name}</TableCell>
              <TableCell className="text-sm">
                {format(new Date(record.incidentDate), "MMM d, yyyy")}
              </TableCell>
              <TableCell>{statusBadge(record.status)}</TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link
                        href={`/blotter/${record.id}`}
                        className="flex items-center"
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        View Details
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
