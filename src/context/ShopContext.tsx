import { createContext, useContext } from "react";
import type { Dispatch, SetStateAction } from "react";

import type { CartItem } from "../types";

export interface ShopContextValue {
  currency: string;
  deliveryFee: number;
  search: string;
  setSearch: Dispatch<SetStateAction<string>>;
  showSearch: boolean;
  setShowSearch: Dispatch<SetStateAction<boolean>>;
  cartData: CartItem[];
  getAmount: () => number;
}

export const ShopContext = createContext<ShopContextValue | undefined>(
  undefined
);

export const useShopContext = (): ShopContextValue => {
  const context = useContext(ShopContext);

  if (!context) {
    throw new Error("useShopContext must be used within a ShopeContextProvider");
  }

  return context;
};
