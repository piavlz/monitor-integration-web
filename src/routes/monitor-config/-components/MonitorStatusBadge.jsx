const STATUS_LABELS = {
  ok: "Ok",
  gap_detected: "Brecha detectada",
  error_detected: "Error detectado",
  review: "En revisión",
};

const STATUS_STYLES = {
  ok: "bg-green-50 text-green-700 border-green-200",
  gap_detected: "bg-red-50 text-red-700 border-red-200",
  error_detected: "bg-red-50 text-red-700 border-red-200",
  review: "bg-amber-50 text-amber-700 border-amber-200",
};

const MonitorStatusBadge = ({ status }) => (
  <span
    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium ${
      STATUS_STYLES[status] || "bg-gray-50 text-gray-600 border-gray-200"
    }`}
  >
    <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />
    {STATUS_LABELS[status] || status}
  </span>
);

export default MonitorStatusBadge;
