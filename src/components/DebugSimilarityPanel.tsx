'use client';

import React, { useState, useEffect } from 'react';
import { Bug, ChevronDown, ChevronRight } from 'lucide-react';
import { SimilarityAnalysisResult, SimilarityOptions } from '@/types';
import { valueKey } from '@/lib/similarity';

interface DebugSimilarityPanelProps {
  rows: Record<string, unknown>[];
  columns: string[];
  options: SimilarityOptions;
  analysis: SimilarityAnalysisResult;
}

export function DebugSimilarityPanel({
  rows,
  columns,
  options,
  analysis,
}: DebugSimilarityPanelProps) {
  const [isDebugMode, setIsDebugMode] = useState(false);
  const [isOpen, setIsOpen] = useState(true);
  const [selectedColumn, setSelectedColumn] = useState<string>(columns[0] || '');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('debug') === '1' || params.get('debug') === 'true') {
        setIsDebugMode(true);
      }
    }
  }, []);

  if (!isDebugMode) return null;

  const ignoredSet = new Set(options.ignoredColumns || []);
  const evaluatedColumns = columns.filter((c) => !ignoredSet.has(c));

  return (
    <div className="mx-4 my-3 p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 rounded-lg text-xs font-mono text-slate-800 dark:text-slate-200">
      <div
        className="flex items-center justify-between cursor-pointer select-none"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold">
          <Bug className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <span>DEBUG KESAMAAN DATA (?debug=1 aktif)</span>
        </div>
        <button className="text-amber-700 dark:text-amber-400">
          {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </div>

      {isOpen && (
        <div className="mt-3 space-y-3 pt-2 border-t border-amber-200 dark:border-amber-800/80">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <div className="bg-white/80 dark:bg-slate-900/80 p-2 rounded border border-amber-200 dark:border-amber-900">
              <span className="font-semibold text-amber-900 dark:text-amber-200">Info Dasar:</span>
              <div>Total Baris: {rows.length}</div>
              <div>Total Kolom: {columns.length}</div>
              <div>Threshold: {options.threshold > 1 ? options.threshold : Math.round(options.threshold * 100)}%</div>
            </div>

            <div className="bg-white/80 dark:bg-slate-900/80 p-2 rounded border border-amber-200 dark:border-amber-900">
              <span className="font-semibold text-amber-900 dark:text-amber-200">Kolom Dievaluasi:</span>
              <div>Jumlah: {evaluatedColumns.length} / {columns.length}</div>
              <div>Diabaikan: {options.ignoredColumns.length > 0 ? options.ignoredColumns.join(', ') : '(tidak ada)'}</div>
            </div>

            <div className="bg-white/80 dark:bg-slate-900/80 p-2 rounded border border-amber-200 dark:border-amber-900">
              <span className="font-semibold text-amber-900 dark:text-amber-200">Hasil Level 1 & 3:</span>
              <div>Level 1 Identik: {analysis.level1IdenticalColumns.size} kolom</div>
              <div>Kelompok Level 3: {analysis.level3Groups.length} kelompok</div>
            </div>
          </div>

          {/* Level 3 Group Details */}
          {analysis.level3Groups.length > 0 && (
            <div className="bg-white/80 dark:bg-slate-900/80 p-2 rounded border border-amber-200 dark:border-amber-900">
              <span className="font-semibold text-amber-900 dark:text-amber-200">Detail Kelompok Level 3:</span>
              <ul className="list-disc list-inside mt-1 space-y-1">
                {analysis.level3Groups.map((g) => (
                  <li key={g.groupId}>
                    <span className="font-bold">Grup {g.groupId}</span>: baris [{g.rowIndices.map((i) => `#${i + 1}`).join(', ')}] — {g.similarityPercent}% mirip {g.isExact ? '(100% sama)' : `(beda field: ${g.differentFields.join(', ') || 'none'})`}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* ValueKey Inspector */}
          <div className="bg-white/80 dark:bg-slate-900/80 p-2 rounded border border-amber-200 dark:border-amber-900">
            <div className="flex items-center gap-2 mb-2">
              <span className="font-semibold text-amber-900 dark:text-amber-200">Inspeksi Nilai Mentah vs valueKey:</span>
              <select
                value={selectedColumn}
                onChange={(e) => setSelectedColumn(e.target.value)}
                className="px-2 py-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded text-xs"
              >
                {columns.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="max-h-48 overflow-y-auto space-y-1 border-t border-slate-200 dark:border-slate-800 pt-2">
              {rows.slice(0, 10).map((row, idx) => {
                const rawVal = row[selectedColumn];
                const keyStr = valueKey(rawVal);
                return (
                  <div key={idx} className="flex flex-wrap gap-2 text-[11px] py-0.5 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400 w-12 font-bold">Baris #{idx + 1}:</span>
                    <span className="text-slate-600 dark:text-slate-400">
                      raw: <code className="text-slate-900 dark:text-slate-100">{JSON.stringify(rawVal)}</code>
                    </span>
                    <span className="text-indigo-600 dark:text-indigo-400">
                      valueKey: <code>{keyStr}</code>
                    </span>
                  </div>
                );
              })}
              {rows.length > 10 && (
                <div className="text-[10px] text-slate-400 italic">... dan {rows.length - 10} baris lainnya</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
