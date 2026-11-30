import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  searchSlug: "",
  categoryId: null,
};

const searchSlice = createSlice({
  name: "search",
  initialState,
  reducers: {
    setSearchSlug: (state, action) => {
      state.searchSlug = action.payload;
    },
    setCategoryId: (state, action) => {
      state.categoryId = action.payload;
    },
    setSearch: (state, action) => {
      state.searchSlug = action.payload.searchSlug;
      state.categoryId = action.payload.categoryId;
    },
  },
});

export const { setSearchSlug, setCategoryId, setSearch } = searchSlice.actions;
export default searchSlice.reducer;
