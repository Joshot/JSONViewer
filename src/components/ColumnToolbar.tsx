'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  SlidersHorizontal,
  Download,
  Copy,
  FileSpreadsheet,
  Columns,
  CheckSquare,
  Square,
  Sparkles,
} from 'lucide-react';
import { useToast } from './Toast';
import { downloadCsv, downloadExcel, generateCsv } from '@/lib/export';
import { Density } from '@/types';
import clsx from 'clsx';

interface ColumnToolbarProps {
  tableTitle: string;
  allColumns: string[];
  visibleColumns: string[];
  onToggleColumn: (col: string) => void;
  onSelectAllColumns: () => void;
  onSelectNoneColumns: () => void;
  globalSearch: string;
  onGlobalSearchChange: (val: string) => void;
  showColumnFilters: boolean;
  onToggleColumnFilters: () => void;
  highlightDiffColumns: boolean;
  onToggleHighlightDiff: () => void;
  density: Density;
  onDensityChange: (d: Density) => void;
  currentRows: Record<string, unknown>[];
}

export function ColumnToolbar({
  tableTitle,
  allColumns,
  visibleColumns,
  onToggleColumn,
  onSelectAllColumns,
  onSelectNoneColumns,
  globalSearch,
  onGlobalSearchChange,
  showColumnFilters,
  onToggleColumnFilters,
  highlightDiffColumns,
  onToggleHighlightDiff,
  density,
  onDensityChange,
  currentRows,
}: ColumnToolbarProps) {
  const { showToast } = useToast();
  const [isColumnDropdownOpen, setIsColumnDropdownOpen] = useState(false);
  const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);
  const columnRef = useRef<HTMLDivElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);

  // Tutup dropdown saat klik di luar
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (columnRef.current && !columnRef.current.contains(e.target as Node)) {
        setIsColumnDropdownOpen(false);
      }
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setIsExportDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCopyCsv = () => {
    try {
      const csv = generateCsv(currentRows, visibleColumns);
      navigator.clipboard.writeText(csv);
      showToast('CSV berhasil disalin ke clipboard!', 'success');
      setIsExportDropdownOpen(false);
    } catch {
      showToast('Gagal menyalin CSV', 'error');
    }
  };

  const handleDownloadCsv = () => {
    try {
      downloadCsv(`${tableTitle || 'data'}.csv`, currentRows, visibleColumns);
      showToast('File CSV berhasil diunduh!', 'success');
      setIsExportDropdownOpen(false);
    } catch {
      showToast('Gagal mengunduh CSV', 'error');
    }
  };

  const handleDownloadExcel = () => {
    try {
      downloadExcel(`${tableTitle || 'data'}.xlsx`, tableTitle || 'Sheet1', currentRows, visibleColumns);
      showToast('File Excel (.xlsx) berhasil diunduh!', 'success');
      setIsExportDropdownOpen(false);
    } catch {
      showToast('Gagal mengunduh Excel', 'error');
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-slate-50/70 dark:bg-slate-900/60 border-b border-slate-200/80 dark:border-slate-800 text-xs">
      {/* Bagian Kiri: Search input */}
      <div className="flex items-center gap-2 flex-1 min-w-[220px] max-w-sm">
        <div className="relative w-full">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => onGlobalSearchChange(e.target.value)}
            placeholder="Cari di seluruh baris tabel..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
          />
        </div>
      </div>

      {/* Bagian Kanan: Kolom, Filter, Density, Export */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {/* Toggle Highlight kolom beda */}
        <button
          onClick={onToggleHighlightDiff}
          className={clsx(
            'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border transition-colors',
            highlightDiffColumns
              ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 font-medium'
              : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-750'
          )}
          title="Highlight kolom yang nilainya berbeda di antara seluruh baris"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Highlight Kolom Beda</span>
        </button>

        {/* Toggle Filter Per Kolom */}
        <button
          onClick={onToggleColumnFilters}
          className={clsx(
            'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border transition-colors',
            showColumnFilters
              ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-800 text-indigo-700 dark:text-indigo-400 font-medium'
              : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-750'
          )}
          title="Tampilkan filter input di setiap kolom"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Filter Kolom</span>
        </button>

        {/* Show/Hide Kolom Dropdown */}
        <div className="relative" ref={columnRef}>
          <button
            onClick={() => setIsColumnDropdownOpen(!isColumnDropdownOpen)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors"
            title="Pilih kolom yang ditampilkan"
          >
            <Columns className="w-3.5 h-3.5" />
            <span>
              Kolom ({visibleColumns.length}/{allColumns.length})
            </span>
          </button>

          {isColumnDropdownOpen && (
            <div className="absolute right-0 mt-1.5 w-64 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl z-40 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs">Pilih Kolom</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={onSelectAllColumns}
                    className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Semua
                  </button>
                  <span className="text-slate-300 dark:text-slate-700">|</span>
                  <button
                    onClick={onSelectNoneColumns}
                    className="text-[11px] text-slate-500 hover:underline"
                  >
                    Kosongkan
                  </button>
                </div>
              </div>

              <div className="max-h-56 overflow-y-auto space-y-1 pr-1">
                {allColumns.map((col) => {
                  const isVisible = visibleColumns.includes(col);
                  return (
                    <label
                      key={col}
                      className="flex items-center gap-2 px-2 py-1 rounded hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer select-none text-slate-700 dark:text-slate-300 text-xs"
                    >
                      <input
                        type="checkbox"
                        checked={isVisible}
                        onChange={() => onToggleColumn(col)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5"
                      />
                      <span className="truncate">{col}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Density Toggle */}
        <div className="hidden md:flex items-center border border-slate-200 dark:border-slate-700 rounded-lg p-0.5 bg-white dark:bg-slate-800">
          <button
            onClick={() => onDensityChange('comfortable')}
            className={clsx(
              'px-2 py-1 rounded text-[11px] transition-colors',
              density === 'comfortable'
                ? 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white font-medium'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            )}
          >
            Comfortable
          </button>
          <button
            onClick={() => onDensityChange('compact')}
            className={clsx(
              'px-2 py-1 rounded text-[11px] transition-colors',
              density === 'compact'
                ? 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white font-medium'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            )}
          >
            Compact
          </button>
        </div>

        {/* Export Dropdown */}
        <div className="relative" ref={exportRef}>
          <button
            onClick={() => setIsExportDropdownOpen(!isExportDropdownOpen)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium shadow-sm transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>

          {isExportDropdownOpen && (
            <div className="absolute right-0 mt-1.5 w-48 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl z-40 animate-in fade-in zoom-in-95">
              <button
                onClick={handleCopyCsv}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span>Salin CSV</span>
              </button>
              <button
                onClick={handleDownloadCsv}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-slate-400" />
                <span>Download CSV</span>
              </button>
              <button
                onClick={handleDownloadExcel}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" />
                <span>Download Excel (.xlsx)</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
