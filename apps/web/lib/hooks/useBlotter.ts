"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import apiClient from "@/lib/api/axios.config";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

export interface BlotterRecord {
  id: string;
  caseNumber: string;
  incidentType: string;
  incidentDate: string;
  incidentTime: string;
  incidentLocation: string;
  narrative: string;
  complainant: {
    name: string;
    address: string;
    contactNumber: string;
  };
  respondent: {
    name: string;
    address: string;
    contactNumber?: string;
  };
  status: "FILED" | "UNDER_MEDIATION" | "SCHEDULED_HEARING" | "RESOLVED" | "ESCALATED" | "DISMISSED";
  hearings: Array<{
    id: string;
    date: string;
    time: string;
    type: string;
    notes: string;
    outcome?: string;
  }>;
  resolution?: string;
  createdAt: string;
  updatedAt: string;
}

interface BlotterParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  incidentType?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

interface BlotterResponse {
  data: BlotterRecord[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface BlotterStats {
  total: number;
  filed: number;
  underMediation: number;
  resolved: number;
  escalated: number;
}

export function useBlotterRecords(params: BlotterParams = {}) {
  return useQuery<BlotterResponse>({
    queryKey: ["blotter", params],
    queryFn: async () => {
      const { data } = await apiClient.get(API_ENDPOINTS.BLOTTER.BASE, {
        params,
      });
      return data;
    },
  });
}

export function useBlotterRecord(id: string) {
  return useQuery<BlotterRecord>({
    queryKey: ["blotter", id],
    queryFn: async () => {
      const { data } = await apiClient.get(API_ENDPOINTS.BLOTTER.BY_ID(id));
      return data.data;
    },
    enabled: !!id,
  });
}

export function useBlotterStats() {
  return useQuery<BlotterStats>({
    queryKey: ["blotter", "stats"],
    queryFn: async () => {
      const { data } = await apiClient.get(API_ENDPOINTS.BLOTTER.STATS);
      return data.data;
    },
  });
}

export function useCreateBlotter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<BlotterRecord>) => {
      const { data } = await apiClient.post(API_ENDPOINTS.BLOTTER.BASE, payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blotter"] });
      toast.success("Blotter record filed successfully");
    },
    onError: (error: Error & { response?: { data?: { message?: string } } }) => {
      toast.error("Failed to file blotter", {
        description: error.response?.data?.message || "Please try again",
      });
    },
  });
}

export function useUpdateBlotterStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status, resolution }: { id: string; status: string; resolution?: string }) => {
      const { data } = await apiClient.patch(API_ENDPOINTS.BLOTTER.UPDATE_STATUS(id), {
        status,
        resolution,
      });
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blotter"] });
      toast.success("Blotter status updated");
    },
    onError: (error: Error & { response?: { data?: { message?: string } } }) => {
      toast.error("Failed to update status", {
        description: error.response?.data?.message || "Please try again",
      });
    },
  });
}

export function useAddHearing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      blotterId,
      ...payload
    }: {
      blotterId: string;
      date: string;
      time: string;
      type: string;
      notes: string;
    }) => {
      const { data } = await apiClient.post(
        API_ENDPOINTS.BLOTTER.ADD_HEARING(blotterId),
        payload
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blotter"] });
      toast.success("Hearing scheduled successfully");
    },
    onError: (error: Error & { response?: { data?: { message?: string } } }) => {
      toast.error("Failed to schedule hearing", {
        description: error.response?.data?.message || "Please try again",
      });
    },
  });
}
