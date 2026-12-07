import { Moon, Plus, Trash2 } from "lucide-react";
import {
  inputClass,
  SectionTitle,
} from "@/routes/monitor-config/-components/MonitorFormControls";

const NEW_WINDOW = { name: "", from: "03:00", to: "06:00" };

// Sección de franjas silenciosas
const QuietWindowsEditor = ({ windows, editing, onChange }) => {
  const update = (index, key, value) =>
    onChange(windows.map((w, i) => (i === index ? { ...w, [key]: value } : w)));
  const remove = (index) => onChange(windows.filter((_, i) => i !== index));

  return (
    <section>
      <div className="flex items-start justify-between">
        <SectionTitle
          icon={Moon}
          title="Periodos silenciosos"
          subtitle="Ventanas en las que no se generan alertas."
        />
        {editing && (
          <button
            type="button"
            onClick={() => onChange([...windows, { ...NEW_WINDOW }])}
            className="cursor-pointer flex items-center gap-1 text-xs font-medium text-[var(--color-romero-negativo)] hover:underline"
          >
            <Plus size={14} /> Agregar
          </button>
        )}
      </div>

      {windows.length === 0 && (
        <p className="rounded-lg bg-[var(--color-gray-bg)] px-3 py-2.5 text-sm text-gray-500">
          Sin periodos silenciosos.
        </p>
      )}
      <div className="space-y-2">
        {windows.map((window, index) => (
          <div
            key={index}
            className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-2 rounded-lg bg-[var(--color-gray-bg)] p-2"
          >
            <input
              type="text"
              placeholder="Nombre"
              className={inputClass}
              value={window.name}
              onChange={(e) => update(index, "name", e.target.value)}
              disabled={!editing}
              maxLength={64}
            />
            {["from", "to"].map((key) => (
              <input
                key={key}
                type="time"
                className={`${inputClass} w-28`}
                value={window[key]}
                onChange={(e) => update(index, key, e.target.value)}
                disabled={!editing}
              />
            ))}
            {editing ? (
              <button
                type="button"
                onClick={() => remove(index)}
                aria-label="Quitar periodo"
                title="Quitar"
                className="cursor-pointer p-2 text-red-500 hover:bg-red-50 rounded-md"
              >
                <Trash2 size={14} />
              </button>
            ) : (
              <span className="w-8" />
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export default QuietWindowsEditor;
