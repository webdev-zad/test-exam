"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuthStore } from "@/lib/auth/auth.store";
import { authService } from "@/lib/auth/auth.service";

export function useAuth() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, tokens, barangay, isAuthenticated, login, logout, setUser, setBarangay } =
    useAuthStore();

  const meQuery = useQuery({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      const data = await authService.getMe();
      setUser(data.user);
      setBarangay(data.barangay);
      return data;
    },
    enabled: isAuthenticated && !!tokens?.accessToken,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const loginMutation = useMutation({
    mutationFn: ({
      email,
      password,
      barangayCode,
    }: {
      email: string;
      password: string;
      barangayCode: string;
    }) => authService.login(email, password, barangayCode),
    onSuccess: (data) => {
      login(data.user, data.tokens, data.barangay);
      toast.success("Welcome back!", {
        description: `Logged in as ${data.user.firstName} ${data.user.lastName}`,
      });
      router.push("/");
    },
    onError: (error: Error & { response?: { data?: { message?: string } } }) => {
      const message =
        error.response?.data?.message || "Invalid credentials. Please try again.";
      toast.error("Login failed", { description: message });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      logout();
      queryClient.clear();
      router.push("/login");
      toast.success("You have been logged out");
    },
  });

  const handleLogout = useCallback(() => {
    logoutMutation.mutate();
  }, [logoutMutation]);

  return {
    user,
    tokens,
    barangay,
    isAuthenticated,
    isLoading: meQuery.isLoading,
    loginMutation,
    logoutMutation,
    handleLogout,
  };
}
