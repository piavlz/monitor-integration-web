// En ria-legal-web estas llamadas pasan por la API principal (/monitor_config), que exige
// sesión, agrega el user_id y los nombres de usuario, y llama a observability con la clave
// interna. Aquí se llama directo a monitor-integration: la clave y el usuario vienen del .env.
// La clave queda visible en el navegador, así que esta app es solo para uso interno.
const API_BASE = import.meta.env.VITE_MONITOR_API ?? "http://localhost:8150";
const INTERNAL_KEY = import.meta.env.VITE_INTERNAL_KEY ?? "";
const USER_ID = Number(import.meta.env.VITE_USER_ID) || 1;
const USER_NAME = import.meta.env.VITE_USER_NAME || undefined;

// monitor-integration responde el dato directo; ante un error, Nest entrega
// { statusCode, message } con message como texto o lista de textos.
const request = async (path, method, body) => {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      "x-internal-key": INTERNAL_KEY,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = result?.message;
    throw new Error(
      Array.isArray(detail)
        ? detail.join(". ")
        : detail || "No se pudo completar la solicitud",
    );
  }
  return result;
};

// Sin la tabla users de la API principal no hay nombres: se muestra el id del usuario,
// en los mismos campos que llenaba la API principal.
const userLabel = (id) => (id ? `Usuario ${id}` : null);
const withUserNames = (row) => ({
  ...row,
  user_name: userLabel(row.user_id),
  status_updated_by_name: userLabel(row.status_updated_by),
});
const withUserNamesList = (data) => ({
  ...data,
  items: data.items.map(withUserNames),
});

export const monitorConfigApi = {
  list: (page, limit, search) =>
    request("/monitor/config/list", "POST", { page, limit, search }).then(
      withUserNamesList,
    ),
  create: (monitor) =>
    request("/monitor/config", "POST", { ...monitor, user_id: USER_ID }).then(
      withUserNames,
    ),
  update: (id, changes) =>
    request(`/monitor/config/${id}`, "PUT", changes).then(withUserNames),
  statusHistory: (id, page, limit) =>
    request(
      `/monitor/config/${id}/status-history?page=${page}&limit=${limit}`,
      "GET",
    ).then(withUserNamesList),
  recentEvents: (id) => request(`/monitor/config/${id}/recent-events`, "GET"),
  setStatus: (id, status, log) =>
    request(`/monitor/gap/${id}/status`, "PUT", {
      status,
      user_id: USER_ID,
      ...(USER_NAME && { user_name: USER_NAME }),
      ...(log && { log }),
    }),
};
