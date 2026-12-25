import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface UiState {
  search: string;
  showSearch: boolean;
}

const initialState: UiState = {
  search: '',
  showSearch: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload;
    },
    setShowSearch: (state, action: PayloadAction<boolean>) => {
      state.showSearch = action.payload;
    },
  },
});

export const { setSearch, setShowSearch } = uiSlice.actions;
export default uiSlice.reducer;
