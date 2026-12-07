import { Clock } from "lucide-react";

/**
 * Etiqueta de sección sujeta a cambios: el texto de `pending` se muestra como tooltip.
 */
function PendingTag({ pending }) {
    return (
        <span
            title={pending}
            className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700"
        >
            <Clock className="h-3 w-3" aria-hidden="true" />
            En modificación
            <span className="sr-only">: {pending}</span>
        </span>
    );
}

/**
 * Título de sección. Con `pending` (texto del tooltip) la marca pasa a naranjo y se agrega la
 * etiqueta "En modificación".
 */
export default function SectionTitle({ title, pending = null }) {
    return (
        <div className="flex items-center gap-2">
            <div className={`w-1 h-6 rounded-sm ${pending ? "bg-amber-400 animate-pulse" : "bg-[var(--color-romero-secondary)]"}`} />
            <h2 className="text-xl font-semibold ml-2">{title}</h2>
            {pending && <PendingTag pending={pending} />}
        </div>
    );
}

/**
 * Subtítulo de sección. Con `pending` (texto del tooltip) la marca pasa a naranjo y se agrega la
 * etiqueta "En modificación".
 */
export function SectionSubTitle({ title, pending = null }) {
    return (
        <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-sm ${pending ? "bg-amber-400 animate-pulse" : "bg-[var(--color-romero-secondary)]"}`} />
            <h2 className="text-m font-semibold ml-2">{title}</h2>
            {pending && <PendingTag pending={pending} />}
        </div>
    );
}
