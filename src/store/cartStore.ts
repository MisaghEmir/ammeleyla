
import { create } from "zustand";
import { api } from "@/lib/api";

export type CartItem = {
  _id?: string;
  product: string | { _id: string; name?: string };
  variant?: string | { _id: string };
  quantity: number;
};

type CartStore = {
  items: CartItem[];
  itemCount: number;
  loading: boolean;

  setCart: (items: CartItem[]) => void;
  fetchCart: () => Promise<void>;
  clearCart: () => void;
};

function getItems(response: any): CartItem[] {
  const data = response?.data;

  const items =
    data?.cart?.items ??
    data?.items ??
    data?.data?.cart?.items ??
    data?.data?.items;

  return Array.isArray(items) ? items : [];
}

export const useCartStore = create<CartStore>((set) => ({
  items: [],
  itemCount: 0,
  loading: false,

  setCart: (items) => {
    const safeItems = Array.isArray(items) ? items : [];

    set({
      items: safeItems,
      itemCount: safeItems.reduce(
        (total, item) => total + Math.max(0, Number(item.quantity) || 0),
        0
      ),
    });
  },

  fetchCart: async () => {
    if (typeof window === "undefined") return;

    const token = localStorage.getItem("accessToken");

    if (!token) {
      set({ items: [], itemCount: 0, loading: false });
      return;
    }

    set({ loading: true });

    try {
      const response = await api.get("/cart");
      const items = getItems(response);

      set({
        items,
        itemCount: items.reduce(
          (total, item) =>
            total + Math.max(0, Number(item.quantity) || 0),
          0
        ),
        loading: false,
      });
    } catch (error) {
      console.error("FETCH CART ERROR:", error);
      set({ loading: false });
    }
  },

  clearCart: () => {
    set({
      items: [],
      itemCount: 0,
      loading: false,
    });
  },
}));
