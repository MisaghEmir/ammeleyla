import type { Address } from "@/store/userStore";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

type ApiResponse<T> = {
  success: boolean;
  message?: string;
} & T;

async function request<T>(
  path: string,
  token: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_URL}/addresses${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok || !data?.success) {
    throw new Error(data?.message || "خطا در ارتباط با سرور");
  }

  return data as T;
}

export type AddressInput = Omit<
  Address,
  "_id" | "user" | "createdAt" | "updatedAt"
>;

export const addressApi = {
  getAll: (token: string) =>
    request<ApiResponse<{ addresses: Address[] }>>("", token),

  create: (token: string, payload: AddressInput) =>
    request<ApiResponse<{ address: Address }>>("", token, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  update: (token: string, id: string, payload: Partial<AddressInput>) =>
    request<ApiResponse<{ address: Address }>>(`/${id}`, token, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  setDefault: (token: string, id: string) =>
    request<ApiResponse<{ address: Address }>>(`/${id}/default`, token, {
      method: "PATCH",
      body: JSON.stringify({}),
    }),

  delete: (token: string, id: string) =>
    request<
      ApiResponse<{
        deletedId: string;
        newDefault: Address | null;
      }>
    >(`/${id}`, token, {
      method: "DELETE",
    }),
};