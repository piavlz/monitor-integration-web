import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { AnimatePresence, motion } from "framer-motion";
import { FileText, X } from "lucide-react";
import Pagination from "@/components/common/Pagination";
import { formatDateLong } from "@/routes/monitor-config/-components/monitorUtils";
import { fetchStatusHistory } from "@/store/slices/monitorConfigSlice";

const PAGE_SIZE = 5;

// Panel que se desliza sobre el cuerpo del modal con las bitácoras del monitor
const MonitorLogPanel = ({ monitorId, open, onClose }) => {
  const dispatch = useDispatch();
  const [history, setHistory] = useState(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) {
      setPage(1);
      setHistory(null);
      return;
    }
    setError("");
    dispatch(fetchStatusHistory({ id: monitorId, page, limit: PAGE_SIZE }))
      .unwrap()
      .then(setHistory)
      .catch(setError);
  }, [open, monitorId, page, dispatch]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "tween", duration: 0.25 }}
          className="absolute inset-y-0 right-0 z-10 flex w-full flex-col border-l border-gray-200 bg-white shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-3">
            <p className="flex items-center gap-2 text-sm font-semibold text-[var(--color-romero-negativo)]">
              <FileText size={16} /> Bitácoras del monitor
              {history && (
                <span className="text-xs font-normal text-gray-400">
                  ({history.total})
                </span>
              )}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer text-gray-400 hover:text-gray-600"
              aria-label="Cerrar bitácoras"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-auto px-6 py-4">
            {error && <p className="text-sm text-red-500">{error}</p>}
            {!history && !error && (
              <p className="text-sm text-gray-500">Cargando...</p>
            )}
            {history?.items.length === 0 && (
              <p className="text-sm text-gray-400">
                Aún no hay bitácoras registradas.
              </p>
            )}
            {history?.items.length > 0 && (
              <table className="w-full table-fixed text-left text-sm">
                <thead className="text-xs uppercase tracking-wide text-gray-500">
                  <tr className="border-b border-gray-200">
                    <th className="w-40 py-2 pr-3 font-semibold">Fecha</th>
                    <th className="w-40 py-2 pr-3 font-semibold">Usuario</th>
                    <th className="py-2 font-semibold">Bitácora</th>
                  </tr>
                </thead>
                <tbody>
                  {history.items.map((entry) => (
                    <tr
                      key={entry.id}
                      className="border-b border-gray-100 align-top text-[var(--color-romero-negativo)]"
                    >
                      <td className="py-2 pr-3">
                        {formatDateLong(entry.created_at)}
                      </td>
                      <td className="break-words py-2 pr-3">
                        {entry.user_name ?? "Usuario desconocido"}
                      </td>
                      <td className="whitespace-pre-wrap break-words py-2">
                        {entry.log}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {history && history.total > PAGE_SIZE && (
              <div className="mt-4">
                <Pagination
                  page={page}
                  totalPages={Math.ceil(history.total / PAGE_SIZE)}
                  onChange={setPage}
                  label="Paginación de bitácoras"
                />
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MonitorLogPanel;
