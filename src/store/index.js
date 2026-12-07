import { configureStore } from "@reduxjs/toolkit";
import monitorConfigReducer from "./slices/monitorConfigSlice";

export const store = configureStore({
  reducer: {
    monitorConfig: monitorConfigReducer,
  },
});
