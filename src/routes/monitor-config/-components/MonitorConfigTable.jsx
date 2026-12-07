import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Notify } from "notiflix";
import { FileText, RefreshCw, Settings } from "lucide-react";
import clean from "@/assets/images/icons/filter-xmark-svgrepo-com.svg";
import search from "@/assets/images/icons/lupa.svg";
import MonitorConfigModal from "@/routes/monitor-config/-components/MonitorConfigModal";
import MonitorRecentEventsModal from "@/routes/monitor-config/-components/MonitorRecentEventsModal";
import MonitorStatusBadge from "@/routes/monitor-config/-components/MonitorStatusBadge";
import MonitorStatusModal from "@/routes/monitor-config/-components/MonitorStatusModal";
import { formatDate } from "@/routes/monitor-config/-components/monitorUtils";
import Pagination from "@/components/common/Pagination";
import { useMonitorList } from "@/routes/monitor-config/-components/useMonitorList";
import {
  changeMonitorStatus,
  createMonitor,
  updateMonitor,
} from "@/store/slices/monitorConfigSlice";

// Porcentajes por columna: la tabla es fixed para que quepa en el ancho sin scroll.
const COLUMN_WIDTHS = [4, 19, 19, 8, 19, 10, 11, 10];
const HEADERS = [
  { label: "", aria: "Habilitado" },
  { label: "Aplicación" },
  { label: "Monitor" },
  { label: "Entorno" },
  { label: "Eventos" },
  { label: "Status" },
  { label: "Status actualizado" },
  { label: "", aria: "Acciones" },
];

const ACTION_BUTTON =
  "cursor-pointer p-1 rounded-md border border-gray-300 text-gray-600 hover:bg-gray-100 transition-colors disabled:cursor-not-allowed disabled:opacity-40";

const ActionButton = ({ icon: Icon, label, title = label, ...props }) => (
  <button
    type="button"
    title={title}
    aria-label={label}
    className={ACTION_BUTTON}
    {...props}
  >
    <Icon size={14} />
  </button>
);

const notifySuccess = (message) => () => Notify.success(message);

// Si el cambio se guardó pero Telegram falló, se avisa para que no se dé por notificado.
const notifyStatusChanged = ({ notified }) =>
  notified === false
    ? Notify.warning(
        "Estado actualizado, pero no se pudo enviar el aviso por Telegram",
      )
    : Notify.success("Estado actualizado");

const MonitorConfigTable = ({ creating, setCreating }) => {
  const dispatch = useDispatch();
  const saving = useSelector((state) => state.monitorConfig.saving);
  const list = useMonitorList();
  const { items, page, setPage } = list;

  const [configMonitorId, setConfigMonitorId] = useState(null);
  const [statusMonitorId, setStatusMonitorId] = useState(null);
  const [eventsMonitorId, setEventsMonitorId] = useState(null);

  const byId = (id) => items.find((m) => m.id === id) ?? null;
  const configMonitor = byId(configMonitorId);

  const runSave = async (action, onSuccess) => {
    try {
      const result = await dispatch(action).unwrap();
      onSuccess(result);
      return result;
    } catch (message) {
      Notify.failure(message);
      return null;
    }
  };

  const handleConfigSave = async (payload) => {
    if (!creating) {
      const updated = await runSave(
        updateMonitor({ id: configMonitorId, changes: payload }),
        notifySuccess("Monitor actualizado"),
      );
      return Boolean(updated);
    }

    const created = await runSave(
      createMonitor(payload),
      notifySuccess("Monitor creado"),
    );
    if (!created) return false;
    setCreating(false);
    // La fila nueva queda primero 
    if (page !== 1) setPage(1);
    else list.reload();
    return true;
  };

  const handleStatusSubmit = async (status, log) => {
    const result = await runSave(
      changeMonitorStatus({ id: statusMonitorId, status, log }),
      notifyStatusChanged,
    );
    if (result) setStatusMonitorId(null);
  };

  const closeConfig = () => {
    setCreating(false);
    setConfigMonitorId(null);
  };

  return (
    <div className="max-w-[1640px] mx-auto">
      <div className="container-box relative">
        <div className="mb-5 flex items-center justify-end gap-2">
          <div className="flex w-1/4 min-w-0 items-center gap-2">
            <input
              type="text"
              placeholder="Buscar por aplicación, monitor, entorno o status"
              className="w-full min-w-0 p-2 border rounded-lg text-[var(--color-negativo)]"
              value={list.searchText}
              onChange={(e) => list.setSearchText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && list.applySearch()}
            />
            <button
              onClick={list.applySearch}
              className="cursor-pointer px-3 py-2 rounded principal-button shrink-0"
            >
              <img src={search} alt="Buscar" />
            </button>
            <button
              onClick={list.clearSearch}
              className="cursor-pointer px-3 py-2 rounded secondary-button shrink-0"
            >
              <img src={clean} alt="Limpiar" className="w-5 h-5" />
            </button>
          </div>
        </div>

        <table className="table-with-row-separator table-fixed w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
          <colgroup>
            {COLUMN_WIDTHS.map((width, i) => (
              <col key={i} style={{ width: `${width}%` }} />
            ))}
          </colgroup>
          <thead className="text-gray-700 dark:text-gray-400">
            <tr className="[&>th]:align-bottom">
              {HEADERS.map(({ label, aria }, i) => (
                <th key={i} className="p-2" aria-label={aria}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.length > 0 ? (
              items.map((monitor) => (
                <tr
                  key={monitor.id}
                  className="align-top break-words bg-white dark:bg-[var(--color-romero)] hover:bg-gray-50 dark:hover:bg-gray-100"
                >
                  <td className="p-2 text-center">
                    <span
                      className={`inline-block h-2.5 w-2.5 rounded-full ${
                        monitor.enabled ? "bg-green-500" : "bg-gray-300"
                      }`}
                      title={monitor.enabled ? "Habilitado" : "Deshabilitado"}
                    />
                  </td>
                  <td className="p-2 font-mono break-all">
                    {monitor.application_name}
                  </td>
                  <td className="p-2">{monitor.monitor_name}</td>
                  <td className="p-2">{monitor.environment}</td>
                  <td className="p-2">
                    <div className="flex flex-wrap gap-1">
                      {(monitor.monitored_events || []).map((event) => (
                        <span
                          key={event}
                          className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-gray-600 break-all"
                        >
                          {event}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="p-2">
                    <MonitorStatusBadge status={monitor.status} />
                  </td>
                  <td className="p-2">{formatDate(monitor.status_updated_at)}</td>
                  <td className="p-2">
                    <div className="flex flex-wrap items-center gap-1">
                      <ActionButton
                        icon={Settings}
                        label="Configuración"
                        onClick={() => setConfigMonitorId(monitor.id)}
                      />
                      <ActionButton
                        icon={RefreshCw}
                        label="Cambiar estado"
                        title={
                          monitor.status === "ok"
                            ? "El monitor está en ok"
                            : "Cambiar estado"
                        }
                        disabled={monitor.status === "ok"}
                        onClick={() => setStatusMonitorId(monitor.id)}
                      />
                      <ActionButton
                        icon={FileText}
                        label="Ver últimos eventos"
                        onClick={() => setEventsMonitorId(monitor.id)}
                      />
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr className="bg-white dark:bg-[var(--color-romero)]">
                <td className="p-4 text-center text-gray-500" colSpan={HEADERS.length}>
                  {list.loading
                    ? "Cargando monitores..."
                    : "No se encontraron monitores con ese criterio."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500">
          Mostrando {items.length} de {list.total} monitores
        </p>
        <Pagination
          page={page}
          totalPages={list.totalPages}
          onChange={setPage}
          label="Paginación de monitores"
        />
      </div>

      <MonitorConfigModal
        isOpen={creating || configMonitor !== null}
        monitor={creating ? null : configMonitor}
        saving={saving}
        closeModal={closeConfig}
        onSave={handleConfigSave}
      />
      <MonitorRecentEventsModal
        monitor={byId(eventsMonitorId)}
        closeModal={() => setEventsMonitorId(null)}
      />
      <MonitorStatusModal
        monitor={byId(statusMonitorId)}
        saving={saving}
        closeModal={() => setStatusMonitorId(null)}
        onSubmit={handleStatusSubmit}
      />
    </div>
  );
};

export default MonitorConfigTable;
