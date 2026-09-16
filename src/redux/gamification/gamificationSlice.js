import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import * as services from '../../request/user/gamification.service';

const initialState = {
  loading: false,
  leaderboard: [],
  rewards: [],
  error: null,
};

export const fetchLeaderboardAsync = createAsyncThunk('gamification/leaderboard', async () => {
  return await services.fetchLeaderboard();
});

export const fetchRewardsAsync = createAsyncThunk('gamification/rewards', async () => {
  return await services.fetchRewardsStore();
});

export const redeemRewardAsync = createAsyncThunk('gamification/redeem', async (data) => {
  return await services.redeemReward(data.reward_id, data.shipping_address);
});

const gamificationSlice = createSlice({
  name: 'gamification',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchLeaderboardAsync.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchLeaderboardAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.leaderboard = action.payload?.data || [];
      })
      .addCase(fetchLeaderboardAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchRewardsAsync.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchRewardsAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.rewards = action.payload?.data || [];
      })
      .addCase(fetchRewardsAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(redeemRewardAsync.pending, (state) => {
        state.loading = true;
      })
      .addCase(redeemRewardAsync.fulfilled, (state, action) => {
        state.loading = false;
      })
      .addCase(redeemRewardAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export default gamificationSlice.reducer;
