// authReducer.js
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import * as services from '../../request/events'

// Define the initial state
const initialState = {
    userLoading: false,
    userError: null,
    action:'',
    bannerloading:false,
  };
  
  const eventSlice = createSlice({
    name: 'events',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchEventAsync.pending, (state) => {
                state.action = 'fetchEvent';
                state.userLoading = true;
            })
            .addCase(fetchEventAsync.fulfilled, (state, action) => {
                state.action = 'fetchEvent';
                state.userLoading = false;
                // Handle your data here, e.g., state.events = action.payload;
            })
            .addCase(fetchEventAsync.rejected, (state, action) => {
                state.action = 'fetchEvent';
                state.userLoading = false;
                state.userError = action.error.message;
            })
            
            .addCase(fetchEventDetailsAsync.pending, (state) => {
                state.action = 'fetchEventDetails';
                state.userLoading = true;
            })
            .addCase(fetchEventDetailsAsync.fulfilled, (state, action) => {
                state.action = 'fetchEventDetails';
                state.userLoading = false;
                // Handle your data here, e.g., state.events = action.payload;
            })
            .addCase(fetchEventDetailsAsync.rejected, (state, action) => {
                state.action = 'fetchEventDetails';
                state.userLoading = false;
                state.userError = action.error.message;
            })
            
            // fetch the requested event status
            .addCase(fetchEventHistoryAsync.pending, (state) => {
                state.action = 'fetchEventHistory';
                state.userLoading = true;
            })
            .addCase(fetchEventHistoryAsync.fulfilled, (state, action) => {
                state.action = 'fetchEventHistory';
                state.userLoading = false;
                // Handle your data here, e.g., state.events = action.payload;
            })
            .addCase(fetchEventHistoryAsync.rejected, (state, action) => {
                state.action = 'fetchEventHistory';
                state.userLoading = false;
                state.userError = action.error.message;
            })

            // fetch the availability event status
            .addCase(fetchAvailabilityAsync.pending, (state) => {
                state.action = 'fetchAvailabilityHistory';
                state.userLoading = true;
            })
            .addCase(fetchAvailabilityAsync.fulfilled, (state, action) => {
                state.action = 'fetchAvailabilityHistory';
                state.userLoading = false;
            })
            .addCase(fetchAvailabilityAsync.rejected, (state, action) => {
                state.action = 'fetchAvailabilityHistory';
                state.userLoading = false;
                state.userError = action.error.message;
            })
            
            // add availability
            .addCase(addAvailabilityAsync.pending, (state) => {
                state.action = 'addAvailability';
                state.userLoading = true;
            })
            .addCase(addAvailabilityAsync.fulfilled, (state, action) => {
                state.action = 'addAvailability';
                state.userLoading = false;
                // Handle your data here, e.g., state.events = action.payload;
            })
            .addCase(addAvailabilityAsync.rejected, (state, action) => {
                state.action = 'addAvailability';
                state.userLoading = false;
                state.userError = action.error.message;
            })

            // update the event status
            .addCase(updateEventRequestAsync.pending, (state) => {
                state.action = 'updateEventStatus';
                state.userLoading = true;
            })
            .addCase(updateEventRequestAsync.fulfilled, (state, action) => {
                state.action = 'updateEventStatus';
                state.userLoading = false;
                // Handle your data here, e.g., state.events = action.payload;
            })
            .addCase(updateEventRequestAsync.rejected, (state, action) => {
                state.action = 'updateEventStatus';
                state.userLoading = false;
                state.userError = action.error.message;
            })

            // delete the event availability
            .addCase(deleteEventAvailabilityAsync.pending, (state) => {
                state.action = 'deleteEventAvailability';
                state.userLoading = true;
            })
            .addCase(deleteEventAvailabilityAsync.fulfilled, (state, action) => {
                state.action = 'deleteEventAvailability';
                state.userLoading = false;
                // Handle your data here, e.g., state.events = action.payload;
            })
            .addCase(deleteEventAvailabilityAsync.rejected, (state, action) => {
                state.action = 'deleteEventAvailability';
                state.userLoading = false;
                state.userError = action.error.message;
            });
    }
});

// createAsyncThunk
export const fetchEventAsync = createAsyncThunk('events/requested', async (data) => {
    return await services.fetchEvents(data);
});

export const fetchEventHistoryAsync = createAsyncThunk('events/history', async (data) => {
    return await services.fetchEventsHistory(data);
});

export const fetchEventDetailsAsync = createAsyncThunk('events/event-details', async (data) => {
    return await services.eventDetails(data);
});

export const fetchAvailabilityAsync = createAsyncThunk('events/fetch-availability', async (data) => {
    return await services.fetchAvailability(data);
});

export const addAvailabilityAsync = createAsyncThunk('events/add-availability', async (data) => {
    return await services.addAvailability(data);
});


export const updateEventRequestAsync = createAsyncThunk('events/update-event-requested', async (data) => {
    return await services.updateEventRequest(data);
});

export const deleteEventAvailabilityAsync = createAsyncThunk('events/delete-availability', async (data) => {
    return await services.deleteAvailability(data);
});

export default eventSlice.reducer;
