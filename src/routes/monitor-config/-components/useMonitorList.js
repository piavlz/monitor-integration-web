import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Notify } from "notiflix";
import { fetchMonitors } from "@/store/slices/monitorConfigSlice";

// Tamaño de página fijo: la tabla no ofrece cambiarlo.
const PAGE_SIZE = 10;

// Listado paginado y con búsqueda en el servidor
export const useMonitorList = () => {
  const dispatch = useDispatch();
  const { items, total, totalPages, loading } = useSelector(
    (state) => state.monitorConfig,
  );
  const [page, setPage] = useState(1);
  const [searchText, setSearchText] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const load = () =>
    dispatch(
      fetchMonitors({ page, limit: PAGE_SIZE, search: appliedSearch.trim() }),
    );

  useEffect(() => {
    load()
      .unwrap()
      .catch((message) => Notify.failure(message));
  }, [page, appliedSearch]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const search = (text) => {
    setSearchText(text);
    setAppliedSearch(text);
    setPage(1);
  };

  return {
    items,
    total,
    totalPages,
    loading,
    page,
    setPage,
    searchText,
    setSearchText,
    applySearch: () => search(searchText),
    clearSearch: () => search(""),
    reload: load,
  };
};
