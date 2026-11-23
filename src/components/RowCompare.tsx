'use client';

import React, { useState, useMemo } from 'react';
import { X, Layers } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4 md:p-6 animate-in fade-in duration-200">
      <div className="w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-6xl bg-white dark:bg-slate-900 rounded-none sm:rounded-2xl shadow-2xl border-0 sm:border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden">
        {/* Header Modal - Touch Friendly */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/80 dark:bg-slate-900/80 shrink-0">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div className="truncate">
              <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2 truncate">
                <span>Perbandingan Baris</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-mono text-slate-500 truncate">
                  {tableTitle}
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Membandingkan <span className="font-semibold text-slate-700 dark:text-slate-300">{rows.length}</span> baris
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Tutup modal"
            className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar Ringkasan & Filter */}
        <div className="px-4 sm:px-6 py-3 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs bg-white dark:bg-slate-900 shrink-0">
          {/* Ringkasan Jumlah Perbedaan */}
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-medium text-amber-600 dark:text-amber-400">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              {diffCount} berbeda
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-500 dark:text-slate-400">
              <span className="w-2 h-2 rounded-full bg-slate-400" />
              {sameCount} sama
            </span>
          </div>

          {/* Toggle Filter Tampilan */}
          <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg p-0.5 bg-slate-50 dark:bg-slate-800/60 overflow-x-auto">
            <button
              onClick={() => setFilterMode('all')}
              className={clsx(
                'px-2.5 py-1 rounded text-xs transition-colors whitespace-nowrap min-h-[32px] sm:min-h-0',
                filterMode === 'all'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-medium shadow-xs'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              )}
            >
              Semua ({fields.length})
            </button>
            <button
              onClick={() => setFilterMode('diff-only')}
              className={clsx(
                'px-2.5 py-1 rounded text-xs transition-colors whitespace-nowrap min-h-[32px] sm:min-h-0',
                filterMode === 'diff-only'
                  ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-semibold shadow-xs'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              )}
            >
              Hanya Beda ({diffCount})
            </button>
            <button
              onClick={() => setFilterMode('same-only')}
              className={clsx(
                'px-2.5 py-1 rounded text-xs transition-colors whitespace-nowrap min-h-[32px] sm:min-h-0',
                filterMode === 'same-only'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-medium shadow-xs'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              )}
            >
              Hanya Sama ({sameCount})
            </button>
          </div>
        </div>

        {/* Tabel Komparasi */}
        <div className="flex-1 overflow-auto p-4 sm:p-6">
          <table className="min-w-full text-left text-xs border-collapse">
            <thead className="sticky top-0 bg-slate-100 dark:bg-slate-800 shadow-2xs z-10">
              <tr className="border-b border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-300">
                <th className="px-3 py-2 w-48 min-w-[140px] uppercase tracking-wider text-[11px]">Field</th>
                {rows.map((_, idx) => (
                  <th key={idx} className="px-3 py-2 min-w-[180px] border-l border-slate-200 dark:border-slate-700">
                    Baris #{idx + 1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
              {displayedFields.map((field) => (
                <tr
                  key={field.path}
                  className={clsx(
                    'transition-colors',
                    field.isDifferent
                      ? 'bg-amber-50/50 dark:bg-amber-950/20 hover:bg-amber-100/50'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  )}
                >
                  <td className="px-3 py-2 font-mono font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      {field.isDifferent && (
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                      )}
                      <span>{field.path}</span>
                    </div>
                  </td>
                  {field.values.map((val, valIdx) => (
                    <td
                      key={valIdx}
                      className={clsx(
                        'px-3 py-2 border-l border-slate-100 dark:border-slate-800/60',
                        field.isDifferent && 'font-medium'
                      )}
                    >
                      <CellRenderer
                        value={val}
                        columnName={field.path}
                        settings={settings}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
