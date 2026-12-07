import {
  createAsyncThunk,
  createSlice,
  isAnyOf,
  isPending,
} from "@reduxjs/toolkit";
import { monitorConfigApi } from "./monitorConfigApi";

/**
 * Slice de la tabla monitor_config (configuración de monitores de eventos).
 *
 * El listado es paginado y con búsqueda en el servidor. Los
 * datos los sirve la API principal (/monitor_config), 
 * que a su vez habla con romero-api-observability.
 */

export const MONITOR_ENVIRONMENTS = ["prod", "dev"];
// events: preocupa la laguna; errors: preocupa que llegue un evento (un error).
export const MONITOR_TYPES = [
  { value: "events", label: "Eventos (alerta por laguna)" },
  { value: "errors", label: "Errores (alerta al recibir)" },
];

const errorMessage = (err) => err?.message || "No se pudo completar la solicitud";

// Thunk que rechaza con el mensaje de error, que es lo que muestra la pantalla.
const apiThunk = (name, call) =>
  createAsyncThunk(`monitorConfig/${name}`, async (arg, { rejectWithValue }) => {
    try {
      return await call(arg);
    } catch (err) {
      return rejectWithValue(errorMessage(err));
    }
  });

export const fetchMonitors = apiThunk("fetch", ({ page, limit, search }) =>
  monitorConfigApi.list(page, limit, search),
);
export const createMonitor = apiThunk("create", (monitor) =>
  monitorConfigApi.create(monitor),
);
export const updateMonitor = apiThunk("update", ({ id, changes }) =>
  monitorConfigApi.update(id, changes),
);
export const changeMonitorStatus = apiThunk(
  "changeStatus",
  async ({ id, status, log }) => ({
    id,
    status,
    log: log ?? null,
    ...(await monitorConfigApi.setStatus(id, status, log)),
  }),
);

// Bitácoras y eventos recientes no se guardan en el store: se piden al abrirlos.
export const fetchStatusHistory = apiThunk(
  "statusHistory",
  ({ id, page = 1, limit = 5 }) =>
    monitorConfigApi.statusHistory(id, page, limit),
);
export const fetchRecentEvents = apiThunk("recentEvents", (id) =>
  monitorConfigApi.recentEvents(id),
);

const savingThunks = [createMonitor, updateMonitor, changeMonitorStatus];

const monitorConfigSlice = createSlice({
  name: "monitorConfig",
  initialState: {
    items: [],
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
    loading: false,
    saving: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMonitors.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMonitors.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.items = payload.items;
        state.page = payload.page;
        state.limit = payload.limit;
        state.total = payload.total;
        state.totalPages = Math.max(1, payload.totalPages);
      })
      .addCase(fetchMonitors.rejected, (state, { payload, error }) => {
        state.loading = false;
        state.error = payload || error.message;
      })
      .addCase(updateMonitor.fulfilled, (state, { payload }) => {
        const index = state.items.findIndex((m) => m.id === payload.id);
        if (index !== -1) state.items[index] = payload;
      })
      .addCase(changeMonitorStatus.fulfilled, (state, { payload }) => {
        const item = state.items.find((m) => m.id === payload.id);
        if (!item) return;
        item.status = payload.status;
        item.status_updated_at = new Date().toISOString();
        item.status_updated_by = payload.status_updated_by ?? null;
      })
      .addMatcher(isPending(...savingThunks), (state) => {
        state.saving = true;
      })
      .addMatcher(
        isAnyOf(
          ...savingThunks.flatMap((thunk) => [thunk.fulfilled, thunk.rejected]),
        ),
        (state) => {
          state.saving = false;
        },
      );
  },
});

export default monitorConfigSlice.reducer;
