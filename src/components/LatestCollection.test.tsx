import { render, screen, waitFor } from "@testing-library/react";
import axios from "axios";
import { MemoryRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { describe, expect, it, vi } from "vitest";

import { LatestCollection } from "./LatestCollection";
import { ShopContext, type ShopContextValue } from "../context/ShopContext";
import store from "../redux/store";

vi.mock("axios");

const mockedGet = vi.mocked(axios.get);

const shopContextValue: ShopContextValue = {
  currency: "Rp",
  deliveryFee: 20000,
  search: "",
  setSearch: vi.fn(),
  showSearch: false,
  setShowSearch: vi.fn(),
  cartData: [],
  getAmount: () => 0,
};

const renderLatestCollection = () =>
  render(
    <Provider store={store}>
      <ShopContext.Provider value={shopContextValue}>
        <MemoryRouter>
          <LatestCollection />
        </MemoryRouter>
      </ShopContext.Provider>
    </Provider>
  );

describe("LatestCollection", () => {
  it("renders the empty state when the API omits the products array", async () => {
    mockedGet.mockResolvedValueOnce({ data: {} });

    renderLatestCollection();

    await waitFor(() =>
      expect(
        screen.getByText(/No products available at the moment/i)
      ).toBeInTheDocument()
    );
  });

  it("renders the empty state instead of crashing when the request fails", async () => {
    mockedGet.mockRejectedValueOnce(new Error("Network Error"));

    renderLatestCollection();

    await waitFor(() =>
      expect(
        screen.getByText(/No products available at the moment/i)
      ).toBeInTheDocument()
    );
  });

  it("renders a product card when products are returned", async () => {
    mockedGet.mockResolvedValueOnce({
      data: {
        products: [
          {
            _id: "p1",
            name: "Kaos Katun",
            description: "Katun",
            price: 150000,
            image: [
              {
                public_id: "rupaka/products/p1",
                url: "https://res.cloudinary.com/demo/image/upload/v1/rupaka/products/p1.png",
              },
            ],
            category: "Men",
            subCategory: "Topwear",
            sizes: [{ size: "L", quantity: 4 }],
            sold: 2,
          },
        ],
      },
    });

    renderLatestCollection();

    expect(await screen.findByText("Kaos Katun")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Kaos Katun/i })).toHaveAttribute(
      "href",
      "/product/p1"
    );
    expect(
      screen.queryByText(/No products available at the moment/i)
    ).not.toBeInTheDocument();
  });
});
