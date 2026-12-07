import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { Provider as ReduxProvider } from "react-redux";
import { store } from "@/store";
import MonitorConfigView from "@/routes/monitor-config";
import "@/index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ReduxProvider store={store}>
      <MonitorConfigView />
    </ReduxProvider>
  </StrictMode>,
);
