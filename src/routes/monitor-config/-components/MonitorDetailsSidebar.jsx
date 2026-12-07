import { Activity, Calendar, FileText, Hash, Info, User } from "lucide-react";
import { formatDateLong } from "@/routes/monitor-config/-components/monitorUtils";

const DetailRow = ({ icon: Icon, label, children }) => (
  <div className="flex items-start gap-2 border-b border-gray-200 py-2.5 last:border-b-0">
    <Icon size={14} className="mt-0.5 shrink-0 text-gray-400" />
    <div className="min-w-0">
      <p className="text-[10px] font-medium uppercase tracking-wide text-gray-500">
        {label}
      </p>
      <div className="text-sm text-[var(--color-romero-negativo)] break-words">
        {children || "-"}
      </div>
    </div>
  </div>
);

// Datos de auditoría del monitor y acceso a sus bitácoras.
const MonitorDetailsSidebar = ({ monitor, onOpenLogs }) => (
  <aside
    className="overflow-y-auto overflow-x-hidden border-l border-gray-200 bg-[var(--color-gray-bg)] px-5 py-5"
    style={{ flex: "0 0 18rem", width: "18rem" }}
  >
    <button
      type="button"
      onClick={onOpenLogs}
      className="cursor-pointer mb-6 flex items-center gap-2 text-sm font-medium text-[var(--color-romero-negativo)] underline-offset-2 hover:underline"
    >
      <FileText size={14} /> Ver bitácoras
    </button>

    <p className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
      <Info size={14} /> Detalles
    </p>
    <DetailRow icon={Hash} label="ID">
      <span className="font-mono text-xs">{monitor.id}</span>
    </DetailRow>
    <DetailRow icon={Activity} label="Status actualizado">
      {formatDateLong(monitor.status_updated_at)}
    </DetailRow>
    <DetailRow icon={User} label="Status actualizado por">
      {monitor.status_updated_by_name ?? "Automático"}
    </DetailRow>
    <DetailRow icon={User} label="Creado por">
      {monitor.user_name ?? monitor.user_id}
    </DetailRow>
    <DetailRow icon={Calendar} label="Creado">
      {formatDateLong(monitor.created_at)}
    </DetailRow>
    <DetailRow icon={Calendar} label="Actualizado">
      {formatDateLong(monitor.updated_at)}
    </DetailRow>
  </aside>
);

export default MonitorDetailsSidebar;
