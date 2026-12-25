import { useState } from 'react';
import { IoIosMenu } from 'react-icons/io';
import { IoCartOutline, IoSearchOutline } from 'react-icons/io5';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { CiUser } from 'react-icons/ci';

import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setSearch, setShowSearch } from '@/redux/slices/uiSlice';
import { logoutUser } from '@/redux/slices/userSlice';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/collection', label: 'Collection' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
] as const;

const desktopLinkClass = ({ isActive }: { isActive: boolean }) =>
  `relative text-sm md:text-base font-medium hover:text-blue-600 transition duration-300 ${
    isActive ? 'text-blue-600' : ''
  }`;

const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
  `text-lg font-medium ${isActive ? 'text-blue-600' : 'text-gray-700 hover:text-blue-600'} transition duration-300`;

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const dispatch = useAppDispatch();
  const { user, logoutLoading } = useAppSelector((state) => state.user);
  const cartData = useAppSelector((state) => state.cart.items);
  const showSearch = useAppSelector((state) => state.ui.showSearch);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const cartCount = cartData.reduce((acc, curr) => acc + curr.quantity, 0);

  const handleLogout = () => {
    dispatch(logoutUser());
  };

  return (
    <div className="flex items-center justify-between py-5 font-medium">
      <Link to="/" className="flex items-center">
        <Logo markClassName="h-9 w-9 md:h-10 md:w-10" textClassName="text-2xl md:text-3xl font-bold" />
      </Link>

      <ul className="hidden sm:flex gap-6 md:gap-8 text-gray-600">
        {navLinks.map((link) => (
          <li key={link.to}>
            <NavLink to={link.to} className={desktopLinkClass}>
              {link.label}
              <span className="absolute -bottom-1 left-0 w-0 h-[2px] bg-blue-600 transition-all duration-300 hover:w-full"></span>
            </NavLink>
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-4 md:gap-6">
        <button
          type="button"
          aria-label="Toggle search"
          className="text-gray-600 hover:text-gray-900 transition duration-300"
          onClick={() => {
            dispatch(setShowSearch(!showSearch));
            dispatch(setSearch(''));
          }}
        >
          <IoSearchOutline className="text-xl md:text-2xl" />
        </button>

        <Link to="/cart" aria-label="Shopping cart" className="relative group">
          <IoCartOutline className="text-xl md:text-2xl text-gray-600 group-hover:text-gray-900 transition duration-300" />
          <span className="absolute leading-4 bottom-[-5px] right-[-5px] text-[8px] bg-gray-800 text-white text-center aspect-square w-4 rounded-full">
            {cartCount || 0}
          </span>
        </Link>

        {!user ? (
          <Button asChild size="sm" className="rounded-full px-4 md:px-6 text-xs md:text-sm">
            <Link to={`/login?redirect=${pathname}`}>Login</Link>
          </Button>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition duration-300 focus:outline-none"
              >
                <CiUser className="text-xl md:text-2xl" />
                <span className="hidden sm:block text-sm md:text-base font-medium">
                  Hi, {user.name?.split(' ')[0] ?? 'User'}
                </span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => navigate('/profile')}>Profile</DropdownMenuItem>
              {user.role === 'admin' ? (
                <DropdownMenuItem onSelect={() => navigate('/admin/orders')}>Admin Panel</DropdownMenuItem>
              ) : (
                <DropdownMenuItem onSelect={() => navigate('/orders')}>Orders</DropdownMenuItem>
              )}
              <DropdownMenuItem onSelect={handleLogout} disabled={logoutLoading}>
                {logoutLoading ? 'Loading...' : 'Logout'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              aria-label="Open navigation menu"
              className="sm:hidden text-gray-600 hover:text-blue-600 transition duration-300"
            >
              <IoIosMenu className="text-2xl" />
            </button>
          </SheetTrigger>
          <SheetContent side="right" className="flex flex-col">
            <SheetTitle className="mb-8">Menu</SheetTitle>
            <nav className="flex flex-col gap-6">
              {navLinks.map((link) => (
                <NavLink key={link.to} to={link.to} className={mobileLinkClass} onClick={() => setMenuOpen(false)}>
                  {link.label}
                </NavLink>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}
