"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import apiClient from "@/lib/api/axios.config";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

export interface Resident {
  id: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  suffix?: string;
  birthDate: string;
  gender: "MALE" | "FEMALE";
  civilStatus: "SINGLE" | "MARRIED" | "WIDOWED" | "SEPARATED" | "DIVORCED";
  contactNumber?: string;
  email?: string;
  occupation?: string;
  nationality: string;
  bloodType?: string;
  voterStatus: boolean;
  address: {
    houseNo: string;
    street: string;
    purok: string;
    phase?: string;
  };
  photo?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ResidentsParams {
  page?: number;
  limit?: number;
  search?: string;
  gender?: string;
  civilStatus?: string;
  purok?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

interface ResidentsResponse {
  data: Resident[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface ResidentStats {
  total: number;
  male: number;
  female: number;
  voters: number;
  seniors: number;
  youth: number;
}

export function useResidents(params: ResidentsParams = {}) {
  return useQuery<ResidentsResponse>({
    queryKey: ["residents", params],
    queryFn: async () => {
      const { data } = await apiClient.get(API_ENDPOINTS.RESIDENTS.BASE, {
        params,
      });
      return data;
    },
  });
}

export function useResident(id: string) {
  return useQuery<Resident>({
    queryKey: ["residents", id],
    queryFn: async () => {
      const { data } = await apiClient.get(API_ENDPOINTS.RESIDENTS.BY_ID(id));
      return data.data;
    },
    enabled: !!id,
  });
}

export function useResidentStats() {
  return useQuery<ResidentStats>({
    queryKey: ["residents", "stats"],
    queryFn: async () => {
      const { data } = await apiClient.get(API_ENDPOINTS.RESIDENTS.STATS);
      return data.data;
    },
  });
}

export function useCreateResident() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<Resident>) => {
      const { data } = await apiClient.post(API_ENDPOINTS.RESIDENTS.BASE, payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["residents"] });
      toast.success("Resident registered successfully");
    },
    onError: (error: Error & { response?: { data?: { message?: string } } }) => {
      toast.error("Failed to register resident", {
        description: error.response?.data?.message || "Please try again",
      });
    },
  });
}

export function useUpdateResident() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }: Partial<Resident> & { id: string }) => {
      const { data } = await apiClient.put(
        API_ENDPOINTS.RESIDENTS.BY_ID(id),
        payload
      );
      return data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["residents"] });
      queryClient.invalidateQueries({ queryKey: ["residents", variables.id] });
      toast.success("Resident updated successfully");
    },
    onError: (error: Error & { response?: { data?: { message?: string } } }) => {
      toast.error("Failed to update resident", {
        description: error.response?.data?.message || "Please try again",
      });
    },
  });
}

export function useDeleteResident() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(API_ENDPOINTS.RESIDENTS.BY_ID(id));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["residents"] });
      toast.success("Resident record deleted");
    },
    onError: (error: Error & { response?: { data?: { message?: string } } }) => {
      toast.error("Failed to delete resident", {
        description: error.response?.data?.message || "Please try again",
      });
    },
  });
}
