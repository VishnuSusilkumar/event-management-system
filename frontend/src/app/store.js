import { configureStore } from "@reduxjs/toolkit";
import profileReducer from "../features/profiles/profileSlice";
import eventReducer from "../features/events/eventSlice";

const store = configureStore({
  reducer: {
    profiles: profileReducer,
    events: eventReducer,
  },
});

export default store;
