"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import apiClient from "@/lib/api/axios.config";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

export interface OfficialReceipt {
  id: string;
  orNumber: string;
  payerName: string;
  payerAddress?: string;
  amount: number;
  purpose: string;
  documentType?: string;
  paymentMethod: "CASH" | "CHECK" | "GCASH" | "OTHER";
  issuedBy: string;
  issuedDate: string;
  createdAt: string;
}

export interface Fee {
  id: string;
  name: string;
  documentType: string;
  amount: number;
  isActive: boolean;
}

interface CashierParams {
  page?: number;
  limit?: number;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}

interface ReceiptsResponse {
  data: OfficialReceipt[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface CollectionReport {
  totalCollection: number;
  totalReceipts: number;
  byPurpose: Array<{ purpose: string; amount: number; count: number }>;
  daily: Array<{ date: string; amount: number; count: number }>;
}

export function useReceipts(params: CashierParams = {}) {
  return useQuery<ReceiptsResponse>({
    queryKey: ["cashier", "receipts", params],
    queryFn: async () => {
      const { data } = await apiClient.get(API_ENDPOINTS.CASHIER.RECEIPTS, {
        params,
      });
      return data;
    },
  });
}

export function useTodayCollections() {
  return useQuery<{
    totalAmount: number;
    totalReceipts: number;
    receipts: OfficialReceipt[];
  }>({
    queryKey: ["cashier", "today"],
    queryFn: async () => {
      const { data } = await apiClient.get(API_ENDPOINTS.CASHIER.DAILY_REPORT);
      return data.data;
    },
  });
}

export function useCollectionReport(params: { dateFrom: string; dateTo: string }) {
  return useQuery<CollectionReport>({
    queryKey: ["cashier", "report", params],
    queryFn: async () => {
      const { data } = await apiClient.get(API_ENDPOINTS.CASHIER.REPORT, {
        params,
      });
      return data.data;
    },
    enabled: !!params.dateFrom && !!params.dateTo,
  });
}

export function useFees() {
  return useQuery<Fee[]>({
    queryKey: ["cashier", "fees"],
    queryFn: async () => {
      const { data } = await apiClient.get(API_ENDPOINTS.CASHIER.FEES);
      return data.data;
    },
  });
}

export function useCreateReceipt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      payerName: string;
      payerAddress?: string;
      amount: number;
      purpose: string;
      documentType?: string;
      paymentMethod: string;
    }) => {
      const { data } = await apiClient.post(API_ENDPOINTS.CASHIER.RECEIPTS, payload);
      return data.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["cashier"] });
      toast.success(`Official Receipt ${data.orNumber} created`);
    },
    onError: (error: Error & { response?: { data?: { message?: string } } }) => {
      toast.error("Failed to create receipt", {
        description: error.response?.data?.message || "Please try again",
      });
    },
  });
}

export function useUpdateFee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }: Fee) => {
      const { data } = await apiClient.put(API_ENDPOINTS.CASHIER.FEE_BY_ID(id), payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cashier", "fees"] });
      toast.success("Fee configuration updated");
    },
    onError: (error: Error & { response?: { data?: { message?: string } } }) => {
      toast.error("Failed to update fee", {
        description: error.response?.data?.message || "Please try again",
      });
    },
  });
}
