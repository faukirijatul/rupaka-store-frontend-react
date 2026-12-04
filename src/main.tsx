import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Bounce, ToastContainer } from "react-toastify";
import { Provider } from "react-redux";

import "./index.css";
import App from "./App";
import { ShopeContextProvider } from "./context/ShopeContextProvider";
import store from "./redux/store";

// Warm up the API connection as early as possible so the first product
// request does not pay for DNS + TLS negotiation.
const apiUrl = import.meta.env.VITE_API_URL as string | undefined;

if (apiUrl) {
  try {
    const { origin } = new URL(apiUrl, window.location.origin);

    if (origin !== window.location.origin) {
      const preconnect = document.createElement("link");
      preconnect.rel = "preconnect";
      preconnect.href = origin;
      preconnect.crossOrigin = "";
      document.head.appendChild(preconnect);
    }
  } catch {
    // Ignore malformed API URLs; requests will still work without the hint.
  }
}

const container = document.getElementById("root");

if (!container) {
  throw new Error("Root element not found");
}

createRoot(container).render(
  <Provider store={store}>
    <BrowserRouter>
      <ShopeContextProvider>
        <App />
        <ToastContainer
          position="bottom-right"
          autoClose={5000}
          hideProgressBar={false}
          theme="light"
          transition={Bounce}
        />
      </ShopeContextProvider>
    </BrowserRouter>
  </Provider>
);
