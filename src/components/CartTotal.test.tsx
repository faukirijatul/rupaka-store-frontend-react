import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ShopContext, type ShopContextValue } from "../context/ShopContext";
import { CartTotal } from "./CartTotal";

const buildContextValue = (
  overrides: Partial<ShopContextValue> = {}
): ShopContextValue => ({
  currency: "Rp",
  deliveryFee: 20000,
  search: "",
  setSearch: vi.fn(),
  showSearch: false,
  setShowSearch: vi.fn(),
  cartData: [],
  getAmount: () => 0,
  ...overrides,
});

const renderCartTotal = (overrides: Partial<ShopContextValue> = {}) =>
  render(
    <ShopContext.Provider value={buildContextValue(overrides)}>
      <CartTotal />
    </ShopContext.Provider>
  );

describe("CartTotal", () => {
  it("renders the title", () => {
    renderCartTotal();

    expect(screen.getByText(/CART/)).toBeInTheDocument();
    expect(screen.getByText("TOTALS")).toBeInTheDocument();
  });

  it("shows subtotal, shipping fee and total with the given currency", () => {
    renderCartTotal({ getAmount: () => 200000, deliveryFee: 20000 });

    const [subtotal, shipping, total] = screen.getAllByText(/^Rp /);

    expect(subtotal).toHaveTextContent(
      `Rp ${(200000).toLocaleString("id")}`
    );
    expect(shipping).toHaveTextContent(
      `Rp ${(20000).toLocaleString("id")}`
    );
    expect(total).toHaveTextContent(`Rp ${(220000).toLocaleString("id")}`);
  });

  it("defaults the subtotal to zero when the cart is empty", () => {
    renderCartTotal({ getAmount: () => 0, deliveryFee: 15000 });

    const [subtotal, shipping, total] = screen.getAllByText(/^Rp /);

    expect(subtotal).toHaveTextContent("Rp 0");
    expect(shipping).toHaveTextContent(
      `Rp ${(15000).toLocaleString("id")}`
    );
    expect(total).toHaveTextContent(`Rp ${(15000).toLocaleString("id")}`);
  });
});
