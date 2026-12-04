import { Outlet } from "react-router-dom";

import Navbar from "../../../components/Navbar";
import SearchBar from "../../../components/SearchBar";
import Footer from "../../../components/Footer";
import SeoManager from "../../../components/SeoManager";

const Layout = () => {
  return (
    <div className="px-4 sm:px-[5vm] md:px-[7vw] lg:px-[9vw]">
      <SeoManager />
      <Navbar />
      <SearchBar />
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
