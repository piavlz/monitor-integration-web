# monitor-integration-web

Mantenedor de monitores (`monitor_config`) para [monitor-integration](../monitor-integration). Es la misma pantalla «Monitores de eventos» de ria-legal-web, pero separada:

- Lista los monitores con búsqueda y paginación.
- Crea y edita monitores (tipo, eventos, intervalo, umbral, periodos silenciosos, aviso por Telegram).
- Cambia el estado a mano (`review` u `ok`, con bitácora al pasar a `ok`).
- Muestra el historial de estados y los últimos eventos recibidos.

> **Solo para uso interno.** La app llama directo a monitor-integration con la clave interna, que queda visible en el navegador. No tiene login ni permisos.

## Requisitos

- Node.js 20 o superior.
- monitor-integration corriendo (por defecto en `http://localhost:8150`).

## Variables de entorno

Crea un archivo `.env` en la raíz:

```env
VITE_MONITOR_API=http://localhost:8150
VITE_INTERNAL_KEY=
VITE_USER_ID=
VITE_USER_NAME=
```

| Variable | Obligatoria | Descripción |
|---|---|---|
| `VITE_MONITOR_API` | No | URL de monitor-integration. Por defecto `http://localhost:8150`. |
| `VITE_INTERNAL_KEY` | Sí | El mismo valor que `INTERNAL_KEY` en monitor-integration. Sin ella, todo responde 401. |
| `VITE_USER_ID` | No | Id de usuario que queda registrado al crear un monitor y al cambiar su estado. Por defecto `1`. |
| `VITE_USER_NAME` | No | Nombre que aparece en el aviso de Telegram cuando se cambia un estado a mano. |

Vite lee el `.env` al arrancar: si lo cambias, reinicia `npm run dev`.

## Arrancar

```bash
npm install
npm run dev
```

Abre **http://localhost:8233**.

Para generar la versión estática:

```bash
npm run build     # deja el resultado en dist/
npm run preview   # la sirve en http://localhost:8233
```

## Diferencias con ria-legal-web

Los componentes de `src/routes/monitor-config/-components` y el slice `monitorConfigSlice` son copia del original. Solo cambia lo que rodea a la pantalla:

| En ria-legal-web | Aquí |
|---|---|
| Pide sesión y el permiso `admin.monitor`. | No hay login. |
| Llama a la API principal (`/monitor_config`), que agrega el usuario y reenvía a observability. | Llama directo a monitor-integration con `x-internal-key`. El usuario sale de `VITE_USER_ID`. |
| Muestra el nombre del usuario (tabla `users`). | Muestra `Usuario <id>`. |
| Ruta dentro de la app con TanStack Router. | Es la única pantalla. |

## Problemas comunes

**La lista no carga y el navegador marca un error de CORS.** Si en monitor-integration definiste `CORS_ORIGIN`, debe incluir `http://localhost:8233`.

**«Unauthorized» o 401.** `VITE_INTERNAL_KEY` no coincide con `INTERNAL_KEY` del backend, o falta reiniciar `npm run dev` después de cambiar el `.env`.
