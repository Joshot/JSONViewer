'use client';

import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Layers,
  Sparkles,
  CheckCircle2,
  Copy,
  ExternalLink,
  ChevronUp,
} from 'lucide-react';
import {
  AppSettings,
  ColumnSimilarityLevel1,
  ColumnSimilarityLevel2,
  RowSimilarityGroup,
  SimilarityAnalysisResult,
} from '@/types';
import { CellRenderer } from './CellRenderer';
import clsx from 'clsx';

interface SimilarityPanelProps {
  analysis: SimilarityAnalysisResult;
  tableTitle: string;
  rows: Record<string, unknown>[];
  settings: AppSettings;
  onScrollToColumn: (col: string) => void;
  onCompareRows: (selectedRows: Record<string, unknown>[], title: string) => void;
}

export function SimilarityPanel({
  analysis,
  tableTitle,
  rows,
  settings,
  onScrollToColumn,
  onCompareRows,
}: SimilarityPanelProps) {
  const [isPanelCollapsed, setIsPanelCollapsed] = useState(false);
  const [showAllLevel2, setShowAllLevel2] = useState(false);
  const [isLevel2Collapsed, setIsLevel2Collapsed] = useState(false);

  const { level1Columns, level2Columns, level3Groups } = analysis;

  // Pisahkan param level 1 menjadi nilai non-null dan null
  const level1NonNull = level1Columns.filter((c) => !c.isNull);
  const level1Null = level1Columns.filter((c) => c.isNull);

  // Kumpulkan semua item level 2 untuk ditampilkan
  const level2Items: {
    column: string;
    value: unknown;
    rowIndices: number[];
    colorClass: string;
  }[] = [];

  analysis.level2Columns.forEach((colData, colName) => {
    colData.repeatedGroups.forEach((grp) => {
      level2Items.push({
        column: colName,
        value: grp.value,
        rowIndices: grp.rowIndices,
        colorClass: grp.colorClass,
      });
    });
  });

  const displayedLevel2 = showAllLevel2 ? level2Items : level2Items.slice(0, 10);

  // Jika tidak ada kesamaan terdeteksi sama sekali
  if (level1Columns.length === 0 && level2Items.length === 0 && level3Groups.length === 0) {
    return null;
  }

  return (
    <div className="border-b border-indigo-100 dark:border-slate-800 bg-white dark:bg-slate-900 transition-all overflow-hidden text-xs">
      {/* Header Panel Ringkasan Kesamaan (Collapsible) */}
      <div
        onClick={() => setIsPanelCollapsed(!isPanelCollapsed)}
        className="px-4 py-2.5 flex items-center justify-between cursor-pointer bg-slate-50/70 dark:bg-slate-900/60 hover:bg-slate-100/60 dark:hover:bg-slate-850/60 transition-colors select-none"
      >
        <div className="flex items-center gap-2">
          <button className="text-slate-400 p-0.5">
            {isPanelCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Kesamaan Data:
            </span>
            <span className="text-slate-600 dark:text-slate-400">
              <strong className="text-emerald-700 dark:text-emerald-400 font-bold">{level1Columns.length}</strong> param sama di semua baris
              {level3Groups.length > 0 && (
                <>
                  , <strong className="text-indigo-600 dark:text-indigo-400 font-bold">{level3Groups.length}</strong> kelompok baris mirip
                </>
              )}
            </span>
          </div>
        </div>

        <span className="text-[11px] text-slate-400">
          {isPanelCollapsed ? 'Buka ringkasan' : 'Tutup ringkasan'}
        </span>
      </div>

      {!isPanelCollapsed && (
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* KARTU 1: Param Sama di SEMUA Baris (Level 1) */}
            <div className="p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/30 dark:bg-emerald-950/20 space-y-3 flex flex-col">
              <div className="flex items-center justify-between pb-2 border-b border-emerald-200/60 dark:border-emerald-800/60">
                <div className="flex items-center gap-1.5 font-bold text-emerald-800 dark:text-emerald-300">
                  <span className="w-4 h-4 rounded text-[11px] font-mono font-bold bg-emerald-200 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 flex items-center justify-center">
                    =
                  </span>
                  <span>Param Sama di Semua Baris ({level1Columns.length})</span>
                </div>
              </div>

              {level1NonNull.length === 0 && level1Null.length === 0 ? (
                <p className="text-slate-400 text-[11px]">Tidak ada param yang sama di semua baris.</p>
              ) : (
                <div className="space-y-2 flex-1 max-h-64 overflow-y-auto pr-1">
                  {/* Nilai Berisi (Non-Null) */}
                  <div className="flex flex-wrap gap-1.5">
                    {level1NonNull.map((col) => (
                      <button
                        key={col.column}
                        onClick={() => onScrollToColumn(col.column)}
                        title="Klik untuk menuju kolom ini di tabel"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/80 hover:border-emerald-500 shadow-2xs transition-all text-left group"
                      >
                        <span className="font-mono font-bold text-slate-700 dark:text-slate-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                          {col.column}
                        </span>
                        <span className="text-slate-400">=</span>
                        <div className="overflow-hidden max-w-[160px]">
                          <CellRenderer
                            value={col.sampleValue}
                            columnName={col.column}
                            settings={settings}
                          />
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Sub-grup Sama-sama kosong (null) */}
                  {level1Null.length > 0 && (
                    <div className="pt-2 border-t border-emerald-200/40 dark:border-emerald-800/40">
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                        Sama-sama kosong (null):
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {level1Null.map((col) => (
                          <button
                            key={col.column}
                            onClick={() => onScrollToColumn(col.column)}
                            className="px-2 py-0.5 rounded text-[11px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                          >
                            {col.column}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* KARTU 2: Param Sama di SEBAGIAN Baris (Level 2) */}
            <div className="p-3.5 rounded-xl border border-sky-200 dark:border-sky-800/60 bg-sky-50/30 dark:bg-sky-950/20 space-y-3 flex flex-col">
              <div className="flex items-center justify-between pb-2 border-b border-sky-200/60 dark:border-sky-800/60">
                <div className="flex items-center gap-1.5 font-bold text-sky-800 dark:text-sky-300">
                  <Sparkles className="w-4 h-4 text-sky-600" />
                  <span>Param Sama di Sebagian Baris ({level2Items.length})</span>
                </div>
              </div>

              {level2Items.length === 0 ? (
                <p className="text-slate-400 text-[11px]">Tidak ada nilai berulang pada sebagian baris.</p>
              ) : (
                <div className="space-y-1.5 flex-1 max-h-64 overflow-y-auto pr-1">
                  {displayedLevel2.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => onScrollToColumn(item.column)}
                      className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 cursor-pointer hover:border-sky-400 transition-colors"
                    >
                      <div className="flex items-center gap-1.5 overflow-hidden">
                        <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 shrink-0">
                          {item.column}:
                        </span>
                        <div className="truncate">
                          <CellRenderer
                            value={item.value}
                            columnName={item.column}
                            settings={settings}
                          />
                        </div>
                      </div>

                      <span
                        className={clsx(
                          'px-2 py-0.5 rounded text-[10px] font-mono font-bold shrink-0',
                          item.colorClass
                        )}
                      >
                        baris {item.rowIndices.map((i) => `#${i + 1}`).join(', ')}
                      </span>
                    </div>
                  ))}

                  {level2Items.length > 10 && (
                    <button
                      onClick={() => setShowAllLevel2(!showAllLevel2)}
                      className="w-full text-center py-1 text-xs text-sky-600 dark:text-sky-400 font-semibold hover:underline"
                    >
                      {showAllLevel2 ? 'Tampilkan lebih sedikit' : `Lihat semua (${level2Items.length})`}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* KARTU 3: Kelompok Baris Kembar / Mirip (Level 3) */}
            <div className="p-3.5 rounded-xl border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/30 dark:bg-indigo-950/20 space-y-3 flex flex-col">
              <div className="flex items-center justify-between pb-2 border-b border-indigo-200/60 dark:border-indigo-800/60">
                <div className="flex items-center gap-1.5 font-bold text-indigo-800 dark:text-indigo-300">
                  <Layers className="w-4 h-4 text-indigo-600" />
                  <span>Kelompok Baris Kembar ({level3Groups.length})</span>
                </div>
              </div>

              {level3Groups.length === 0 ? (
                <p className="text-slate-400 text-[11px]">
                  Tidak ada kelompok baris yang mencapai ambang batas kemiripan.
                </p>
              ) : (
                <div className="space-y-2 flex-1 max-h-64 overflow-y-auto pr-1">
                  {level3Groups.map((grp) => (
                    <div
                      key={grp.groupId}
                      className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 shadow-2xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            style={{ borderColor: grp.colorHex }}
                            className={clsx(
                              'w-5 h-5 rounded-md flex items-center justify-center font-mono font-bold text-[11px] border',
                              grp.colorBadgeClass
                            )}
                          >
                            {grp.groupId}
                          </span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            Baris {grp.rowIndices.map((i) => `#${i + 1}`).join(', ')}
                          </span>
                        </div>

                        {/* Tombol Bandingkan langsung */}
                        <button
                          onClick={() => {
                            const chosen = grp.rowIndices.map((idx) => rows[idx]);
                            onCompareRows(chosen, `${tableTitle} (Kelompok ${grp.groupId})`);
                          }}
                          className="px-2 py-1 rounded bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 font-semibold text-[10px] flex items-center gap-1 transition-colors"
                        >
                          <Layers className="w-3 h-3" />
                          <span>Bandingkan</span>
                        </button>
                      </div>

                      <div className="text-[11px] text-slate-500 dark:text-slate-400 space-y-0.5">
                        <p>
                          Sama di <strong className="text-slate-700 dark:text-slate-300">{grp.matchingFieldCount}</strong> dari{' '}
                          <strong className="text-slate-700 dark:text-slate-300">{grp.totalFieldCount}</strong> field
                          {grp.isExact && (
                            <span className="ml-1.5 font-bold text-emerald-600 dark:text-emerald-400">
                              (100% Sama persis)
                            </span>
                          )}
                        </p>
                        {grp.differentFields.length > 0 && (
                          <p className="truncate text-amber-700 dark:text-amber-400">
                            Beda di: <span className="font-mono">{grp.differentFields.join(', ')}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
