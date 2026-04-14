"use client";

import React from "react";
import { Users, FileText, Banknote, BookOpen } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface ReportSelectorProps {
  selected: string;
  onSelect: (type: string) => void;
}

const reportTypes = [
  {
    value: "population",
    label: "Population Report",
    description: "Demographics and resident statistics",
    icon: Users,
    color: "text-blue-600 bg-blue-50",
  },
  {
    value: "documents",
    label: "Document Report",
    description: "Document requests and processing metrics",
    icon: FileText,
    color: "text-green-600 bg-green-50",
  },
  {
    value: "collections",
    label: "Collection Report",
    description: "Revenue and payment analytics",
    icon: Banknote,
    color: "text-amber-600 bg-amber-50",
  },
  {
    value: "blotter",
    label: "Blotter Report",
    description: "Case statistics and resolution rates",
    icon: BookOpen,
    color: "text-red-600 bg-red-50",
  },
];

export function ReportSelector({ selected, onSelect }: ReportSelectorProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {reportTypes.map((type) => {
        const Icon = type.icon;
        const isSelected = selected === type.value;
        return (
          <Card
            key={type.value}
            className={`cursor-pointer transition-all hover:shadow-md ${
              isSelected ? "border-navy-800 ring-1 ring-navy-800" : ""
            }`}
            onClick={() => onSelect(type.value)}
          >
            <CardContent className="flex items-start gap-3 p-4">
              <div className={`rounded-lg p-2 ${type.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">{type.label}</p>
                <p className="text-xs text-muted-foreground">{type.description}</p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
