import axios from "axios";
import { describe, expect, it } from "vitest";

import { getErrorMessage } from "./apiError";

describe("getErrorMessage", () => {
  it("prefers the message returned by the API", () => {
    const error = new axios.AxiosError(
      "Request failed with status code 400",
      "ERR_BAD_REQUEST",
      undefined,
      undefined,
      {
        data: { message: "Product not found" },
        status: 404,
        statusText: "Not Found",
        headers: {},
        config: { headers: {} as never },
      }
    );

    expect(getErrorMessage(error, "Fallback message")).toBe(
      "Product not found"
    );
  });

  it("falls back to the axios error message when the response has no message", () => {
    const error = new axios.AxiosError("Network Error", "ERR_NETWORK");

    expect(getErrorMessage(error, "Fallback message")).toBe("Network Error");
  });

  it("returns the message of a plain Error", () => {
    expect(getErrorMessage(new Error("Something broke"), "Fallback")).toBe(
      "Something broke"
    );
  });

  it("returns the provided fallback for unknown values", () => {
    expect(getErrorMessage("nope", "Fallback message")).toBe(
      "Fallback message"
    );
    expect(getErrorMessage(undefined, "Fallback message")).toBe(
      "Fallback message"
    );
  });
});
