const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

export const formatDate = (value) =>
  value
    ? new Date(value).toLocaleString("es-CL", {
        dateStyle: "short",
        timeStyle: "short",
      })
    : "-";

// "26 oct 2026, 09:40": fecha larga para el detalle del modal.
export const formatDateLong = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  const day = date
    .toLocaleDateString("es-CL", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
    .replace(/\./g, "")
    .replace(/ de /g, " ");
  const time = date.toLocaleTimeString("es-CL", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return `${day}, ${time}`;
};

// Valores iniciales de un monitor nuevo.
export const emptyDraft = () => ({
  monitor_name: "",
  application_name: "",
  environment: "prod",
  monitor_type: "events",
  events_text: "",
  enabled: true,
  check_interval_minutes: 10,
  max_minutes_without_events: 60,
  quiet_windows: [],
  telegram_enabled: true,
  telegram_chat_id: "",
  notify_on_recovery: true,
});

// Fila de monitor_config -> borrador editable del modal.
export const toDraft = (monitor) => ({
  monitor_name: monitor.monitor_name ?? "",
  application_name: monitor.application_name ?? "",
  environment: monitor.environment,
  monitor_type: monitor.monitor_type ?? "events",
  events_text: (monitor.monitored_events ?? []).join(", "),
  enabled: monitor.enabled,
  check_interval_minutes: monitor.check_interval_minutes,
  max_minutes_without_events: monitor.max_minutes_without_events,
  quiet_windows: (monitor.quiet_windows ?? []).map((w) => ({ ...w })),
  telegram_enabled: monitor.notify_by?.telegram?.enabled ?? false,
  telegram_chat_id: monitor.notify_by?.telegram?.chat_id ?? "",
  notify_on_recovery: monitor.notify_on_recovery ?? true,
});

export const parseEvents = (text) =>
  text
    .split(",")
    .map((event) => event.trim())
    .filter(Boolean);

// Devuelve el mensaje del primer problema, o null si el borrador es válido.
export const validateDraft = (draft) => {
  if (!draft.application_name.trim()) return "La aplicación es obligatoria";
  if (!draft.monitor_name.trim()) return "El nombre del monitor es obligatorio";
  if (parseEvents(draft.events_text).length === 0)
    return "Indica al menos un evento a monitorear";
  // En el tipo errors el silencio no es una falla: no hay tolerancia que validar.
  const minuteFields =
    draft.monitor_type === "errors"
      ? ["check_interval_minutes"]
      : ["check_interval_minutes", "max_minutes_without_events"];
  for (const key of minuteFields) {
    const value = Number(draft[key]);
    if (draft[key] === "" || !Number.isInteger(value) || value < 1)
      return "Los minutos deben ser números enteros mayores que 0";
  }
  for (const window of draft.quiet_windows) {
    if (!window.name.trim()) return "Cada periodo silencioso necesita un nombre";
    if (!HHMM.test(window.from) || !HHMM.test(window.to))
      return "Los periodos silenciosos deben usar horas HH:mm";
  }
  return null;
};

// Borrador -> cuerpo que espera la API (monitored_events como arreglo, notify_by anidado).
export const draftToPayload = (draft) => ({
  monitor_name: draft.monitor_name.trim(),
  application_name: draft.application_name.trim(),
  environment: draft.environment,
  monitor_type: draft.monitor_type,
  monitored_events: parseEvents(draft.events_text),
  enabled: draft.enabled,
  check_interval_minutes: Number(draft.check_interval_minutes),
  ...(draft.monitor_type !== "errors" && {
    max_minutes_without_events: Number(draft.max_minutes_without_events),
  }),
  quiet_windows: draft.quiet_windows.map((w) => ({
    name: w.name.trim(),
    from: w.from,
    to: w.to,
  })),
  notify_by: {
    telegram: {
      enabled: draft.telegram_enabled,
      ...(draft.telegram_chat_id.trim() && {
        chat_id: draft.telegram_chat_id.trim(),
      }),
    },
  },
  notify_on_recovery: draft.notify_on_recovery,
});
