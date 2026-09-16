// authSlice.js
import { createSlice } from '@reduxjs/toolkit';
// import * as services from '../../request/auth'
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    isAuthenticated: false,
    // other auth-related state
  },
  reducers: {
    userRegistered: (state, action) => {
      // handle user registration and update state
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    // other reducers
  },

  extraReducers: (builder) => {
    builder
    .addCase(fetchRegistrationsAsync.pending, (state) => {
      state.status = 'loading';
    })
    .addCase(fetchRegistrationsAsync.fulfilled, (state, action) => {
      state.status = 'idle';
      state.todos = action.payload;
    })
  }
});

export const { userRegistered } = authSlice.actions;
export default authSlice.reducer;
