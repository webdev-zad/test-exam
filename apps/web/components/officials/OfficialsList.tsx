"use client";

import React from "react";
import { Phone, Mail, Pencil } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export interface Official {
  id: string;
  firstName: string;
  lastName: string;
  position: string;
  committee?: string;
  contactNumber?: string;
  email?: string;
  photo?: string;
  termStart: string;
  termEnd: string;
  isActive: boolean;
}

interface OfficialsListProps {
  officials?: Official[];
  isLoading: boolean;
  onEdit: (official: Official) => void;
}

export function OfficialsList({ officials = [], isLoading, onEdit }: OfficialsListProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="flex flex-col items-center p-6 text-center">
              <Skeleton className="h-20 w-20 rounded-full" />
              <Skeleton className="mt-3 h-5 w-32" />
              <Skeleton className="mt-1 h-4 w-24" />
              <Skeleton className="mt-3 h-4 w-40" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (officials.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-md border">
        <p className="text-muted-foreground">No officials found</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {officials.map((official) => {
        const initials = `${official.firstName.charAt(0)}${official.lastName.charAt(0)}`;
        return (
          <Card key={official.id} className="transition-shadow hover:shadow-md">
            <CardContent className="flex flex-col items-center p-6 text-center">
              <div className="relative">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={official.photo} />
                  <AvatarFallback className="bg-navy-100 text-lg font-bold text-navy-800">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute -right-2 -top-2 h-7 w-7 rounded-full bg-white shadow"
                  onClick={() => onEdit(official)}
                >
                  <Pencil className="h-3 w-3" />
                </Button>
              </div>
              <h3 className="mt-3 text-lg font-semibold">
                {official.firstName} {official.lastName}
              </h3>
              <p className="text-sm font-medium text-gold-500">
                {official.position}
              </p>
              {official.committee && (
                <Badge variant="secondary" className="mt-2 text-xs">
                  {official.committee}
                </Badge>
              )}
              <div className="mt-4 space-y-1 text-xs text-muted-foreground">
                {official.contactNumber && (
                  <div className="flex items-center justify-center gap-1">
                    <Phone className="h-3 w-3" />
                    {official.contactNumber}
                  </div>
                )}
                {official.email && (
                  <div className="flex items-center justify-center gap-1">
                    <Mail className="h-3 w-3" />
                    {official.email}
                  </div>
                )}
              </div>
              <Badge
                variant={official.isActive ? "default" : "secondary"}
                className="mt-3 text-xs"
              >
                {official.isActive ? "Active" : "Inactive"}
              </Badge>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
