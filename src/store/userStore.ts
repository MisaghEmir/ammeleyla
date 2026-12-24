import { create } from "zustand";

export interface User {
  _id?: string;
  id?: string;
  name: string;
  phone: string;
  email?: string;
  role?: "USER" | "ADMIN";
  [key: string]: unknown;
}

export interface Address {
  _id: string;
  user: string;
  title: string;
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
  plaque?: string;
  unit?: string;
  description?: string;
  isDefault: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface UserStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  addresses: Address[];

  setAuth: (token: string, user: User) => void;
  setUser: (user: User | null) => void;
  initializeAuth: () => void;
  logout: () => void;

  setAddresses: (addresses: Address[]) => void;
  addAddress: (address: Address) => void;
  updateAddress: (address: Address) => void;
  removeAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
}

export const useUserStore = create<UserStore>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  addresses: [],

  setAuth: (token, user) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("accessToken", token);
      localStorage.setItem("user", JSON.stringify(user));
    }

    set({
      token,
      user,
      isAuthenticated: true,
      isLoading: false,
    });
  },

  setUser: (user) => {
    if (typeof window !== "undefined") {
      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
      } else {
        localStorage.removeItem("user");
      }
    }

    set({
      user,
      isAuthenticated: !!user,
    });
  },

  initializeAuth: () => {
    if (typeof window === "undefined") return;

    const token = localStorage.getItem("accessToken");
    const savedUser = localStorage.getItem("user");

    if (!token || !savedUser) {
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        addresses: [],
      });
      return;
    }

    try {
      const user = JSON.parse(savedUser) as User;

      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");

      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        addresses: [],
      });
    }
  },

  logout: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("auth-changed"));
    }

    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      addresses: [],
    });
  },

  setAddresses: (addresses) => set({ addresses }),

  addAddress: (address) =>
    set((state) => ({
      addresses: address.isDefault
        ? [
            address,
            ...state.addresses.map((item) => ({
              ...item,
              isDefault: false,
            })),
          ]
        : [address, ...state.addresses],
    })),

  updateAddress: (address) =>
    set((state) => ({
      addresses: state.addresses.map((item) => {
        if (address.isDefault) {
          return item._id === address._id
            ? address
            : { ...item, isDefault: false };
        }

        return item._id === address._id ? address : item;
      }),
    })),

  removeAddress: (id) =>
    set((state) => ({
      addresses: state.addresses.filter((item) => item._id !== id),
    })),

  setDefaultAddress: (id) =>
    set((state) => ({
      addresses: state.addresses.map((item) => ({
        ...item,
        isDefault: item._id === id,
      })),
    })),
}));