"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import apiClient from "@/lib/api/axios.config";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

export interface DocumentRequest {
  id: string;
  type: string;
  residentId: string;
  residentName: string;
  purpose: string;
  status: "PENDING" | "PROCESSING" | "READY" | "RELEASED" | "REJECTED";
  orNumber?: string;
  fee: number;
  remarks?: string;
  requestDate: string;
  releaseDate?: string;
  createdAt: string;
  updatedAt: string;
}

interface DocumentsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  type?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

interface DocumentsResponse {
  data: DocumentRequest[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface DocumentStats {
  total: number;
  pending: number;
  processing: number;
  ready: number;
  released: number;
  rejected: number;
  todayRequests: number;
}

export function useDocuments(params: DocumentsParams = {}) {
  return useQuery<DocumentsResponse>({
    queryKey: ["documents", params],
    queryFn: async () => {
      const { data } = await apiClient.get(API_ENDPOINTS.DOCUMENTS.BASE, {
        params,
      });
      return data;
    },
  });
}

export function useDocument(id: string) {
  return useQuery<DocumentRequest>({
    queryKey: ["documents", id],
    queryFn: async () => {
      const { data } = await apiClient.get(API_ENDPOINTS.DOCUMENTS.BY_ID(id));
      return data.data;
    },
    enabled: !!id,
  });
}

export function useDocumentStats() {
  return useQuery<DocumentStats>({
    queryKey: ["documents", "stats"],
    queryFn: async () => {
      const { data } = await apiClient.get(API_ENDPOINTS.DOCUMENTS.STATS);
      return data.data;
    },
  });
}

export function useDocumentTypes() {
  return useQuery<Array<{ id: string; name: string; fee: number }>>({
    queryKey: ["documents", "types"],
    queryFn: async () => {
      const { data } = await apiClient.get(API_ENDPOINTS.DOCUMENTS.TYPES);
      return data.data;
    },
  });
}

export function useCreateDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      type: string;
      residentId: string;
      purpose: string;
      remarks?: string;
    }) => {
      const { data } = await apiClient.post(API_ENDPOINTS.DOCUMENTS.BASE, payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast.success("Document request submitted successfully");
    },
    onError: (error: Error & { response?: { data?: { message?: string } } }) => {
      toast.error("Failed to create document request", {
        description: error.response?.data?.message || "Please try again",
      });
    },
  });
}

export function useUpdateDocumentStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      status,
      remarks,
    }: {
      id: string;
      status: string;
      remarks?: string;
    }) => {
      const { data } = await apiClient.patch(API_ENDPOINTS.DOCUMENTS.BY_ID(id), {
        status,
        remarks,
      });
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast.success("Document status updated");
    },
    onError: (error: Error & { response?: { data?: { message?: string } } }) => {
      toast.error("Failed to update status", {
        description: error.response?.data?.message || "Please try again",
      });
    },
  });
}

export function useReleaseDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, orNumber }: { id: string; orNumber: string }) => {
      const { data } = await apiClient.post(API_ENDPOINTS.DOCUMENTS.RELEASE(id), {
        orNumber,
      });
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast.success("Document released successfully");
    },
    onError: (error: Error & { response?: { data?: { message?: string } } }) => {
      toast.error("Failed to release document", {
        description: error.response?.data?.message || "Please try again",
      });
    },
  });
}
