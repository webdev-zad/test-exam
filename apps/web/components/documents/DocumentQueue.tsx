"use client";

import React, { useState } from "react";
import { format } from "date-fns";
import { Eye, CheckCircle, MoreHorizontal } from "lucide-react";
import type { DocumentRequest } from "@/lib/hooks/useDocuments";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { ReleaseModal } from "@/components/documents/ReleaseModal";

interface DocumentQueueProps {
  documents: DocumentRequest[];
  isLoading: boolean;
  onStatusChange: (id: string, status: string) => void;
  onRelease: (id: string, orNumber: string) => void;
}

const statusBadge = (status: string) => {
  switch (status) {
    case "PENDING":
      return <Badge variant="secondary">Pending</Badge>;
    case "PROCESSING":
      return <Badge variant="outline" className="border-blue-200 text-blue-700">Processing</Badge>;
    case "READY":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Ready</Badge>;
    case "RELEASED":
      return <Badge>Released</Badge>;
    case "REJECTED":
      return <Badge variant="destructive">Rejected</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

export function DocumentQueue({
  documents,
  isLoading,
  onStatusChange,
  onRelease,
}: DocumentQueueProps) {
  const [activeTab, setActiveTab] = useState("ALL");
  const [releaseModalOpen, setReleaseModalOpen] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);

  const filtered =
    activeTab === "ALL"
      ? documents
      : documents.filter((d) => d.status === activeTab);

  const handleRelease = (id: string) => {
    setSelectedDocId(id);
    setReleaseModalOpen(true);
  };

  const handleReleaseConfirm = (orNumber: string) => {
    if (selectedDocId) {
      onRelease(selectedDocId, orNumber);
      setReleaseModalOpen(false);
      setSelectedDocId(null);
    }
  };

  const renderTable = (items: DocumentRequest[]) => {
    if (isLoading) {
      return (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>Requestor</TableHead>
              <TableHead>Purpose</TableHead>
              <TableHead>Fee</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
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
      );
    }

    if (items.length === 0) {
      return (
        <div className="flex h-32 items-center justify-center">
          <p className="text-sm text-muted-foreground">No documents found</p>
        </div>
      );
    }

    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Type</TableHead>
            <TableHead>Requestor</TableHead>
            <TableHead>Purpose</TableHead>
            <TableHead>Fee</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((doc) => (
            <TableRow key={doc.id}>
              <TableCell className="font-medium">{doc.type}</TableCell>
              <TableCell>{doc.residentName}</TableCell>
              <TableCell className="max-w-[200px] truncate">{doc.purpose}</TableCell>
              <TableCell>
                ₱{doc.fee.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
              </TableCell>
              <TableCell>{statusBadge(doc.status)}</TableCell>
              <TableCell className="text-sm">
                {format(new Date(doc.requestDate), "MMM d, yyyy")}
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Eye className="mr-2 h-4 w-4" />
                      View Details
                    </DropdownMenuItem>
                    {doc.status === "PENDING" && (
                      <DropdownMenuItem onClick={() => onStatusChange(doc.id, "PROCESSING")}>
                        Process
                      </DropdownMenuItem>
                    )}
                    {doc.status === "PROCESSING" && (
                      <DropdownMenuItem onClick={() => onStatusChange(doc.id, "READY")}>
                        Mark as Ready
                      </DropdownMenuItem>
                    )}
                    {doc.status === "READY" && (
                      <DropdownMenuItem onClick={() => handleRelease(doc.id)}>
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Release
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  };

  return (
    <>
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="ALL">All ({documents.length})</TabsTrigger>
          <TabsTrigger value="PENDING">
            Pending ({documents.filter((d) => d.status === "PENDING").length})
          </TabsTrigger>
          <TabsTrigger value="PROCESSING">
            Processing ({documents.filter((d) => d.status === "PROCESSING").length})
          </TabsTrigger>
          <TabsTrigger value="READY">
            Ready ({documents.filter((d) => d.status === "READY").length})
          </TabsTrigger>
          <TabsTrigger value="RELEASED">
            Released ({documents.filter((d) => d.status === "RELEASED").length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4">
          <div className="rounded-md border">{renderTable(filtered)}</div>
        </TabsContent>
      </Tabs>

      <ReleaseModal
        open={releaseModalOpen}
        onOpenChange={setReleaseModalOpen}
        onConfirm={handleReleaseConfirm}
      />
    </>
  );
}
