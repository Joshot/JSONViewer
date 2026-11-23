'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Layers } from 'lucide-react';
import { AppSettings, ColorAccent, Density, DetectedTable } from '@/types';
import { ColumnToolbar } from './ColumnToolbar';
import { DataTable } from './DataTable';
import { SimilarityToolbar } from './SimilarityToolbar';
import { SimilarityPanel } from './SimilarityPanel';
import { DebugSimilarityPanel } from './DebugSimilarityPanel';
import { useSimilarity } from '@/hooks/useSimilarity';
import clsx from 'clsx';

interface TableSectionProps {
  table: DetectedTable;
  settings: AppSettings;
  onCompareRows: (selectedRows: Record<string, unknown>[], title: string) => void;
}

export function TableSection({ table, settings, onCompareRows }: TableSectionProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState<string[]>(table.columns);
  const [globalSearch, setGlobalSearch] = useState('');
  const [showColumnFilters, setShowColumnFilters] = useState(false);
  const [highlightDiffColumns, setHighlightDiffColumns] = useState(false);
  const [density, setDensity] = useState<Density>(settings.density);
  const [selectedRowIndices, setSelectedRowIndices] = useState<number[]>([]);

  // State flash efek animasi
  const [flashedColumn, setFlashedColumn] = useState<string | null>(null);
  const [flashedRowIndex, setFlashedRowIndex] = useState<number | null>(null);

  // Hook Kesamaan Data (Similarity Marking)
  const {
    options: similarityOptions,
    analysisResult: similarityAnalysis,
    toggleEnabled: toggleSimilarityEnabled,
    setThreshold: setSimilarityThreshold,
    toggleIgnoredColumn,
    applyAutoIgnoredColumns,
    clearIgnoredColumns,
    setApplyIgnoredToLevel1And2,
    setSortByGroup,
    toggleShowRepeatedChips,
  } = useSimilarity(table.path, table.rows, table.columns);

  // Handler klik nama param di summary panel untuk scroll horizontal ke kolom dan flash
  const handleScrollToColumn = (col: string) => {
    // Pastikan kolom tersebut terlihat
    if (!visibleColumns.includes(col)) {
      setVisibleColumns((prev) => [...prev, col]);
    }
    setFlashedColumn(col);
    setTimeout(() => {
      setFlashedColumn(null);
    }, 1500);
  };

  // Handler scroll ke baris partner dan flash baris
  const handleScrollToPartnerRow = (rowIndex: number) => {
    setFlashedRowIndex(rowIndex);
    setTimeout(() => {
      setFlashedRowIndex(null);
    }, 1500);
  };

  // Kolom show/hide handlers
  const handleToggleColumn = (col: string) => {
    setVisibleColumns((prev) =>
      prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col]
    );
  };

  const handleSelectAllColumns = () => {
    setVisibleColumns(table.columns);
  };

  const handleSelectNoneColumns = () => {
    setVisibleColumns([]);
  };

  // Row selection handlers
  const handleToggleSelectRow = (index: number) => {
    setSelectedRowIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const handleSelectAllRows = (indices: number[]) => {
    setSelectedRowIndices(Array.from(new Set([...selectedRowIndices, ...indices])));
  };

  const handleClearSelectedRows = () => {
    setSelectedRowIndices([]);
  };

  // Border & accent header styles for section card
  const accentBorderColors: Record<ColorAccent, string> = {
    indigo: 'border-indigo-200 dark:border-indigo-800/80',
    emerald: 'border-emerald-200 dark:border-emerald-800/80',
    amber: 'border-amber-200 dark:border-amber-800/80',
    rose: 'border-rose-200 dark:border-rose-800/80',
    sky: 'border-sky-200 dark:border-sky-800/80',
    violet: 'border-violet-200 dark:border-violet-800/80',
  };

  const accentBadgeColors: Record<ColorAccent, string> = {
    indigo: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
    emerald: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
    amber: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
    rose: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
    sky: 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
    violet: 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300',
  };

  return (
    <div
      className={clsx(
        'w-full bg-white dark:bg-slate-900 rounded-xl border shadow-sm transition-all overflow-hidden mb-8',
        accentBorderColors[table.colorAccent]
      )}
    >
      {/* Section Header */}
      <div
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="px-4 py-3 flex items-center justify-between cursor-pointer bg-slate-50/60 dark:bg-slate-900/60 hover:bg-slate-100/50 dark:hover:bg-slate-850/50 border-b border-slate-200/70 dark:border-slate-800 transition-colors select-none"
      >
        <div className="flex items-center gap-2.5">
          <button className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5">
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          <div className="flex items-center gap-2">
            <span className="font-mono font-semibold text-sm text-slate-800 dark:text-slate-200">
              {table.title}
            </span>
            <span
              className={clsx(
                'text-[11px] font-medium px-2 py-0.5 rounded-full font-mono',
                accentBadgeColors[table.colorAccent]
              )}
            >
              {table.rows.length} {table.rows.length === 1 ? 'baris' : 'baris'}
            </span>
            {table.isPrimitiveArray && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 font-mono">
                array primitif
              </span>
            )}
            {table.isKeyValue && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 font-mono">
                key-value
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400" onClick={(e) => e.stopPropagation()}>
          <span className="hidden sm:inline font-mono">
            {visibleColumns.length} dari {table.columns.length} kolom
          </span>
        </div>
      </div>

      {/* Konten Section (Toolbar + Kesamaan + Tabel) */}
      {!isCollapsed && (
        <>
          {/* Toolbar Kesamaan Data (Switch, Slider, Dropdown Abaikan, Legenda) */}
          <SimilarityToolbar
            options={similarityOptions}
            allColumns={table.columns}
            autoUniqueColumns={similarityAnalysis.autoUniqueColumns}
            onToggleEnabled={toggleSimilarityEnabled}
            onSetThreshold={setSimilarityThreshold}
            onToggleIgnoredColumn={toggleIgnoredColumn}
            onApplyAutoIgnored={applyAutoIgnoredColumns}
            onClearIgnored={clearIgnoredColumns}
            onSetApplyToLevel1And2={setApplyIgnoredToLevel1And2}
            onSetSortByGroup={setSortByGroup}
            onToggleShowRepeatedChips={toggleShowRepeatedChips}
          />

          {/* Panel Ringkasan Kesamaan (Level 1, 2, 3) */}
          {similarityOptions.enabled && (
            <SimilarityPanel
              analysis={similarityAnalysis}
              tableTitle={table.title}
              rows={table.rows}
              settings={settings}
              onScrollToColumn={handleScrollToColumn}
              onCompareRows={onCompareRows}
            />
          )}

          {/* Toolbar Standar Kolom (Search, Show/Hide Kolom, Density, Export) */}
          <ColumnToolbar
            tableTitle={table.title}
            allColumns={table.columns}
            visibleColumns={visibleColumns}
            onToggleColumn={handleToggleColumn}
            onSelectAllColumns={handleSelectAllColumns}
            onSelectNoneColumns={handleSelectNoneColumns}
            globalSearch={globalSearch}
            onGlobalSearchChange={setGlobalSearch}
            showColumnFilters={showColumnFilters}
            onToggleColumnFilters={() => setShowColumnFilters(!showColumnFilters)}
            highlightDiffColumns={highlightDiffColumns}
            onToggleHighlightDiff={() => setHighlightDiffColumns(!highlightDiffColumns)}
            density={density}
            onDensityChange={setDensity}
            currentRows={table.rows}
          />

          {/* Tabel Inti */}
          <DataTable
            rows={table.rows}
            columns={table.columns}
            visibleColumns={visibleColumns}
            colorAccent={table.colorAccent}
            density={density}
            globalSearch={globalSearch}
            showColumnFilters={showColumnFilters}
            highlightDiffColumns={highlightDiffColumns}
            settings={settings}
            selectedRowIndices={selectedRowIndices}
            onToggleSelectRow={handleToggleSelectRow}
            onSelectAllRows={handleSelectAllRows}
            onClearSelectedRows={handleClearSelectedRows}
            similarityAnalysis={similarityAnalysis}
            similarityOptions={similarityOptions}
            flashedColumn={flashedColumn}
            flashedRowIndex={flashedRowIndex}
            onScrollToPartnerRow={handleScrollToPartnerRow}
          />

          {/* Panel Debug jika URL ?debug=1 */}
          <DebugSimilarityPanel
            rows={table.rows}
            columns={table.columns}
            options={similarityOptions}
            analysis={similarityAnalysis}
          />

          {/* Floating Action Bar jika 2 atau lebih baris dipilih */}
          {selectedRowIndices.length >= 2 && (
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900 dark:bg-slate-800 text-white px-5 py-3 rounded-full shadow-2xl border border-slate-700/80 flex items-center gap-4 text-xs sm:text-sm animate-in fade-in slide-in-from-bottom-4">
              <span className="font-medium text-slate-200">
                <span className="font-bold text-white text-base mr-1">{selectedRowIndices.length}</span>{' '}
                baris dipilih
              </span>

              <div className="h-4 w-px bg-slate-700" />

              <button
                onClick={() => {
                  const chosen = selectedRowIndices.map((idx) => table.rows[idx]);
                  onCompareRows(chosen, table.title);
                }}
                className="px-3.5 py-1.5 rounded-full bg-indigo-600 hover:bg-indigo-500 font-semibold text-white shadow-sm transition-colors flex items-center gap-1.5"
              >
                <Layers className="w-4 h-4" />
                <span>Bandingkan Baris</span>
              </button>

              <button
                onClick={handleClearSelectedRows}
                className="text-slate-400 hover:text-white transition-colors underline-offset-4 hover:underline"
              >
                Batal
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
