// store.js
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './auth/authSlice';
import userReducer from './auth/userSlice';
import gamificationReducer from './gamification/gamificationSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    user: userReducer,
    gamification: gamificationReducer,
  },
});

export default store;
