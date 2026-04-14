import apiClient from "@/lib/api/axios.config";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import type { User, Barangay, AuthTokens } from "@/lib/auth/auth.store";

interface LoginResponse {
  user: User;
  tokens: AuthTokens;
  barangay: Barangay;
}

interface RegisterPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  barangayCode: string;
}

export const authService = {
  async login(
    email: string,
    password: string,
    barangayCode: string
  ): Promise<LoginResponse> {
    const { data } = await apiClient.post(API_ENDPOINTS.AUTH.LOGIN, {
      email,
      password,
      barangayCode,
    });
    return data.data;
  },

  async register(payload: RegisterPayload): Promise<LoginResponse> {
    const { data } = await apiClient.post(API_ENDPOINTS.AUTH.REGISTER, payload);
    return data.data;
  },

  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    const { data } = await apiClient.post(API_ENDPOINTS.AUTH.REFRESH, {
      refreshToken,
    });
    return data.data;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
    } catch {
      // Ignore logout errors - clear local state regardless
    }
  },

  async getMe(): Promise<{ user: User; barangay: Barangay }> {
    const { data } = await apiClient.get(API_ENDPOINTS.AUTH.ME);
    return data.data;
  },

  async forgotPassword(email: string): Promise<void> {
    await apiClient.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, { email });
  },

  async resetPassword(token: string, password: string): Promise<void> {
    await apiClient.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, {
      token,
      password,
    });
  },
};
