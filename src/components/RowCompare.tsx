'use client';

import React, { useState, useMemo } from 'react';
import { X, Layers, Filter, CheckCircle2, AlertCircle } from 'lucide-react';
import { AppSettings } from '@/types';
import { compareSelectedRows } from '@/lib/diff';
import { CellRenderer } from './CellRenderer';
import clsx from 'clsx';

interface RowCompareProps {
  isOpen: boolean;
  onClose: () => void;
  rows: Record<string, unknown>[];
  tableTitle: string;
  settings: AppSettings;
}

type FilterMode = 'all' | 'diff-only' | 'same-only';

export function RowCompare({
  isOpen,
  onClose,
  rows,
  tableTitle,
  settings,
}: RowCompareProps) {
  const [filterMode, setFilterMode] = useState<FilterMode>('all');

  const { fields, diffCount, sameCount } = useMemo(() => {
    return compareSelectedRows(rows, settings.autoParseJsonStrings);
  }, [rows, settings.autoParseJsonStrings]);

  const displayedFields = useMemo(() => {
    if (filterMode === 'diff-only') {
      return fields.filter((f) => f.isDifferent);
    }
    if (filterMode === 'same-only') {
      return fields.filter((f) => !f.isDifferent);
    }
    return fields;
  }, [fields, filterMode]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="w-full max-w-6xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden">
        {/* Header Modal */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <span>Perbandingan Baris</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-mono text-slate-500">
                  {tableTitle}
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Membandingkan <span className="font-semibold text-slate-700 dark:text-slate-300">{rows.length}</span> baris terpilih
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar Ringkasan & Filter */}
        <div className="px-6 py-3 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs bg-white dark:bg-slate-900">
          {/* Ringkasan Jumlah Perbedaan */}
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-medium text-amber-600 dark:text-amber-400">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              {diffCount} field berbeda
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-500 dark:text-slate-400">
              <span className="w-2 h-2 rounded-full bg-slate-400" />
              {sameCount} field sama
            </span>
          </div>

          {/* Toggle Filter Tampilan */}
          <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg p-0.5 bg-slate-50 dark:bg-slate-800/60">
            <button
              onClick={() => setFilterMode('all')}
              className={clsx(
                'px-2.5 py-1 rounded text-xs transition-colors',
                filterMode === 'all'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-medium shadow-sm'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              )}
            >
              Semua Field ({fields.length})
            </button>
            <button
              onClick={() => setFilterMode('diff-only')}
              className={clsx(
                'px-2.5 py-1 rounded text-xs transition-colors',
                filterMode === 'diff-only'
                  ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-semibold shadow-sm'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              )}
            >
              Hanya yang Berbeda ({diffCount})
            </button>
            <button
              onClick={() => setFilterMode('same-only')}
              className={clsx(
                'px-2.5 py-1 rounded text-xs transition-colors',
                filterMode === 'same-only'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-medium shadow-sm'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              )}
            >
              Hanya yang Sama ({sameCount})
            </button>
          </div>
        </div>

        {/* Tabel Komparasi */}
        <div className="flex-1 overflow-auto p-6">
          <table className="min-w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-400 bg-slate-50 dark:bg-slate-850">
                <th className="sticky top-0 left-0 z-20 bg-slate-50 dark:bg-slate-850 px-4 py-2.5 w-64 border-r border-slate-200 dark:border-slate-800">
                  Nama Field
                </th>
                {rows.map((_, idx) => (
                  <th
                    key={idx}
                    className="sticky top-0 z-10 bg-slate-50 dark:bg-slate-850 px-4 py-2.5 font-semibold text-slate-700 dark:text-slate-300 border-r border-slate-200/50 dark:border-slate-800/50 last:border-r-0"
                  >
                    Baris #{idx + 1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {displayedFields.length === 0 ? (
                <tr>
                  <td
                    colSpan={rows.length + 1}
                    className="px-4 py-12 text-center text-slate-400 text-sm"
                  >
                    Tidak ada field yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                displayedFields.map((field) => (
                  <tr
                    key={field.path}
                    className={clsx(
                      'transition-colors',
                      field.isDifferent
                        ? 'bg-amber-50/50 dark:bg-amber-950/20 hover:bg-amber-100/50 dark:hover:bg-amber-950/30'
                        : 'opacity-60 hover:opacity-100 hover:bg-slate-50/40 dark:hover:bg-slate-850/40'
                    )}
                  >
                    {/* Kolom Kiri: Nama Field */}
                    <td
                      className={clsx(
                        'sticky left-0 z-10 px-4 py-2.5 font-mono text-xs border-r border-slate-200 dark:border-slate-800 font-medium whitespace-nowrap',
                        field.isDifferent
                          ? 'bg-amber-50/80 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                          : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                      )}
                    >
                      <div className="flex items-center gap-1.5">
                        {field.isDifferent ? (
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                        ) : (
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600 shrink-0" />
                        )}
                        <span>{field.path}</span>
                      </div>
                    </td>

                    {/* Kolom Tiap Baris */}
                    {field.values.map((val, rowIdx) => (
                      <td
                        key={rowIdx}
                        className={clsx(
                          'px-4 py-2.5 border-r border-slate-100 dark:border-slate-800/40 last:border-r-0 whitespace-nowrap'
                        )}
                      >
                        <CellRenderer
                          value={val}
                          columnName={field.path.split('.').pop()}
                          settings={settings}
                        />
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
