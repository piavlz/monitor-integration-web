import { HeroUIProvider, Modal, ModalContent } from "@heroui/react";
import { X } from "lucide-react";
import "@/assets/css/generalStyles.css";

const MonitorModal = ({
  isOpen,
  onClose,
  size,
  scrollBehavior,
  contentClassName = "rounded-xl",
  children,
}) => (
  <HeroUIProvider>
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => !open && onClose()}
      size={size}
      placement="center"
      scrollBehavior={scrollBehavior}
      hideCloseButton
      backdrop="blur"
      classNames={{ backdrop: "bg-black/30 backdrop-blur-sm" }}
    >
      <ModalContent
        className={`bg-white shadow-lg dark:bg-gray-800 ${contentClassName}`}
      >
        {() => children}
      </ModalContent>
    </Modal>
  </HeroUIProvider>
);

export const ModalCloseButton = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="cursor-pointer text-gray-400 hover:text-gray-600"
    aria-label="Cerrar modal"
  >
    <X size={18} />
  </button>
);

// Entorno, nombre y aplicación del monitor, bajo el título de un modal.
export const MonitorSubtitle = ({ monitor, className = "mt-1" }) => (
  <p
    className={`flex items-center gap-2 truncate text-sm font-normal text-gray-500 ${className}`}
  >
    <span className="rounded bg-[var(--gris-romero-claro)] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--color-romero-negativo)]">
      {monitor.environment}
    </span>
    {monitor.monitor_name} · {monitor.application_name}
  </p>
);

export default MonitorModal;
