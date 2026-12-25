import { useEffect, useMemo, useState } from 'react';
import { IoSearchOutline } from 'react-icons/io5';
import { IoMdClose } from 'react-icons/io';
import { useLocation, useNavigate } from 'react-router-dom';

import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setSearch, setShowSearch } from '@/redux/slices/uiSlice';

export function SearchBar() {
  const dispatch = useAppDispatch();
  const showSearch = useAppSelector((state) => state.ui.showSearch);
  const reduxSearch = useAppSelector((state) => state.ui.search);
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);

  const [localSearch, setLocalSearch] = useState(reduxSearch || '');

  useEffect(() => {
    const searchFromUrl = searchParams.get('search') || '';
    if (searchFromUrl !== reduxSearch) {
      dispatch(setSearch(searchFromUrl));
      setLocalSearch(searchFromUrl);
    }
  }, [searchParams, reduxSearch, dispatch]);

  const handleSearchChange = (value: string) => {
    setLocalSearch(value);
  };

  const handleSearch = () => {
    const trimmedSearch = localSearch.trim();
    if (trimmedSearch) {
      dispatch(setSearch(trimmedSearch));

      if (!location.pathname.includes('/collection')) {
        navigate(`/collection?search=${encodeURIComponent(trimmedSearch)}`);
        return;
      }

      const params = new URLSearchParams(location.search);
      params.set('search', trimmedSearch);
      navigate(`${location.pathname}?${params.toString()}`, { replace: true });
    }
  };

  const handleClear = () => {
    dispatch(setShowSearch(false));
    setLocalSearch('');
    dispatch(setSearch(''));

    const params = new URLSearchParams(location.search);
    params.delete('search');
    if (location.pathname.includes('/collection')) {
      navigate(`${location.pathname}?${params.toString()}`, { replace: true });
    }
  };

  if (!showSearch) return null;

  return (
    <div className="flex items-center justify-center border-t border-b bg-gray-50 text-center py-3">
      <div className="inline-flex items-center justify-center border border-gray-400 px-5 py-2 mx-3 rounded-full w-3/4 sm:w-1/2">
        <input
          type="text"
          placeholder="Search"
          className="flex-1 outline-none bg-inherit text-sm"
          value={localSearch}
          onChange={(e) => handleSearchChange(e.target.value)}
          onKeyUp={(e) => {
            if (e.key === 'Enter') {
              handleSearch();
            }
          }}
        />
        <IoSearchOutline className="text-2xl cursor-pointer" onClick={handleSearch} />
      </div>
      <IoMdClose className="text-2xl cursor-pointer" onClick={handleClear} />
    </div>
  );
}
