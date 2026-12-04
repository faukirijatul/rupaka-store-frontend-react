import { useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "react-toastify";

import { ShopContext, type ShopContextValue } from "./ShopContext";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { bulkAddToCart, getCart } from "../redux/slices/cartSlice";
import type { BulkCartItemInput, CartItem } from "../types";

const loadLocalCart = (): CartItem[] => {
  try {
    const stored = localStorage.getItem("cartItems");
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
};

interface ShopeContextProviderProps {
  children: ReactNode;
}

export const ShopeContextProvider = ({
  children,
}: ShopeContextProviderProps) => {
  const currency = "Rp.";
  const deliveryFee = 10000;
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const { user } = useAppSelector((state) => state.user);
  const { items: cartData } = useAppSelector((state) => state.cart);
  const dispatch = useAppDispatch();

  useEffect(() => {
    const syncCartWithServer = async () => {
      if (!user) return;

      const localCart = loadLocalCart();

      if (localCart.length > 0) {
        // Transform local cart items to match server expected format
        const productsToSync: BulkCartItemInput[] = localCart.map((item) => ({
          productId: item.product._id,
          name: item.product.name,
          size: item.size,
          quantity: item.quantity,
        }));

        try {
          const result = await dispatch(bulkAddToCart(productsToSync));
          if (bulkAddToCart.fulfilled.match(result)) {
            toast.success("Local cart synced with server");
          } else {
            toast.error("Failed to sync cart");
          }
        } catch {
          toast.error("Failed to sync cart");
        }
      }

      dispatch(getCart());
    };

    syncCartWithServer();
  }, [user, dispatch]);

  const getAmount = () =>
    cartData.reduce((total, product) => {
      const price = product.product.price;
      return total + price * product.quantity;
    }, 0);

  const value = useMemo<ShopContextValue>(
    () => ({
      currency,
      deliveryFee,
      search,
      setSearch,
      showSearch,
      setShowSearch,
      cartData,
      getAmount,
    }),
    [currency, deliveryFee, search, showSearch, cartData]
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
};
