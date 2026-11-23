'use client';

import React, { useState } from 'react';
import { ChevronRight, ChevronDown, Sparkles } from 'lucide-react';
import { AppSettings } from '@/types';
import { extractUnionColumns } from '@/lib/detectTables';
import { CellRenderer } from './CellRenderer';
import { Badge } from './Badge';
import clsx from 'clsx';

interface NestedCellProps {
  value: unknown;
  columnName?: string;
  isParsedJson?: boolean;
  rawString?: string;
  settings: AppSettings;
}

export function NestedCell({
  value,
  columnName,
  isParsedJson = false,
  rawString,
  settings,
}: NestedCellProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  // Label ringkas untuk tombol: misal "{ 3 keys }" atau "[ 5 items ]"
  let summaryLabel = 'Object';
  let isArray = false;
  let itemCount = 0;

  if (Array.isArray(value)) {
    isArray = true;
    itemCount = value.length;
    summaryLabel = `[ ${itemCount} items ]`;
  } else if (value && typeof value === 'object') {
    const keys = Object.keys(value as Record<string, unknown>);
    itemCount = keys.length;
    summaryLabel = `{ ${itemCount} keys }`;
  }

  return (
    <div className="inline-block text-left">
      <div className="flex items-center gap-1.5 flex-wrap">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsExpanded(!isExpanded);
          }}
          className={clsx(
            'inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-mono font-medium border transition-colors',
            isExpanded
              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-300 dark:border-indigo-800'
              : 'bg-slate-100/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200/70 dark:hover:bg-slate-700/70'
          )}
          title="Klik untuk melihat isi"
        >
          {isExpanded ? (
            <ChevronDown className="w-3 h-3 text-indigo-500" />
          ) : (
            <ChevronRight className="w-3 h-3 text-slate-400" />
          )}
          <span>{summaryLabel}</span>
        </button>

        {isParsedJson && (
          <Badge
            variant="purple"
            size="xs"
            title={rawString ? `Parsed dari JSON string: ${rawString.slice(0, 100)}...` : 'Hasil deep parse'}
            className="flex items-center gap-0.5 text-[10px] py-0"
          >
            <Sparkles className="w-2.5 h-2.5" />
            <span>parsed</span>
          </Badge>
        )}
      </div>

      {/* Konten Ter-expand */}
      {isExpanded && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="mt-2 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-x-auto max-w-xl animate-in fade-in zoom-in-95"
        >
          {/* Kasus 1: Array of Objects -> Mini Table */}
          {isArray && Array.isArray(value) && value.length > 0 && typeof value[0] === 'object' && value[0] !== null ? (
            <div className="max-h-60 overflow-auto">
              {(() => {
                const rows = value as Record<string, unknown>[];
                const cols = extractUnionColumns(rows);
                return (
                  <table className="min-w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850">
                        <th className="px-2 py-1 text-[10px] font-mono text-slate-400">#</th>
                        {cols.map((col) => (
                          <th key={col} className="px-2 py-1 font-semibold text-slate-600 dark:text-slate-300">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {rows.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                          <td className="px-2 py-1 font-mono text-[10px] text-slate-400">{idx + 1}</td>
                          {cols.map((col) => (
                            <td key={col} className="px-2 py-1 whitespace-nowrap">
                              <CellRenderer
                                value={row[col]}
                                columnName={col}
                                settings={settings}
                                isNested
                              />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                );
              })()}
            </div>
          ) : isArray && Array.isArray(value) ? (
            /* Kasus 2: Array primitif */
            <div className="flex flex-wrap gap-1 max-h-40 overflow-auto">
              {value.map((item, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono text-[11px]"
                >
                  {String(item)}
                </span>
              ))}
            </div>
          ) : (
            /* Kasus 3: Object biasa -> Key-Value List */
            <div className="space-y-1 max-h-60 overflow-auto">
              {Object.entries(value as Record<string, unknown>).map(([k, v]) => (
                <div key={k} className="flex items-start gap-2 text-xs font-mono py-0.5 border-b border-slate-100/60 dark:border-slate-800/60 last:border-0">
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400 shrink-0">{k}:</span>
                  <div className="overflow-hidden">
                    <CellRenderer value={v} columnName={k} settings={settings} isNested />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
