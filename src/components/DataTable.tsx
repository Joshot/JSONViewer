'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react';
import { AppSettings, ColorAccent, Density, SimilarityAnalysisResult, SimilarityOptions } from '@/types';
import { CellRenderer } from './CellRenderer';
import { getDivergentColumns } from '@/lib/diff';
import { IdenticalColumnBadge, IgnoredColumnBadge, SimilarityRowBadge } from './SimilarityBadge';
import { valueKey } from '@/lib/similarity';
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
  // Props Kesamaan Data (Similarity)
  similarityAnalysis?: SimilarityAnalysisResult;
  similarityOptions?: SimilarityOptions;
  flashedColumn?: string | null;
  flashedRowIndex?: number | null;
  onScrollToPartnerRow?: (rowIndex: number) => void;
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
  similarityAnalysis,
  similarityOptions,
  flashedColumn,
  flashedRowIndex,
  onScrollToPartnerRow,
}: DataTableProps) {
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});
  const [pageSize, setPageSize] = useState<number>(rows.length > 500 ? 50 : 100);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Auto-compact density di layar mobile (< 640px)
  const [isMobileScreen, setIsMobileScreen] = useState(false);
  useEffect(() => {
    const handleResize = () => {
      setIsMobileScreen(window.innerWidth < 640);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const effectiveDensity: Density = isMobileScreen ? 'compact' : density;

  // State untuk highlighting sel bernilai sama pada level 2 saat diklik
  const [activeCellHighlight, setActiveCellHighlight] = useState<{
    col: string;
    vKey: string;
    partnerRows: number[];
  } | null>(null);

  const tableContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll horizontal ke kolom saat diklik dari summary panel
  useEffect(() => {
    if (flashedColumn && tableContainerRef.current) {
      const colEl = tableContainerRef.current.querySelector(`[data-col-id="${flashedColumn}"]`);
      if (colEl) {
        colEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
  }, [flashedColumn]);

  // Auto-scroll ke baris partner saat badge diklik
  useEffect(() => {
    if (flashedRowIndex !== null && flashedRowIndex !== undefined && tableContainerRef.current) {
      const rowEl = tableContainerRef.current.querySelector(`[data-row-id="${flashedRowIndex}"]`);
      if (rowEl) {
        rowEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [flashedRowIndex]);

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

  // Urutan awal baris: apakah mengikuti urutan asli atau urutan kelompok (jika sortByGroup aktif)
  const baseRowIndices = useMemo(() => {
    if (
      similarityOptions?.enabled &&
      similarityOptions?.sortByGroup &&
      similarityAnalysis?.orderedRowIndices
    ) {
      return similarityAnalysis.orderedRowIndices;
    }
    return Array.from({ length: rows.length }, (_, i) => i);
  }, [rows.length, similarityOptions, similarityAnalysis]);

  // Filter baris berdasarkan globalSearch dan filter per kolom
  const filteredRowsWithOriginalIndex = useMemo(() => {
    return baseRowIndices
      .map((originalIndex) => ({ row: rows[originalIndex], originalIndex }))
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
  }, [baseRowIndices, rows, globalSearch, columnFilters]);

  // Sort baris (jika user mengklik sort kolom secara manual, itu mengalahkan urutan kelompok)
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

  // Header background colors by accent (tenang & netral, sedikit saturasi)
  const accentHeaderBg: Record<ColorAccent, string> = {
    indigo: 'bg-slate-100/90 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 border-b border-slate-200 dark:border-slate-700',
    emerald: 'bg-slate-100/90 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 border-b border-slate-200 dark:border-slate-700',
    amber: 'bg-slate-100/90 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 border-b border-slate-200 dark:border-slate-700',
    rose: 'bg-slate-100/90 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 border-b border-slate-200 dark:border-slate-700',
    sky: 'bg-slate-100/90 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 border-b border-slate-200 dark:border-slate-700',
    violet: 'bg-slate-100/90 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 border-b border-slate-200 dark:border-slate-700',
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

  const isSimilarityActive = Boolean(similarityOptions?.enabled);
  const showRepeatedChips = Boolean(similarityOptions?.showRepeatedChips);
  const paddingClass = effectiveDensity === 'comfortable' ? 'px-3 py-2.5' : 'px-2 py-1.5 text-xs';

  return (
    <div className="w-full flex flex-col min-w-0">
      {/* Container Tabel Card dengan Sticky Header & Horizontal Scroll yang Terisolasi */}
      <div
        ref={tableContainerRef}
        className="w-full overflow-x-auto max-h-[640px] overflow-y-auto relative border-b border-slate-200/80 dark:border-slate-800"
      >
        <table className="w-full border-collapse text-left min-w-full">
          {/* Table Header */}
          <thead className="sticky top-0 z-20 shadow-xs">
            <tr className={clsx('text-[11px] uppercase tracking-wider font-semibold', accentHeaderBg[colorAccent])}>
              {/* Kolom Sticky Pertama: Checkbox & # */}
              <th
                className="sticky left-0 z-30 bg-slate-100 dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 px-3 py-2.5 w-14 min-w-[56px] select-none"
              >
                <div className="flex items-center gap-2 min-h-[24px]">
                  <input
                    type="checkbox"
                    checked={isAllPageSelected}
                    onChange={handleToggleSelectAllPage}
                    className="rounded border-slate-300 dark:border-slate-600 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                    title="Pilih semua baris di halaman ini"
                  />
                  <span className="font-mono text-slate-400">#</span>
                </div>
              </th>

              {/* Kolom Sticky Kedua: Kesamaan Baris (Level 3) saat Mode Kesamaan Aktif */}
              {isSimilarityActive && (
                <th
                  className="sticky left-14 z-30 bg-slate-100 dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 px-3 py-2.5 whitespace-nowrap select-none min-w-[110px]"
                >
                  <span className="text-[10px] tracking-wider font-bold text-slate-500 dark:text-slate-400">
                    KESAMAAN
                  </span>
                </th>
              )}

              {/* Kolom Data */}
              {visibleColumns.map((col) => {
                const isSorted = sortColumn === col;
                const isDivergent = divergentColumns.has(col);
                const isDimmed = highlightDiffColumns && !isDivergent;

                const isLevel1Identical = isSimilarityActive && similarityAnalysis?.level1IdenticalColumns.has(col);
                const isIgnored = isSimilarityActive && similarityOptions?.ignoredColumns.includes(col);
                const isFlashed = flashedColumn === col;

                return (
                  <th
                    key={col}
                    data-col-id={col}
                    onClick={() => handleSort(col)}
                    className={clsx(
                      'px-3 py-2.5 cursor-pointer select-none transition-colors border-r border-slate-200/50 dark:border-slate-700/50 last:border-r-0 whitespace-nowrap',
                      isDimmed && 'opacity-40 grayscale',
                      highlightDiffColumns && isDivergent && 'bg-amber-100/60 dark:bg-amber-950/60 font-bold text-amber-900 dark:text-amber-200',
                      // Level 1: tanda subtle pada header (bukan warna norak mencolok)
                      isLevel1Identical && 'bg-emerald-50/70 dark:bg-emerald-950/30 border-b-2 border-emerald-500',
                      isFlashed && 'bg-emerald-200 dark:bg-emerald-800 ring-2 ring-emerald-500 animate-pulse'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {isLevel1Identical && <IdenticalColumnBadge />}
                        {isIgnored && <IgnoredColumnBadge />}
                        <span className="font-semibold">{col}</span>
                      </div>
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
                <th className="sticky left-0 z-30 bg-slate-50 dark:bg-slate-900 border-r border-slate-200/60 dark:border-slate-800/60 px-2 py-1 text-center">
                  <SlidersHorizontal className="w-3 h-3 mx-auto text-slate-400" />
                </th>
                {isSimilarityActive && (
                  <th className="sticky left-14 z-30 bg-slate-50 dark:bg-slate-900 border-r border-slate-200/60 dark:border-slate-800/60 px-2 py-1" />
                )}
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
                  colSpan={visibleColumns.length + (isSimilarityActive ? 2 : 1)}
                  className="px-6 py-12 text-center text-slate-400 dark:text-slate-500 text-sm"
                >
                  Tidak ada baris yang cocok dengan filter atau pencarian.
                </td>
              </tr>
            ) : (
              paginatedRows.map(({ row, originalIndex }) => {
                const isSelected = selectedRowIndices.includes(originalIndex);
                const rowSimInfo = isSimilarityActive ? similarityAnalysis?.rowSimilarityMap.get(originalIndex) : undefined;
                const isFlashedRow = flashedRowIndex === originalIndex;

                const isPartnerOfActiveCell =
                  activeCellHighlight && activeCellHighlight.partnerRows.includes(originalIndex);

                return (
                  <tr
                    key={originalIndex}
                    data-row-id={originalIndex}
                    onClick={() => onToggleSelectRow(originalIndex)}
                    style={
                      rowSimInfo?.group
                        ? { borderLeft: `3px solid ${rowSimInfo.group.colorHex}` }
                        : undefined
                    }
                    className={clsx(
                      'transition-colors cursor-pointer group',
                      isSelected
                        ? 'bg-indigo-50/70 dark:bg-indigo-950/40 hover:bg-indigo-100/60 dark:hover:bg-indigo-950/60'
                        : 'hover:bg-slate-50/80 dark:hover:bg-slate-850/60 even:bg-slate-50/30 dark:even:bg-slate-900/30',
                      isFlashedRow && 'ring-2 ring-emerald-500 bg-emerald-100/60 dark:bg-emerald-950/60 animate-pulse',
                      isPartnerOfActiveCell && 'ring-1 ring-indigo-400/80 bg-indigo-50/30 dark:bg-indigo-950/20'
                    )}
                  >
                    {/* Kolom Sticky Checkbox & Nomor Baris */}
                    <td
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSelectRow(originalIndex);
                      }}
                      className={clsx(
                        'sticky left-0 z-10 border-r border-slate-200/60 dark:border-slate-800/60 px-3 py-2 text-xs font-mono select-none transition-colors w-14 min-w-[56px]',
                        isSelected
                          ? 'bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300'
                          : 'bg-white dark:bg-slate-900 group-hover:bg-slate-50 dark:group-hover:bg-slate-850 text-slate-400'
                      )}
                    >
                      <div className="flex items-center gap-2 min-h-[28px] sm:min-h-0">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => onToggleSelectRow(originalIndex)}
                          className="rounded border-slate-300 dark:border-slate-600 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                        />
                        <span className="tabular-nums">{originalIndex + 1}</span>
                      </div>
                    </td>

                    {/* Kolom Sticky Kedua: Kesamaan Baris (Level 3) */}
                    {isSimilarityActive && (
                      <td
                        onClick={(e) => e.stopPropagation()}
                        className={clsx(
                          'sticky left-14 z-10 border-r border-slate-200/60 dark:border-slate-800/60 px-3 py-2 text-xs transition-colors whitespace-nowrap min-w-[110px]',
                          isSelected
                            ? 'bg-indigo-50 dark:bg-indigo-950'
                            : 'bg-white dark:bg-slate-900 group-hover:bg-slate-50 dark:group-hover:bg-slate-850'
                        )}
                      >
                        {rowSimInfo ? (
                          <SimilarityRowBadge
                            info={rowSimInfo}
                            onScrollToPartner={onScrollToPartnerRow}
                          />
                        ) : (
                          <span className="text-slate-300 dark:text-slate-600 text-[11px]">—</span>
                        )}
                      </td>
                    )}

                    {/* Data Cells */}
                    {visibleColumns.map((col) => {
                      const isDivergent = divergentColumns.has(col);
                      const isDimmed = highlightDiffColumns && !isDivergent;

                      // Level 1: Latar hijau sangat halus jika sama di semua baris
                      const isLevel1Identical =
                        isSimilarityActive && similarityAnalysis?.level1IdenticalColumns.has(col);

                      // Level 2: Nilai berulang pada sebagian baris
                      const level2Col = isSimilarityActive ? similarityAnalysis?.level2Columns.get(col) : undefined;
                      const level2ChipColor = level2Col?.cellColors.get(originalIndex);
                      const level2Tooltip = level2Col?.cellTooltips.get(originalIndex);

                      const vKey = valueKey(row[col]);
                      const isMatchingActiveCell =
                        activeCellHighlight &&
                        activeCellHighlight.col === col &&
                        activeCellHighlight.vKey === vKey;

                      // Tampilkan chip warna hanya jika opsi showRepeatedChips aktif ATAU jika sel sedang diklik
                      const shouldRenderChip =
                        level2ChipColor && (showRepeatedChips || isMatchingActiveCell);

                      return (
                        <td
                          key={col}
                          onClick={(e) => {
                            if (level2ChipColor) {
                              e.stopPropagation();
                              const grp = level2Col?.repeatedGroups.find((g) => g.valueKey === vKey);
                              if (
                                activeCellHighlight &&
                                activeCellHighlight.col === col &&
                                activeCellHighlight.vKey === vKey
                              ) {
                                setActiveCellHighlight(null);
                              } else {
                                setActiveCellHighlight({
                                  col,
                                  vKey,
                                  partnerRows: grp?.rowIndices || [],
                                });
                              }
                            }
                          }}
                          className={clsx(
                            paddingClass,
                            'border-r border-slate-100 dark:border-slate-800/40 last:border-r-0 whitespace-nowrap transition-colors',
                            isDimmed && 'opacity-50',
                            isLevel1Identical && 'bg-emerald-50/20 dark:bg-emerald-950/10',
                            isMatchingActiveCell && 'ring-2 ring-indigo-500 bg-indigo-100/50 dark:bg-indigo-950/60 font-semibold'
                          )}
                        >
                          {shouldRenderChip ? (
                            <div
                              title={level2Tooltip}
                              className={clsx(
                                'inline-block px-2 py-0.5 rounded text-xs transition-all cursor-pointer',
                                level2ChipColor,
                                isMatchingActiveCell && 'shadow-xs scale-102 font-bold ring-1 ring-indigo-500'
                              )}
                            >
                              <CellRenderer
                                value={row[col]}
                                columnName={col}
                                settings={settings}
                              />
                            </div>
                          ) : (
                            <div
                              title={level2Tooltip}
                              className={clsx(
                                level2ChipColor && 'cursor-pointer hover:underline decoration-dashed decoration-indigo-400'
                              )}
                            >
                              <CellRenderer
                                value={row[col]}
                                columnName={col}
                                settings={settings}
                              />
                            </div>
                          )}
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
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-50/60 dark:bg-slate-900/40 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2 flex-wrap">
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
          {similarityOptions?.enabled && similarityOptions.sortByGroup && (
            <span className="ml-2 font-medium text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-full">
              Diurutkan per kelompok
            </span>
          )}
        </div>

        {/* Paginator */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="hidden sm:inline">Baris/halaman:</span>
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
                className="p-1.5 sm:p-1 min-w-[36px] sm:min-w-0 min-h-[36px] sm:min-h-0 flex items-center justify-center rounded border border-slate-200 dark:border-slate-700 disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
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
                className="p-1.5 sm:p-1 min-w-[36px] sm:min-w-0 min-h-[36px] sm:min-h-0 flex items-center justify-center rounded border border-slate-200 dark:border-slate-700 disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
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
