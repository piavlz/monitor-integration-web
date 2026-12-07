import { useState } from "react";
import SectionTitle from "@/components/common/SectionTitle";
import MonitorConfigTable from "@/routes/monitor-config/-components/MonitorConfigTable";
import "@/assets/css/historyTable.css";
import "@/assets/css/generalStyles.css";

// Igual a la vista de ria-legal-web, sin la revisión de sesión y permisos (admin.monitor):
// esta app no tiene login y habla directo con monitor-integration.
function MonitorConfigView() {
  const [creating, setCreating] = useState(false);

  return (
    <div className="container-history">
      <div className="max-w-[1640px] mx-auto pt-20">
        <div className="pt-10 mb-5">
          <div className="flex items-center justify-between gap-4">
            <SectionTitle title="Monitores de eventos" />
            <button
              onClick={() => setCreating(true)}
              className="cursor-pointer border principal-button text-sm font-medium px-4 py-2 rounded-lg shrink-0"
              type="button"
            >
              Nuevo monitor
            </button>
          </div>
          <p className="mt-2 text-sm text-gray-500">
            Configuración de los monitores que vigilan la llegada de eventos de
            cada aplicación.
          </p>
        </div>

        <MonitorConfigTable creating={creating} setCreating={setCreating} />
      </div>
    </div>
  );
}

export default MonitorConfigView;
