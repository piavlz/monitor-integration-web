import { Activity, Bell, Send, Timer } from "lucide-react";
import {
  Field,
  inputClass,
  MinutesInput,
  SectionTitle,
  Switch,
} from "@/routes/monitor-config/-components/MonitorFormControls";
import { parseEvents } from "@/routes/monitor-config/-components/monitorUtils";
import {
  MONITOR_ENVIRONMENTS,
  MONITOR_TYPES,
} from "@/store/slices/monitorConfigSlice";

const TextField = ({ label, name, draft, setField, editing, maxLength }) => (
  <Field label={label}>
    <input
      type="text"
      className={inputClass}
      value={draft[name]}
      onChange={setField(name)}
      disabled={!editing}
      maxLength={maxLength}
    />
  </Field>
);

const SelectField = ({ label, hint, name, draft, setField, disabled, children }) => (
  <Field label={label} hint={hint}>
    <select
      className={inputClass}
      value={draft[name]}
      onChange={setField(name)}
      disabled={disabled}
    >
      {children}
    </select>
  </Field>
);

export const IdentificationSection = ({ draft, setField, editing, lockType }) => {
  const fieldProps = { draft, setField, editing };
  return (
    <section>
      <SectionTitle icon={Activity} title="Identificación" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField label="Aplicación" name="application_name" maxLength={128} {...fieldProps} />
        <TextField label="Monitor" name="monitor_name" maxLength={128} {...fieldProps} />
        <SelectField
          label="Tipo"
          hint={
            editing && lockType
              ? "Solo se puede cambiar con el monitor en OK."
              : undefined
          }
          name="monitor_type"
          draft={draft}
          setField={setField}
          disabled={!editing || lockType}
        >
          {MONITOR_TYPES.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Entorno"
          name="environment"
          draft={draft}
          setField={setField}
          disabled={!editing}
        >
          {MONITOR_ENVIRONMENTS.map((env) => (
            <option key={env} value={env}>
              {env}
            </option>
          ))}
        </SelectField>
        <Field
          label="Eventos"
          hint={editing ? "Nombres de evento separados por coma." : undefined}
        >
          {editing ? (
            <input
              type="text"
              className={inputClass}
              value={draft.events_text}
              onChange={setField("events_text")}
            />
          ) : (
            <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-lg bg-[var(--color-gray-bg)] px-3 py-2">
              {parseEvents(draft.events_text).map((event) => (
                <span
                  key={event}
                  className="font-mono text-xs text-[var(--color-romero-negativo)]"
                >
                  {event}
                </span>
              ))}
            </div>
          )}
        </Field>
      </div>
    </section>
  );
};

export const ReviewSection = ({ draft, setField, editing }) => (
  <section>
    <SectionTitle icon={Timer} title="Parámetros de revisión" />
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field label="Revisar cada" hint="Cada cuánto se revisa el monitor.">
        <MinutesInput
          value={draft.check_interval_minutes}
          onChange={setField("check_interval_minutes")}
          disabled={!editing}
        />
      </Field>
      {draft.monitor_type !== "errors" && (
        <Field
          label="Máx. sin eventos"
          hint="Tiempo máximo sin eventos antes de alertar."
        >
          <MinutesInput
            value={draft.max_minutes_without_events}
            onChange={setField("max_minutes_without_events")}
            disabled={!editing}
          />
        </Field>
      )}
    </div>
  </section>
);

const SwitchRow = ({ title, description, icon: Icon, ...switchProps }) => (
  <div className="flex items-center justify-between gap-3 px-4 py-3">
    <div className="flex items-center gap-3">
      {Icon && (
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[var(--color-romero-negativo)]">
          <Icon size={14} />
        </span>
      )}
      <div>
        <p className="text-sm font-medium text-[var(--color-romero-negativo)]">
          {title}
        </p>
        <p className="text-xs text-gray-500">{description}</p>
      </div>
    </div>
    <Switch label={title} {...switchProps} />
  </div>
);

export const NotificationsSection = ({ draft, setField, toggle, editing }) => (
  <section>
    <SectionTitle icon={Bell} title="Notificaciones" />
    <div className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-[var(--color-gray-bg)]">
      <SwitchRow
        icon={Send}
        title="Notificar por Telegram"
        description="Envía alertas al chat configurado."
        checked={draft.telegram_enabled}
        onChange={toggle("telegram_enabled")}
        disabled={!editing}
      />
      <div className="px-4 py-3">
        <Field label="Chat ID">
          <input
            type="text"
            className={`${inputClass} font-mono`}
            value={draft.telegram_chat_id}
            onChange={setField("telegram_chat_id")}
            disabled={!editing}
            maxLength={64}
          />
        </Field>
      </div>
      {draft.monitor_type !== "errors" && (
        <SwitchRow
          title="Avisar al recuperarse"
          description="Notifica cuando el monitor vuelve a OK."
          checked={draft.notify_on_recovery}
          onChange={toggle("notify_on_recovery")}
          disabled={!editing}
        />
      )}
    </div>
  </section>
);
