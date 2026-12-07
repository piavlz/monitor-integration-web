import { useMemo } from "react";

const MAX_VISIBLE = 5;

const base = "flex items-center justify-center px-3 h-8 leading-tight border";
const idle =
  "text-gray-500 bg-white hover:bg-gray-100 hover:text-gray-700 dark:bg-[var(--color-romero)] dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white";
const disabled = "text-gray-300 bg-gray-100 cursor-not-allowed";

const PageButton = ({ children, className, ...props }) => (
  <li>
    <button type="button" className={className} {...props}>
      {children}
    </button>
  </li>
);

const Pagination = ({ page, totalPages, onChange, label }) => {
  const pages = useMemo(() => {
    const start = Math.max(
      1,
      Math.min(page - Math.floor(MAX_VISIBLE / 2), totalPages - MAX_VISIBLE + 1),
    );
    const end = Math.min(totalPages, start + MAX_VISIBLE - 1);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }, [page, totalPages]);

  const atStart = page === 1;
  const atEnd = page === totalPages;

  return (
    <nav className="flex justify-end" aria-label={label}>
      <ul className="flex items-center -space-x-px h-8 text-sm">
        <PageButton
          onClick={() => onChange(page - 1)}
          disabled={atStart}
          className={`${base} border-e-0 rounded-s-lg ${atStart ? disabled : `cursor-pointer ${idle}`}`}
        >
          Anterior
        </PageButton>
        {pages.map((n) => (
          <PageButton
            key={n}
            onClick={() => onChange(n)}
            className={`cursor-pointer ${base} ${
              n === page
                ? "text-white bg-[var(--color-romero-negativo)] border-[var(--gris-romero-neutro)]"
                : `border-gray-300 ${idle}`
            }`}
          >
            {n}
          </PageButton>
        ))}
        <PageButton
          onClick={() => onChange(page + 1)}
          disabled={atEnd}
          className={`${base} rounded-e-lg ${atEnd ? disabled : `cursor-pointer ${idle}`}`}
        >
          Siguiente
        </PageButton>
      </ul>
    </nav>
  );
};

export default Pagination;
