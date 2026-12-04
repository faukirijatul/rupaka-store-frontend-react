import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Node 22+ exposes an experimental `localStorage` global that stays undefined
// unless the process is started with --localstorage-file. When that shadows the
// jsdom implementation, tests that touch storage fail, so point the global back
// at the window implementation.
if (
  typeof globalThis.localStorage === "undefined" &&
  typeof window !== "undefined" &&
  window.localStorage
) {
  Object.defineProperty(globalThis, "localStorage", {
    value: window.localStorage,
    configurable: true,
    writable: true,
  });
}

afterEach(() => {
  cleanup();

  if (typeof globalThis.localStorage !== "undefined") {
    globalThis.localStorage.clear();
  }
});
