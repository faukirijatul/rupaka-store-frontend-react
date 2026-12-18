import { useEffect } from "react";
import { Provider } from "react-redux";
import { Bounce, ToastContainer } from "react-toastify";
import type { ReactNode } from "react";

import { App } from "../App";
import { ShopeContextProvider } from "../context/ShopContextProvider";
import { restoreLocalCart } from "../redux/slices/cartSlice";
import type { AppStore } from "../redux/store";

const RestoreCart = ({ store }: { store: AppStore }) => {
  useEffect(() => {
    store.dispatch(restoreLocalCart());
  }, [store]);
  return null;
};

export function Storefront({
  store,
  restoreCart,
  children,
}: {
  store: AppStore;
  restoreCart: boolean;
  children: ReactNode;
}) {
  return (
    <Provider store={store}>
      {restoreCart && <RestoreCart store={store} />}
      {children}
    </Provider>
  );
}

export const StorefrontContent = () => (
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
);


