import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import apiClient from "../../api/client";

// get events for a profile
export const fetchEvents = createAsyncThunk(
  "events/fetchEvents",
  async (profileId, { rejectWithValue }) => {
    try {
      const response = await apiClient.get("/events", {
        params: { profileId },
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch events",
      );
    }
  },
);

// create a new event
export const createEvent = createAsyncThunk(
  "events/createEvent",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await apiClient.post("/events", payload);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create event",
      );
    }
  },
);

// update an existing event
export const updateEvent = createAsyncThunk(
  "events/updateEvent",
  async ({ id, ...payload }, { rejectWithValue }) => {
    try {
      const response = await apiClient.patch(`/events/${id}`, payload);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update event",
      );
    }
  },
);

// load change history for one event
export const fetchEventLogs = createAsyncThunk(
  "events/fetchEventLogs",
  async (eventId, { rejectWithValue }) => {
    try {
      const response = await apiClient.get(`/events/${eventId}/logs`);
      return { eventId, logs: response.data.data };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch event logs",
      );
    }
  },
);

const initialState = {
  items: [],
  selectedEventId: null,
  logs: [],
  loading: false,
  logsLoading: false,
  error: null,
  logsError: null,
};

const eventSlice = createSlice({
  name: "events",
  initialState,
  reducers: {
    setSelectedEventId: (state, action) => {
      state.selectedEventId = action.payload;
      if (!action.payload) state.logs = [];
    },
    clearEventError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEvents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEvents.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchEvents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createEvent.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createEvent.fulfilled, (state, action) => {
        state.loading = false;
        state.items.push(action.payload);
        state.items.sort(
          (a, b) =>
            new Date(a.startAt).getTime() - new Date(b.startAt).getTime(),
        );
      })
      .addCase(createEvent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateEvent.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateEvent.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.items.findIndex(
          (event) => event._id === action.payload._id,
        );
        if (index !== -1) state.items[index] = action.payload;
        else state.items.push(action.payload);

        state.items.sort(
          (a, b) =>
            new Date(a.startAt).getTime() - new Date(b.startAt).getTime(),
        );
      })
      .addCase(updateEvent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchEventLogs.pending, (state) => {
        state.logsLoading = true;
        state.logsError = null;
      })
      .addCase(fetchEventLogs.fulfilled, (state, action) => {
        state.logsLoading = false;
        state.logs = action.payload.logs;
        state.selectedEventId = action.payload.eventId;
      })
      .addCase(fetchEventLogs.rejected, (state, action) => {
        state.logsLoading = false;
        state.logsError = action.payload;
      });
  },
});

export const { setSelectedEventId, clearEventError } = eventSlice.actions;

export const selectEvents = (state) => state.events.items;
export const selectSelectedEventId = (state) => state.events.selectedEventId;
export const selectEventLogs = (state) => state.events.logs;
export const selectEventsLoading = (state) => state.events.loading;
export const selectEventsError = (state) => state.events.error;
export const selectLogsLoading = (state) => state.events.logsLoading;
export const selectLogsError = (state) => state.events.logsError;

export default eventSlice.reducer;
