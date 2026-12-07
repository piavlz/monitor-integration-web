import { useEffect, useState } from "react";
import { ModalBody, ModalFooter, ModalHeader } from "@heroui/react";
import { ArrowLeftRight, CheckCircle2, Save, Send, TriangleAlert } from "lucide-react";
import MonitorModal, {
  ModalCloseButton,
  MonitorSubtitle,
} from "@/routes/monitor-config/-components/MonitorModal";
import MonitorStatusBadge from "@/routes/monitor-config/-components/MonitorStatusBadge";

// Estados a los que se puede pasar a mano; son las reglas que valida observability.
const ALLOWED_TARGETS = {
  gap_detected: ["review", "ok"],
  error_detected: ["review", "ok"],
  review: ["ok"],
  ok: [],
};

const OPTIONS = [
  {
    value: "review",
    title: "En revisión",
    description: "Se está investigando el evento.",
    icon: TriangleAlert,
    selected: "border-amber-300 bg-amber-50 text-amber-700",
  },
  {
    value: "ok",
    title: "OK",
    description: "El monitor funciona correctamente.",
    icon: CheckCircle2,
    selected: "border-green-300 bg-green-50 text-green-700",
  },
];

const LOG_MAX = 1000;

const StatusOption = ({ option, isSelected, onSelect }) => {
  const { title, description, icon: Icon, selected } = option;
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`cursor-pointer rounded-xl border p-3 text-left transition ${
        isSelected
          ? selected
          : "border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300"
      }`}
    >
      <span className="mb-2 flex items-center justify-between">
        <Icon size={16} />
        <span
          className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${
            isSelected ? "border-current bg-current" : "border-gray-300"
          }`}
        >
          {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
        </span>
      </span>
      <span className="block text-sm font-semibold">{title}</span>
      <span className="block text-xs opacity-80">{description}</span>
    </button>
  );
};

// Cambio de status de un monitor. Al pasar a ok se exige una bitácora; observability
// la guarda y avisa por Telegram quién lo hizo.
const MonitorStatusModal = ({ monitor, saving, closeModal, onSubmit }) => {
  const targets = ALLOWED_TARGETS[monitor?.status] ?? [];
  const [status, setStatus] = useState("");
  const [log, setLog] = useState("");

  useEffect(() => {
    if (monitor) {
      setStatus(targets[0] ?? "");
      setLog("");
    }
  }, [monitor]);

  const needsLog = status === "ok";
  const hint = !status
    ? "Sin cambios respecto al estado actual"
    : needsLog && !log.trim()
      ? "Escribe la bitácora para guardar el cambio a OK"
      : "";

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!hint) onSubmit(status, needsLog ? log.trim() : undefined);
  };

  return (
    <MonitorModal
      isOpen={!!monitor}
      onClose={closeModal}
      size="xl"
      contentClassName="rounded-2xl"
    >
      {monitor && (
        <form onSubmit={handleSubmit}>
          <ModalHeader className="flex items-start justify-between gap-4 border-b border-gray-200 px-6 py-4">
            <div className="min-w-0">
              <div className="flex items-center gap-3">
                <span className="rounded-lg bg-gray-100 p-2 text-gray-500">
                  <ArrowLeftRight size={16} />
                </span>
                <h2 className="text-lg font-semibold text-[var(--color-romero-negativo)]">
                  Cambiar estado
                </h2>
                <MonitorStatusBadge status={monitor.status} />
              </div>
              <MonitorSubtitle monitor={monitor} className="mt-3" />
            </div>
            <ModalCloseButton onClick={closeModal} />
          </ModalHeader>

          <ModalBody className="gap-4 px-6 py-5">
            <div>
              <p className="mb-2 text-xs text-gray-500">Nuevo estado</p>
              <div className="grid grid-cols-2 gap-3">
                {OPTIONS.filter(({ value }) => targets.includes(value)).map(
                  (option) => (
                    <StatusOption
                      key={option.value}
                      option={option}
                      isSelected={status === option.value}
                      onSelect={() => setStatus(option.value)}
                    />
                  ),
                )}
              </div>
            </div>

            {needsLog && (
              <div>
                <div className="mb-1 flex justify-between text-xs text-gray-500">
                  <label htmlFor="monitor-status-log">Bitácora</label>
                  <span>
                    {log.length} / {LOG_MAX}
                  </span>
                </div>
                <textarea
                  id="monitor-status-log"
                  rows={4}
                  maxLength={LOG_MAX}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm text-[var(--color-romero-negativo)]"
                  value={log}
                  onChange={(e) => setLog(e.target.value)}
                  placeholder="Describe qué se revisó o corrigió para dejar el monitor en ok..."
                />
              </div>
            )}

            <p className="flex items-center gap-2 border-t border-gray-200 pt-4 text-xs text-gray-500">
              <Send size={14} /> Se avisará por Telegram quién hizo el cambio.
            </p>
          </ModalBody>

          <ModalFooter className="items-center justify-between gap-2 border-t border-gray-200 px-6 py-4">
            <p className="text-xs text-gray-500">{hint}</p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={closeModal}
                className="cursor-pointer px-4 py-2 text-sm font-medium text-[var(--color-romero-negativo)]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving || !!hint}
                className="cursor-pointer principal-button flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={14} /> {saving ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </ModalFooter>
        </form>
      )}
    </MonitorModal>
  );
};

export default MonitorStatusModal;
