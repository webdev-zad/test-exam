"use client";

import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api/axios.config";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

interface DashboardStats {
  totalResidents: number;
  pendingDocuments: number;
  todayCollection: number;
  openBlotters: number;
}

interface Activity {
  id: string;
  type: "document" | "resident" | "blotter" | "cashier";
  action: string;
  description: string;
  timestamp: string;
  status?: string;
}

interface PopulationData {
  ageGroup: string;
  male: number;
  female: number;
}

interface DocumentsData {
  month: string;
  requests: number;
  released: number;
}

export function useDashboardStats() {
  return useQuery<DashboardStats>({
    queryKey: ["dashboard", "stats"],
    queryFn: async () => {
      const { data } = await apiClient.get(API_ENDPOINTS.DASHBOARD.STATS);
      return data.data;
    },
  });
}

export function useRecentActivity() {
  return useQuery<Activity[]>({
    queryKey: ["dashboard", "recent-activity"],
    queryFn: async () => {
      const { data } = await apiClient.get(API_ENDPOINTS.DASHBOARD.RECENT_ACTIVITY);
      return data.data;
    },
  });
}

export function usePopulationChart() {
  return useQuery<PopulationData[]>({
    queryKey: ["dashboard", "population-chart"],
    queryFn: async () => {
      const { data } = await apiClient.get(API_ENDPOINTS.DASHBOARD.POPULATION_CHART);
      return data.data;
    },
  });
}

export function useDocumentsChart() {
  return useQuery<DocumentsData[]>({
    queryKey: ["dashboard", "documents-chart"],
    queryFn: async () => {
      const { data } = await apiClient.get(API_ENDPOINTS.DASHBOARD.DOCUMENTS_CHART);
      return data.data;
    },
  });
}
