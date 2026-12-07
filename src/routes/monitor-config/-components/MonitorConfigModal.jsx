import { useEffect, useState } from "react";
import { ModalBody, ModalFooter, ModalHeader } from "@heroui/react";
import { Pencil } from "lucide-react";
import { Notify } from "notiflix";
import MonitorDetailsSidebar from "@/routes/monitor-config/-components/MonitorDetailsSidebar";
import {
  IdentificationSection,
  NotificationsSection,
  ReviewSection,
} from "@/routes/monitor-config/-components/MonitorConfigSections";
import { Switch } from "@/routes/monitor-config/-components/MonitorFormControls";
import MonitorLogPanel from "@/routes/monitor-config/-components/MonitorLogPanel";
import MonitorModal, {
  ModalCloseButton,
  MonitorSubtitle,
} from "@/routes/monitor-config/-components/MonitorModal";
import MonitorStatusBadge from "@/routes/monitor-config/-components/MonitorStatusBadge";
import QuietWindowsEditor from "@/routes/monitor-config/-components/QuietWindowsEditor";
import {
  draftToPayload,
  emptyDraft,
  toDraft,
  validateDraft,
} from "@/routes/monitor-config/-components/monitorUtils";

const MonitorConfigModal = ({ isOpen, monitor, saving, closeModal, onSave }) => {
  const isCreate = !monitor;
  const [editing, setEditing] = useState(false);
  const [logsOpen, setLogsOpen] = useState(false);
  const [draft, setDraft] = useState(emptyDraft());

  useEffect(() => {
    if (!isOpen) return;
    setDraft(monitor ? toDraft(monitor) : emptyDraft());
    setEditing(isCreate);
  }, [isOpen, monitor, isCreate]);

  useEffect(() => {
    setLogsOpen(false);
  }, [isOpen, monitor?.id]);

  // Con una alerta abierta, cambiar el tipo dejaría un estado sin sentido.
  const lockType = !isCreate && monitor?.status !== "ok";

  const setField = (key) => (e) =>
    setDraft((current) => ({ ...current, [key]: e.target.value }));
  const toggle = (key) => () =>
    setDraft((current) => ({ ...current, [key]: !current[key] }));

  const cancelEdit = () => {
    if (isCreate) return closeModal();
    setDraft(toDraft(monitor));
    setEditing(false);
  };

  const handleSave = async () => {
    const problem = validateDraft(draft);
    if (problem) return Notify.failure(problem);
    const ok = await onSave(draftToPayload(draft));
    if (ok && !isCreate) setEditing(false);
  };

  const sectionProps = { draft, setField, editing };

  return (
    <MonitorModal
      isOpen={isOpen}
      onClose={closeModal}
      size={isCreate ? "3xl" : "5xl"}
      scrollBehavior="inside"
      contentClassName="rounded-xl overflow-hidden"
    >
      <ModalHeader className="flex items-start justify-between gap-4 border-b border-gray-200 px-6 py-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-semibold text-[var(--color-romero-negativo)]">
              {isCreate ? "Nuevo monitor" : "Configuración del monitor"}
            </h2>
            {!isCreate && <MonitorStatusBadge status={monitor.status} />}
          </div>
          {!isCreate && <MonitorSubtitle monitor={monitor} />}
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <div className="flex items-center gap-2 text-sm font-medium text-[var(--color-romero-negativo)]">
            <Switch
              checked={draft.enabled}
              onChange={toggle("enabled")}
              disabled={!editing}
              label="Habilitado"
              small
            />
            {draft.enabled ? "Habilitado" : "Deshabilitado"}
          </div>
          <ModalCloseButton onClick={closeModal} />
        </div>
      </ModalHeader>

      <ModalBody className="p-0">
        <div className="relative flex overflow-hidden" style={{ height: "65vh" }}>
          <div
            className="overflow-y-auto overflow-x-hidden px-6 py-5 space-y-8"
            style={{ flex: "1 1 0%", minWidth: 0 }}
          >
            <IdentificationSection {...sectionProps} lockType={lockType} />
            <ReviewSection {...sectionProps} />
            <QuietWindowsEditor
              windows={draft.quiet_windows}
              editing={editing}
              onChange={(quiet_windows) =>
                setDraft((current) => ({ ...current, quiet_windows }))
              }
            />
            <NotificationsSection {...sectionProps} toggle={toggle} />
          </div>

          {!isCreate && (
            <>
              <MonitorDetailsSidebar
                monitor={monitor}
                onOpenLogs={() => setLogsOpen(true)}
              />
              <MonitorLogPanel
                monitorId={monitor.id}
                open={logsOpen}
                onClose={() => setLogsOpen(false)}
              />
            </>
          )}
        </div>
      </ModalBody>

      <ModalFooter className="items-center justify-between border-t border-gray-200 px-6 py-3">
        <span className="text-xs text-gray-500">
          {editing ? "Modo edición" : "Modo lectura"}
        </span>
        <div className="flex gap-2">
          {editing ? (
            <>
              <button
                type="button"
                onClick={cancelEdit}
                disabled={saving}
                className="cursor-pointer secondary-button text-sm font-medium px-4 py-2 rounded-lg"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="cursor-pointer principal-button text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-60"
              >
                {saving ? "Guardando..." : "Guardar"}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={closeModal}
                className="cursor-pointer secondary-button text-sm font-medium px-4 py-2 rounded-lg"
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="cursor-pointer principal-button flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg"
              >
                <Pencil size={14} /> Editar
              </button>
            </>
          )}
        </div>
      </ModalFooter>
    </MonitorModal>
  );
};

export default MonitorConfigModal;
