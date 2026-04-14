"use client";

import React from "react";
import Link from "next/link";
import { format } from "date-fns";
import { Eye, Pencil, MoreHorizontal, ArrowUpDown } from "lucide-react";
import type { Resident } from "@/lib/hooks/useResidents";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";

interface ResidentTableProps {
  residents: Resident[];
  isLoading: boolean;
  sortBy: string;
  sortOrder: "asc" | "desc";
  onSort: (field: string) => void;
}

export function ResidentTable({
  residents,
  isLoading,
  sortBy,
  sortOrder,
  onSort,
}: ResidentTableProps) {
  const SortableHeader = ({
    field,
    children,
  }: {
    field: string;
    children: React.ReactNode;
  }) => (
    <Button
      variant="ghost"
      size="sm"
      className="-ml-3 h-8 font-medium"
      onClick={() => onSort(field)}
    >
      {children}
      <ArrowUpDown
        className={`ml-1 h-3 w-3 ${sortBy === field ? "text-foreground" : "text-muted-foreground"}`}
      />
    </Button>
  );

  if (isLoading) {
    return (
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Gender</TableHead>
              <TableHead>Civil Status</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Voter</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                </TableCell>
                <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                <TableCell><Skeleton className="h-5 w-12 rounded-full" /></TableCell>
                <TableCell><Skeleton className="h-8 w-8" /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  if (residents.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-md border">
        <div className="text-center">
          <p className="text-lg font-medium text-muted-foreground">No residents found</p>
          <p className="text-sm text-muted-foreground">
            Try adjusting your search or filters
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              <SortableHeader field="lastName">Name</SortableHeader>
            </TableHead>
            <TableHead>
              <SortableHeader field="gender">Gender</SortableHeader>
            </TableHead>
            <TableHead>
              <SortableHeader field="civilStatus">Civil Status</SortableHeader>
            </TableHead>
            <TableHead>Address</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Voter</TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {residents.map((resident) => {
            const initials = `${resident.firstName.charAt(0)}${resident.lastName.charAt(0)}`;
            const fullName = `${resident.lastName}, ${resident.firstName}${resident.middleName ? ` ${resident.middleName.charAt(0)}.` : ""}${resident.suffix ? ` ${resident.suffix}` : ""}`;
            const address = `${resident.address.houseNo} ${resident.address.street}, ${resident.address.purok}`;

            return (
              <TableRow key={resident.id}>
                <TableCell>
                  <Link
                    href={`/residents/${resident.id}`}
                    className="flex items-center gap-3 hover:underline"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={resident.photo} />
                      <AvatarFallback className="bg-navy-100 text-xs text-navy-800">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">{fullName}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(resident.birthDate), "MMM d, yyyy")}
                      </p>
                    </div>
                  </Link>
                </TableCell>
                <TableCell className="text-sm">{resident.gender}</TableCell>
                <TableCell className="text-sm capitalize">
                  {resident.civilStatus.toLowerCase()}
                </TableCell>
                <TableCell className="max-w-[200px] truncate text-sm">
                  {address}
                </TableCell>
                <TableCell className="text-sm">
                  {resident.contactNumber || "-"}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={resident.voterStatus ? "default" : "secondary"}
                    className="text-xs"
                  >
                    {resident.voterStatus ? "Yes" : "No"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/residents/${resident.id}`} className="flex items-center">
                          <Eye className="mr-2 h-4 w-4" />
                          View Profile
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href={`/residents/${resident.id}/edit`} className="flex items-center">
                          <Pencil className="mr-2 h-4 w-4" />
                          Edit
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
