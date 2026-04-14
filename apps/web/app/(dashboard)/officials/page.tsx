"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import apiClient from "@/lib/api/axios.config";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { Button } from "@/components/ui/button";
import { OfficialsList, type Official } from "@/components/officials/OfficialsList";
import { OfficialForm } from "@/components/officials/OfficialForm";

export default function OfficialsPage() {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [selectedOfficial, setSelectedOfficial] = useState<Official | null>(null);

  const officialsQuery = useQuery<Official[]>({
    queryKey: ["officials"],
    queryFn: async () => {
      const { data } = await apiClient.get(API_ENDPOINTS.OFFICIALS.BASE);
      return data.data;
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (payload: Partial<Official>) => {
      if (selectedOfficial) {
        const { data } = await apiClient.put(
          API_ENDPOINTS.OFFICIALS.BY_ID(selectedOfficial.id),
          payload
        );
        return data.data;
      }
      const { data } = await apiClient.post(API_ENDPOINTS.OFFICIALS.BASE, payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["officials"] });
      toast.success(
        selectedOfficial ? "Official updated" : "Official added"
      );
      setFormOpen(false);
      setSelectedOfficial(null);
    },
    onError: () => {
      toast.error("Failed to save official");
    },
  });

  const handleEdit = (official: Official) => {
    setSelectedOfficial(official);
    setFormOpen(true);
  };

  const handleAdd = () => {
    setSelectedOfficial(null);
    setFormOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-800">Barangay Officials</h1>
          <p className="text-sm text-muted-foreground">
            Manage the roster of elected and appointed officials
          </p>
        </div>
        <Button className="bg-navy-800 hover:bg-navy-700" onClick={handleAdd}>
          <Plus className="mr-2 h-4 w-4" />
          Add Official
        </Button>
      </div>

      <OfficialsList
        officials={officialsQuery.data}
        isLoading={officialsQuery.isLoading}
        onEdit={handleEdit}
      />

      <OfficialForm
        open={formOpen}
        onOpenChange={setFormOpen}
        official={selectedOfficial}
        onSubmit={(data) => saveMutation.mutate(data as Partial<Official>)}
        isSubmitting={saveMutation.isPending}
      />
    </div>
  );
}
