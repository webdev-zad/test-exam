"use client";

import React from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ResidentFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  gender: string;
  onGenderChange: (value: string) => void;
  civilStatus: string;
  onCivilStatusChange: (value: string) => void;
  purok: string;
  onPurokChange: (value: string) => void;
  onReset: () => void;
}

export function ResidentFilters({
  search,
  onSearchChange,
  gender,
  onGenderChange,
  civilStatus,
  onCivilStatusChange,
  purok,
  onPurokChange,
  onReset,
}: ResidentFiltersProps) {
  const hasFilters = gender !== "all" || civilStatus !== "all" || purok !== "all";

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by name, address..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9"
        />
      </div>
      <div className="flex gap-2">
        <Select value={gender} onValueChange={onGenderChange}>
          <SelectTrigger className="w-[130px]">
            <SelectValue placeholder="Gender" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Gender</SelectItem>
            <SelectItem value="MALE">Male</SelectItem>
            <SelectItem value="FEMALE">Female</SelectItem>
          </SelectContent>
        </Select>
        <Select value={civilStatus} onValueChange={onCivilStatusChange}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Civil Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="SINGLE">Single</SelectItem>
            <SelectItem value="MARRIED">Married</SelectItem>
            <SelectItem value="WIDOWED">Widowed</SelectItem>
            <SelectItem value="SEPARATED">Separated</SelectItem>
          </SelectContent>
        </Select>
        <Select value={purok} onValueChange={onPurokChange}>
          <SelectTrigger className="w-[130px]">
            <SelectValue placeholder="Purok" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Purok</SelectItem>
            {Array.from({ length: 10 }, (_, i) => (
              <SelectItem key={i + 1} value={`Purok ${i + 1}`}>
                Purok {i + 1}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={onReset}>
            <SlidersHorizontal className="mr-1 h-4 w-4" />
            Reset
          </Button>
        )}
      </div>
    </div>
  );
}
