'use client';

import React, { useState, useMemo } from 'react';
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Check,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react';
import { AppSettings, ColorAccent, Density } from '@/types';
import { CellRenderer } from './CellRenderer';
import { getDivergentColumns } from '@/lib/diff';
import clsx from 'clsx';

interface DataTableProps {
  rows: Record<string, unknown>[];
  columns: string[];
  visibleColumns: string[];
  colorAccent: ColorAccent;
  density: Density;
  globalSearch: string;
  showColumnFilters: boolean;
  highlightDiffColumns: boolean;
  settings: AppSettings;
  selectedRowIndices: number[];
  onToggleSelectRow: (index: number) => void;
  onSelectAllRows: (indices: number[]) => void;
  onClearSelectedRows: () => void;
}

type SortDirection = 'asc' | 'desc' | null;

export function DataTable({
  rows,
  columns,
  visibleColumns,
  colorAccent,
  density,
  globalSearch,
  showColumnFilters,
  highlightDiffColumns,
  settings,
  selectedRowIndices,
  onToggleSelectRow,
  onSelectAllRows,
  onClearSelectedRows,
}: DataTableProps) {
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});
  const [pageSize, setPageSize] = useState<number>(rows.length > 500 ? 50 : 100);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Cari kolom-kolom yang nilainya berbeda antar baris (untuk divergent highlight)
  const divergentColumns = useMemo(() => {
    return getDivergentColumns(rows, columns);
  }, [rows, columns]);

  // Handle klik header untuk sort: asc -> desc -> reset
  const handleSort = (col: string) => {
    if (sortColumn !== col) {
      setSortColumn(col);
      setSortDirection('asc');
    } else if (sortDirection === 'asc') {
      setSortDirection('desc');
    } else {
      setSortColumn(null);
      setSortDirection(null);
    }
  };

  // Filter baris berdasarkan globalSearch dan filter per kolom
  const filteredRowsWithOriginalIndex = useMemo(() => {
    return rows
      .map((row, originalIndex) => ({ row, originalIndex }))
      .filter(({ row }) => {
        // 1. Cek global search
        if (globalSearch.trim()) {
          const searchLower = globalSearch.toLowerCase();
          const matchGlobal = Object.values(row).some((val) => {
            if (val === null || val === undefined) return false;
            return String(val).toLowerCase().includes(searchLower);
          });
          if (!matchGlobal) return false;
        }

        // 2. Cek filter per kolom
        for (const [col, filterVal] of Object.entries(columnFilters)) {
          if (!filterVal.trim()) continue;
          const cellVal = row[col];
          if (cellVal === null || cellVal === undefined) return false;
          if (!String(cellVal).toLowerCase().includes(filterVal.toLowerCase())) {
            return false;
          }
        }

        return true;
      });
  }, [rows, globalSearch, columnFilters]);

  // Sort baris
  const sortedRows = useMemo(() => {
    if (!sortColumn || !sortDirection) return filteredRowsWithOriginalIndex;

    return [...filteredRowsWithOriginalIndex].sort((a, b) => {
      const valA = a.row[sortColumn];
      const valB = b.row[sortColumn];

      if (valA === valB) return 0;
      if (valA === null || valA === undefined) return 1;
      if (valB === null || valB === undefined) return -1;

      let comparison = 0;
      if (typeof valA === 'number' && typeof valB === 'number') {
        comparison = valA - valB;
      } else {
        comparison = String(valA).localeCompare(String(valB));
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [filteredRowsWithOriginalIndex, sortColumn, sortDirection]);

  // Pagination calculation
  const totalItems = sortedRows.length;
  const isAllPages = pageSize === -1;
  const totalPages = isAllPages ? 1 : Math.ceil(totalItems / pageSize);
  const paginatedRows = useMemo(() => {
    if (isAllPages) return sortedRows;
    const start = (currentPage - 1) * pageSize;
    return sortedRows.slice(start, start + pageSize);
  }, [sortedRows, currentPage, pageSize, isAllPages]);

  // Header background colors by accent
  const accentHeaderBg: Record<ColorAccent, string> = {
    indigo: 'bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 border-indigo-200/60 dark:border-indigo-800/60',
    emerald: 'bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border-emerald-200/60 dark:border-emerald-800/60',
    amber: 'bg-amber-50/80 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border-amber-200/60 dark:border-amber-800/60',
    rose: 'bg-rose-50/80 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 border-rose-200/60 dark:border-rose-800/60',
    sky: 'bg-sky-50/80 dark:bg-sky-950/40 text-sky-900 dark:text-sky-200 border-sky-200/60 dark:border-sky-800/60',
    violet: 'bg-violet-50/80 dark:bg-violet-950/40 text-violet-900 dark:text-violet-200 border-violet-200/60 dark:border-violet-800/60',
  };

  const isAllPageSelected =
    paginatedRows.length > 0 &&
    paginatedRows.every(({ originalIndex }) => selectedRowIndices.includes(originalIndex));

  const handleToggleSelectAllPage = () => {
    if (isAllPageSelected) {
      onClearSelectedRows();
    } else {
      const pageIndices = paginatedRows.map((r) => r.originalIndex);
      onSelectAllRows(pageIndices);
    }
  };

  const paddingClass = density === 'comfortable' ? 'px-3 py-2' : 'px-2.5 py-1 text-xs';

  return (
    <div className="w-full flex flex-col">
      {/* Container Tabel dengan Sticky Header & Horizontal Scroll */}
      <div className="overflow-x-auto max-h-[680px] overflow-y-auto relative border-b border-slate-200/80 dark:border-slate-800">
        <table className="min-w-full border-collapse text-left">
          {/* Table Header */}
          <thead className="sticky top-0 z-20 shadow-sm backdrop-blur-md">
            <tr className={clsx('border-b text-[11px] uppercase tracking-wider font-semibold', accentHeaderBg[colorAccent])}>
              {/* Kolom Sticky Pertama: Checkbox & # */}
              <th
                className={clsx(
                  'sticky left-0 z-30 bg-inherit backdrop-blur-md border-r border-slate-200/60 dark:border-slate-800/60 px-3 py-2.5 w-14 select-none',
                  accentHeaderBg[colorAccent]
                )}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isAllPageSelected}
                    onChange={handleToggleSelectAllPage}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                    title="Pilih semua baris di halaman ini"
                  />
                  <span className="font-mono text-slate-400">#</span>
                </div>
              </th>

              {/* Kolom Data */}
              {visibleColumns.map((col) => {
                const isSorted = sortColumn === col;
                const isDivergent = divergentColumns.has(col);
                const isDimmed = highlightDiffColumns && !isDivergent;

                return (
                  <th
                    key={col}
                    onClick={() => handleSort(col)}
                    className={clsx(
                      'px-3 py-2.5 cursor-pointer select-none transition-colors border-r border-slate-200/30 dark:border-slate-800/30 last:border-r-0 whitespace-nowrap',
                      isDimmed && 'opacity-40 grayscale',
                      highlightDiffColumns && isDivergent && 'bg-amber-100/60 dark:bg-amber-950/60 font-bold text-amber-900 dark:text-amber-200'
                    )}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span>{col}</span>
                      <span className="text-slate-400">
                        {isSorted ? (
                          sortDirection === 'asc' ? (
                            <ArrowUp className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                          ) : (
                            <ArrowDown className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3 h-3 opacity-30 hover:opacity-100" />
                        )}
                      </span>
                    </div>
                  </th>
                );
              })}
            </tr>

            {/* Baris Filter Per Kolom (bila diaktifkan) */}
            {showColumnFilters && (
              <tr className="bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800">
                <th className="sticky left-0 z-30 bg-inherit border-r border-slate-200/60 dark:border-slate-800/60 px-2 py-1 text-center">
                  <SlidersHorizontal className="w-3 h-3 mx-auto text-slate-400" />
                </th>
                {visibleColumns.map((col) => (
                  <th key={col} className="px-2 py-1 border-r border-slate-200/30 dark:border-slate-800/30 last:border-r-0">
                    <input
                      type="text"
                      value={columnFilters[col] || ''}
                      onChange={(e) =>
                        setColumnFilters((prev) => ({
                          ...prev,
                          [col]: e.target.value,
                        }))
                      }
                      placeholder={`Filter ${col}...`}
                      className="w-full px-2 py-1 text-[11px] font-normal rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </th>
                ))}
              </tr>
            )}
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-slate-700 dark:text-slate-300">
            {paginatedRows.length === 0 ? (
              <tr>
                <td
                  colSpan={visibleColumns.length + 1}
                  className="px-6 py-12 text-center text-slate-400 dark:text-slate-500 text-sm"
                >
                  Tidak ada baris yang cocok dengan filter atau pencarian.
                </td>
              </tr>
            ) : (
              paginatedRows.map(({ row, originalIndex }) => {
                const isSelected = selectedRowIndices.includes(originalIndex);

                return (
                  <tr
                    key={originalIndex}
                    onClick={() => onToggleSelectRow(originalIndex)}
                    className={clsx(
                      'transition-colors cursor-pointer group',
                      isSelected
                        ? 'bg-indigo-50/70 dark:bg-indigo-950/40 hover:bg-indigo-100/60 dark:hover:bg-indigo-950/60'
                        : 'hover:bg-slate-50/80 dark:hover:bg-slate-850/60 even:bg-slate-50/30 dark:even:bg-slate-900/30'
                    )}
                  >
                    {/* Kolom Sticky Checkbox & Nomor Baris */}
                    <td
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSelectRow(originalIndex);
                      }}
                      className={clsx(
                        'sticky left-0 z-10 border-r border-slate-200/50 dark:border-slate-800/50 px-3 py-2 text-xs font-mono select-none transition-colors',
                        isSelected
                          ? 'bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300'
                          : 'bg-white dark:bg-slate-900 group-hover:bg-slate-50 dark:group-hover:bg-slate-850 text-slate-400'
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => onToggleSelectRow(originalIndex)}
                          className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                        />
                        <span className="tabular-nums">{originalIndex + 1}</span>
                      </div>
                    </td>

                    {/* Data Cells */}
                    {visibleColumns.map((col) => {
                      const isDivergent = divergentColumns.has(col);
                      const isDimmed = highlightDiffColumns && !isDivergent;

                      return (
                        <td
                          key={col}
                          className={clsx(
                            paddingClass,
                            'border-r border-slate-100 dark:border-slate-800/40 last:border-r-0 whitespace-nowrap',
                            isDimmed && 'opacity-50'
                          )}
                        >
                          <CellRenderer
                            value={row[col]}
                            columnName={col}
                            settings={settings}
                          />
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer & Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-50/50 dark:bg-slate-900/40 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <span>
            Menampilkan{' '}
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {totalItems === 0 ? 0 : isAllPages ? totalItems : (currentPage - 1) * pageSize + 1}-
              {isAllPages ? totalItems : Math.min(currentPage * pageSize, totalItems)}
            </span>{' '}
            dari <span className="font-semibold text-slate-700 dark:text-slate-300">{totalItems}</span> baris
          </span>
          {selectedRowIndices.length > 0 && (
            <span className="ml-2 font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-full">
              {selectedRowIndices.length} dipilih
            </span>
          )}
        </div>

        {/* Paginator */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span>Baris per halaman:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value={50}>50</option>
              <option value={100}>100</option>
              <option value={250}>250</option>
              <option value={-1}>Semua</option>
            </select>
          </div>

          {!isAllPages && totalPages > 1 && (
            <div className="flex items-center gap-1">
              <button
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                className="p-1 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Halaman sebelumnya"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 font-medium">
                {currentPage} / {totalPages}
              </span>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                className="p-1 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Halaman berikutnya"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
