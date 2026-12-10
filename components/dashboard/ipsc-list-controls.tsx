"use client";

import { useId, useState } from "react";

import { formatNumber } from "@/lib/utils";

const PAGE_SIZE = 10;
const PREVIEW_SIZE = 3;

export function getIpscListPage<T>(
  items: T[],
  searchText: (item: T) => string,
  query: string,
  expanded: boolean,
  page: number,
) {
  const normalizedQuery = query.trim().toLocaleLowerCase("hu");
  const filtered = normalizedQuery
    ? items.filter((item) => searchText(item).toLocaleLowerCase("hu").includes(normalizedQuery))
    : items;
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.max(0, Math.min(page, pageCount - 1));
  const visible = expanded
    ? filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE)
    : filtered.slice(0, PREVIEW_SIZE);

  return { currentPage, pageCount, filteredCount: filtered.length, visible };
}

export function useIpscList<T>(items: T[], searchText: (item: T) => string) {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [page, setPage] = useState(0);
  const result = getIpscListPage(items, searchText, query, expanded, page);

  return {
    query,
    setQuery(value: string) {
      setQuery(value);
      setExpanded(false);
      setPage(0);
    },
    expanded,
    setExpanded,
    setPage,
    total: items.length,
    ...result,
  };
}

type ListState = ReturnType<typeof useIpscList<unknown>>;

export function IpscListSearch({ list, label }: { list: ListState; label: string }) {
  const id = useId();
  if (list.total <= 3 && !list.query) return null;
  return (
    <div className="ipsc-list-search">
      <label htmlFor={id}>{label}</label>
      <input id={id} type="search" value={list.query} onChange={(event) => list.setQuery(event.target.value)} />
    </div>
  );
}

export function IpscListNavigation({ list, label }: { list: ListState; label: string }) {
  if (list.total <= 3 && !list.query) return null;
  return (
    <div className="ipsc-list-navigation" aria-label={label}>
      <span role="status">
        {formatNumber(list.filteredCount)} találat
        {list.expanded && list.filteredCount > 0 ? ` · ${list.currentPage + 1} / ${list.pageCount}. oldal` : ""}
      </span>
      {!list.expanded && list.filteredCount > 3 && (
        <button type="button" onClick={() => list.setExpanded(true)}>Több megjelenítése</button>
      )}
      {list.expanded && (
        <>
          {list.pageCount > 1 && (
            <nav aria-label={`${label} lapozása`}>
              <button type="button" disabled={list.currentPage === 0} onClick={() => list.setPage(list.currentPage - 1)}>Előző</button>
              <button type="button" disabled={list.currentPage === list.pageCount - 1} onClick={() => list.setPage(list.currentPage + 1)}>Következő</button>
            </nav>
          )}
          <button type="button" onClick={() => { list.setExpanded(false); list.setPage(0); }}>Kevesebb</button>
        </>
      )}
    </div>
  );
}
