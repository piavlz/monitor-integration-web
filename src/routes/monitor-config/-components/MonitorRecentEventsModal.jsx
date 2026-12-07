import { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { ModalBody, ModalFooter, ModalHeader } from "@heroui/react";
import { RefreshCw } from "lucide-react";
import MonitorModal, {
  ModalCloseButton,
} from "@/routes/monitor-config/-components/MonitorModal";
import { fetchRecentEvents } from "@/store/slices/monitorConfigSlice";

const FIELDS = ["source", "env", "quantity", "level", "event_id", "project_id"];

const pad = (n) => String(n).padStart(2, "0");

// "2026-10-26 09:40:12", como en un log de consola.
const formatStamp = (value) => {
  const d = new Date(value);
  const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  return `${date} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

const Prompt = () => (
  <span className="text-[var(--color-romero-secondary)]">$</span>
);

const EventLine = ({ event }) => (
  <p className="break-all">
    <span className="text-[var(--color-romero-gris)]">
      [{formatStamp(event.at)}]
    </span>{" "}
    <span className="text-[var(--color-romero-secondary)]">INFO</span>{" "}
    <span className="text-white">{event.event}</span>
    {FIELDS.filter((key) => event[key] != null).map((key) => (
      <span key={key}>
        {" "}
        <span className="text-[var(--color-romero-gris)]">{key}=</span>
        {String(event[key])}
      </span>
    ))}
  </p>
);

// Últimos eventos que observability recibió para el monitor. Viven en su memoria
//y solo existen para monitores habilitados.
const MonitorRecentEventsModal = ({ monitor, closeModal }) => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const load = useCallback(async () => {
    if (!monitor) return;
    setLoading(true);
    setError("");
    try {
      setResult(await dispatch(fetchRecentEvents(monitor.id)).unwrap());
    } catch (message) {
      setResult(null);
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [dispatch, monitor?.id]);

  useEffect(() => {
    setResult(null);
    load();
  }, [load]);

  // La API entrega el más nuevo primero; en una consola lo más reciente va al final.
  const events = [...(result?.events ?? [])].reverse();

  return (
    <MonitorModal
      isOpen={!!monitor}
      onClose={closeModal}
      size="2xl"
      scrollBehavior="inside"
    >
      <ModalHeader className="flex items-start justify-between gap-4 border-b border-gray-200 px-6 py-4">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-[var(--color-romero-negativo)]">
            Últimos eventos
          </h2>
          <p className="mt-1 truncate text-sm font-normal text-gray-500">
            {monitor?.monitor_name} · {monitor?.application_name}
          </p>
        </div>
        <ModalCloseButton onClick={closeModal} />
      </ModalHeader>

      <ModalBody className="px-6 py-5">
        <div className="min-h-48 space-y-1 overflow-x-auto rounded-lg bg-[var(--color-romero-negativo)] px-4 py-3 font-mono text-[13px] leading-relaxed text-[var(--gris-romero-claro)]">
          <p>
            <Prompt /> ultimos-eventos --monitor {monitor?.id}
          </p>

          {loading && !result && (
            <p className="text-[var(--color-romero-gris)]">Cargando...</p>
          )}
          {error && <p className="text-red-300">error: {error}</p>}
          {result && !result.active && (
            <p className="text-amber-200">
              warn: el monitor está deshabilitado; observability no vigila sus
              eventos.
            </p>
          )}
          {result?.active && events.length === 0 && (
            <p className="text-amber-200">
              warn: aún no llegó ningún evento desde el último reinicio de
              observability.
            </p>
          )}

          {events.map((event, index) => (
            <EventLine key={`${event.at}-${index}`} event={event} />
          ))}

          <p>
            <Prompt />{" "}
            <span className="inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-[var(--color-romero-secondary)]" />
          </p>
        </div>
      </ModalBody>

      <ModalFooter className="items-center justify-end gap-2 border-t border-gray-200 px-6 py-3">
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="cursor-pointer secondary-button flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-60"
        >
          <RefreshCw size={14} /> Actualizar
        </button>
        <button
          type="button"
          onClick={closeModal}
          className="cursor-pointer principal-button text-sm font-medium px-4 py-2 rounded-lg"
        >
          Cerrar
        </button>
      </ModalFooter>
    </MonitorModal>
  );
};

export default MonitorRecentEventsModal;
