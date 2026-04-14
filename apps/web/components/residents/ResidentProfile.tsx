"use client";

import React from "react";
import Link from "next/link";
import { format } from "date-fns";
import {
  Pencil,
  Phone,
  Mail,
  MapPin,
  Briefcase,
  Calendar,
  Droplets,
  Vote,
} from "lucide-react";
import type { Resident } from "@/lib/hooks/useResidents";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";

interface ResidentProfileProps {
  resident?: Resident;
  isLoading: boolean;
}

export function ResidentProfile({ resident, isLoading }: ResidentProfileProps) {
  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="flex flex-col items-center gap-6 p-8 sm:flex-row sm:items-start">
            <Skeleton className="h-24 w-24 rounded-full" />
            <div className="flex-1 space-y-2 text-center sm:text-left">
              <Skeleton className="h-7 w-48" />
              <Skeleton className="h-4 w-32" />
              <div className="flex gap-2">
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Skeleton className="h-[400px] w-full rounded-lg" />
      </div>
    );
  }

  if (!resident) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-muted-foreground">Resident not found</p>
      </div>
    );
  }

  const fullName = `${resident.firstName}${resident.middleName ? ` ${resident.middleName}` : ""} ${resident.lastName}${resident.suffix ? ` ${resident.suffix}` : ""}`;
  const initials = `${resident.firstName.charAt(0)}${resident.lastName.charAt(0)}`;
  const address = `${resident.address.houseNo} ${resident.address.street}, ${resident.address.purok}${resident.address.phase ? `, ${resident.address.phase}` : ""}`;
  const age = Math.floor(
    (Date.now() - new Date(resident.birthDate).getTime()) / (365.25 * 24 * 60 * 60 * 1000)
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-col items-center gap-6 p-8 sm:flex-row sm:items-start">
          <Avatar className="h-24 w-24">
            <AvatarImage src={resident.photo} alt={fullName} />
            <AvatarFallback className="bg-navy-100 text-2xl font-bold text-navy-800">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 text-center sm:text-left">
            <div className="flex flex-col items-center gap-3 sm:flex-row">
              <h2 className="text-2xl font-bold text-navy-800">{fullName}</h2>
              <div className="flex gap-2">
                <Badge variant={resident.isActive ? "default" : "destructive"}>
                  {resident.isActive ? "Active" : "Inactive"}
                </Badge>
                <Badge variant="outline">{resident.gender}</Badge>
                <Badge variant="secondary" className="capitalize">
                  {resident.civilStatus.toLowerCase()}
                </Badge>
              </div>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {age} years old | Registered {format(new Date(resident.createdAt), "MMMM d, yyyy")}
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
              {resident.contactNumber && (
                <span className="flex items-center gap-1">
                  <Phone className="h-4 w-4" />
                  {resident.contactNumber}
                </span>
              )}
              {resident.email && (
                <span className="flex items-center gap-1">
                  <Mail className="h-4 w-4" />
                  {resident.email}
                </span>
              )}
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {address}
              </span>
            </div>
          </div>
          <Button variant="outline" asChild>
            <Link href={`/residents/${resident.id}/edit`}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </Link>
          </Button>
        </CardContent>
      </Card>

      <Tabs defaultValue="details">
        <TabsList>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Personal Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <InfoItem
                  icon={Calendar}
                  label="Birth Date"
                  value={format(new Date(resident.birthDate), "MMMM d, yyyy")}
                />
                <InfoItem icon={Briefcase} label="Occupation" value={resident.occupation || "N/A"} />
                <InfoItem icon={Droplets} label="Blood Type" value={resident.bloodType || "N/A"} />
                <InfoItem
                  icon={Vote}
                  label="Registered Voter"
                  value={resident.voterStatus ? "Yes" : "No"}
                />
                <InfoItem icon={MapPin} label="Nationality" value={resident.nationality} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Address</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <InfoItem icon={MapPin} label="House/Lot No." value={resident.address.houseNo} />
                <InfoItem icon={MapPin} label="Street" value={resident.address.street} />
                <InfoItem icon={MapPin} label="Purok/Zone" value={resident.address.purok} />
                <InfoItem icon={MapPin} label="Phase/Block" value={resident.address.phase || "N/A"} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Document History</CardTitle>
              <CardDescription>Documents requested by this resident</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                No document records found for this resident.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Transaction History</CardTitle>
              <CardDescription>Payments and receipts for this resident</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                No transaction records found for this resident.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function InfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-md bg-navy-50 p-2">
        <Icon className="h-4 w-4 text-navy-600" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}
