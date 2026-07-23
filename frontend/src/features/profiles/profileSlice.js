import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import apiClient from "../../api/client";

const ACTIVE_PROFILE_KEY = "activeProfileId";

// load all profiles
export const fetchProfiles = createAsyncThunk(
  "profiles/fetchProfiles",
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.get("/profiles");
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch profiles",
      );
    }
  },
);

// add a new profile
export const createProfile = createAsyncThunk(
  "profiles/createProfile",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await apiClient.post("/profiles", payload);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create profile",
      );
    }
  },
);

// update profile fields (e.g. timezone)
export const updateProfile = createAsyncThunk(
  "profiles/updateProfile",
  async ({ id, ...payload }, { rejectWithValue }) => {
    try {
      const response = await apiClient.patch(`/profiles/${id}`, payload);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update profile",
      );
    }
  },
);

const initialState = {
  items: [],
  activeProfileId: localStorage.getItem(ACTIVE_PROFILE_KEY) || null,
  loading: false,
  error: null,
};

const profileSlice = createSlice({
  name: "profiles",
  initialState,
  reducers: {
    setActiveProfileId: (state, action) => {
      state.activeProfileId = action.payload;
      if (action.payload)
        localStorage.setItem(ACTIVE_PROFILE_KEY, action.payload);
      else localStorage.removeItem(ACTIVE_PROFILE_KEY);
    },
    clearProfileError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfiles.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProfiles.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;

        const stillExists = action.payload.some(
          (profile) => profile._id === state.activeProfileId,
        );

        if (!stillExists && action.payload.length > 0) {
          state.activeProfileId = action.payload[0]._id;
          localStorage.setItem(ACTIVE_PROFILE_KEY, action.payload[0]._id);
        }

        if (action.payload.length === 0) {
          state.activeProfileId = null;
          localStorage.removeItem(ACTIVE_PROFILE_KEY);
        }
      })
      .addCase(fetchProfiles.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.items.unshift(action.payload);
        state.activeProfileId = action.payload._id;
        localStorage.setItem(ACTIVE_PROFILE_KEY, action.payload._id);
      })
      .addCase(createProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.items.findIndex(
          (profile) => profile._id === action.payload._id,
        );
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setActiveProfileId, clearProfileError } = profileSlice.actions;

export const selectProfiles = (state) => state.profiles.items;
export const selectActiveProfileId = (state) => state.profiles.activeProfileId;
export const selectActiveProfile = (state) =>
  state.profiles.items.find(
    (profile) => profile._id === state.profiles.activeProfileId,
  ) || null;
export const selectProfilesLoading = (state) => state.profiles.loading;
export const selectProfilesError = (state) => state.profiles.error;

export default profileSlice.reducer;
