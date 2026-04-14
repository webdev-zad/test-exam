"use client";

import React, { useState } from "react";
import { format } from "date-fns";
import { Calendar, MapPin, Phone, User, Clock } from "lucide-react";
import type { BlotterRecord } from "@/lib/hooks/useBlotter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { HearingModal } from "@/components/blotter/HearingModal";

interface BlotterDetailProps {
  record?: BlotterRecord;
  isLoading: boolean;
  onAddHearing: (data: { date: string; time: string; type: string; notes: string }) => void;
  onUpdateStatus: (status: string, resolution?: string) => void;
}

const statusColors: Record<string, string> = {
  FILED: "bg-gray-100 text-gray-800",
  UNDER_MEDIATION: "bg-blue-100 text-blue-800",
  SCHEDULED_HEARING: "bg-amber-100 text-amber-800",
  RESOLVED: "bg-green-100 text-green-800",
  ESCALATED: "bg-red-100 text-red-800",
  DISMISSED: "bg-gray-100 text-gray-500",
};

export function BlotterDetail({
  record,
  isLoading,
  onAddHearing,
  onUpdateStatus,
}: BlotterDetailProps) {
  const [hearingModalOpen, setHearingModalOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-[200px] w-full rounded-lg" />
        <Skeleton className="h-[300px] w-full rounded-lg" />
      </div>
    );
  }

  if (!record) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-muted-foreground">Blotter record not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-start justify-between">
          <div>
            <CardTitle className="text-lg">
              Case #{record.caseNumber}
            </CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              {record.incidentType} | Filed{" "}
              {format(new Date(record.createdAt), "MMMM d, yyyy")}
            </p>
          </div>
          <Badge className={statusColors[record.status] || ""}>
            {record.status.replace(/_/g, " ")}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex items-start gap-2">
              <Calendar className="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Date & Time</p>
                <p className="text-sm font-medium">
                  {format(new Date(record.incidentDate), "MMM d, yyyy")} at{" "}
                  {record.incidentTime}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Location</p>
                <p className="text-sm font-medium">{record.incidentLocation}</p>
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h4 className="mb-2 text-sm font-semibold">Narrative</h4>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {record.narrative}
            </p>
          </div>

          <Separator />

          <div className="grid gap-6 sm:grid-cols-2">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Complainant</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-muted-foreground" />
                  {record.complainant.name}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  {record.complainant.address}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  {record.complainant.contactNumber}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Respondent</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-muted-foreground" />
                  {record.respondent.name}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  {record.respondent.address}
                </div>
                {record.respondent.contactNumber && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    {record.respondent.contactNumber}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Hearing Timeline</CardTitle>
          {record.status !== "RESOLVED" && record.status !== "DISMISSED" && (
            <Button
              size="sm"
              onClick={() => setHearingModalOpen(true)}
              className="bg-navy-800 hover:bg-navy-700"
            >
              Schedule Hearing
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {record.hearings.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No hearings scheduled yet.
            </p>
          ) : (
            <div className="relative space-y-4 pl-6">
              <div className="absolute left-2 top-2 h-[calc(100%-16px)] w-px bg-border" />
              {record.hearings.map((hearing) => (
                <div key={hearing.id} className="relative">
                  <div className="absolute -left-[18px] top-1 h-3 w-3 rounded-full border-2 border-navy-800 bg-white" />
                  <div className="rounded-lg border p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium">{hearing.type}</p>
                        <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {format(new Date(hearing.date), "MMM d, yyyy")}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {hearing.time}
                          </span>
                        </div>
                      </div>
                      {hearing.outcome && (
                        <Badge variant="outline" className="text-xs">
                          {hearing.outcome}
                        </Badge>
                      )}
                    </div>
                    {hearing.notes && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        {hearing.notes}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {record.status !== "RESOLVED" && record.status !== "DISMISSED" && (
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => onUpdateStatus("RESOLVED")}
          >
            Mark as Resolved
          </Button>
          <Button
            variant="outline"
            className="text-destructive"
            onClick={() => onUpdateStatus("ESCALATED")}
          >
            Escalate to Court
          </Button>
          <Button
            variant="ghost"
            onClick={() => onUpdateStatus("DISMISSED")}
          >
            Dismiss Case
          </Button>
        </div>
      )}

      <HearingModal
        open={hearingModalOpen}
        onOpenChange={setHearingModalOpen}
        onSubmit={onAddHearing}
      />
    </div>
  );
}
