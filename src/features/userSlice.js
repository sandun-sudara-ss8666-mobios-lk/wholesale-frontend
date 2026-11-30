import { createSlice } from "@reduxjs/toolkit";

const initialState = {

  user: null,
  userEmail:null,
  OTP: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser(state, action) {
      const { user,
        // token
      } = action.payload;
      state.user = user;
      // state.token = token;
    },
    setEmailDetails(state, action){
      state.userEmail = {
        ...state.userEmail,
        ...action.payload
      } 
    }
    ,
    clearEmailDetails(state){
      state.userEmail = null;
    }
    ,
    clearUser(state) {
      state.user = null;
      // state.token = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase("LOGOUT", (state) => {
      state.user = null;
      state.userEmail = null;
      state.OTP = null;
    });
  },
});

export const {setEmailDetails, setUser, clearUser } = authSlice.actions;
export default authSlice.reducer;
