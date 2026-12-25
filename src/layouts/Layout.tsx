import { Outlet } from 'react-router-dom';

import { Navbar } from '@/components/layout/Navbar';
import { SearchBar } from '@/components/layout/SearchBar';
import { Footer } from '@/components/layout/Footer';
import { SeoManager } from '@/components/layout/SeoManager';

export function Layout() {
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
}
