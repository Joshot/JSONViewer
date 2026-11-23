'use client';

import React, { useState } from 'react';
import { ChevronRight, ChevronDown, Copy, Check, ChevronsDownUp, ChevronsUpDown } from 'lucide-react';
import { useToast } from './Toast';
import clsx from 'clsx';

interface TreeViewProps {
  data: unknown;
}

interface TreeNodeProps {
  label: string | number;
  value: unknown;
  path: string;
  defaultExpanded?: boolean;
  expandAll?: boolean | null;
  onCopyPath: (p: string) => void;
}

function TreeNode({
  label,
  value,
  path,
  defaultExpanded = true,
  expandAll = null,
  onCopyPath,
}: TreeNodeProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  // Jika tombol expandAll / collapseAll ditekan
  React.useEffect(() => {
    if (expandAll !== null) {
      setIsExpanded(expandAll);
    }
  }, [expandAll]);

  const isObject = value !== null && typeof value === 'object';
  const isArray = Array.isArray(value);

  // Render nilai primitif dengan syntax highlight
  const renderPrimitive = (val: unknown) => {
    if (val === null) {
      return <span className="text-slate-400 font-semibold italic">null</span>;
    }
    if (val === undefined) {
      return <span className="text-slate-400 italic">undefined</span>;
    }
    if (typeof val === 'boolean') {
      return <span className="text-amber-600 dark:text-amber-400 font-semibold">{val ? 'true' : 'false'}</span>;
    }
    if (typeof val === 'number') {
      return <span className="text-sky-600 dark:text-sky-400">{val}</span>;
    }
    if (typeof val === 'string') {
      return <span className="text-emerald-600 dark:text-emerald-400">&quot;{val}&quot;</span>;
    }
    return <span>{String(val)}</span>;
  };

  if (!isObject) {
    return (
      <div className="flex items-baseline gap-2 py-0.5 hover:bg-slate-100/60 dark:hover:bg-slate-800/40 px-2 rounded group font-mono text-xs">
        <button
          onClick={() => onCopyPath(path)}
          title={`Klik untuk salin path: ${path}`}
          className="text-indigo-600 dark:text-indigo-400 font-medium hover:underline text-left shrink-0"
        >
          {label}:
        </button>
        <div className="break-all">{renderPrimitive(value)}</div>
      </div>
    );
  }

  const entries = isArray
    ? (value as unknown[]).map((v, i) => [i, v] as [number, unknown])
    : Object.entries(value as Record<string, unknown>);

  const count = entries.length;

  return (
    <div className="font-mono text-xs">
      <div className="flex items-center gap-1.5 py-1 hover:bg-slate-100/60 dark:hover:bg-slate-800/40 px-1.5 rounded group select-none">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
        >
          {isExpanded ? (
            <ChevronDown className="w-3.5 h-3.5" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5" />
          )}
        </button>

        <button
          onClick={() => onCopyPath(path)}
          title={`Klik untuk salin path: ${path}`}
          className="font-semibold text-slate-800 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          {label}
        </button>

        <span className="text-slate-400 text-[11px]">
          {isArray ? `[ ${count} items ]` : `{ ${count} keys }`}
        </span>
      </div>

      {isExpanded && (
        <div className="pl-5 border-l border-slate-200/80 dark:border-slate-800 ml-3 my-0.5 space-y-0.5">
          {entries.map(([k, v]) => {
            const nextPath = isArray
              ? `${path}[${k}]`
              : path
              ? `${path}.${k}`
              : String(k);
            return (
              <TreeNode
                key={String(k)}
                label={k}
                value={v}
                path={nextPath}
                expandAll={expandAll}
                onCopyPath={onCopyPath}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

export function TreeView({ data }: TreeViewProps) {
  const { showToast } = useToast();
  const [expandAll, setExpandAll] = useState<boolean | null>(null);

  const handleCopyPath = (path: string) => {
    navigator.clipboard.writeText(path || 'root');
    showToast(`Path "${path || 'root'}" disalin ke clipboard!`, 'info');
  };

  if (!data) {
    return (
      <div className="p-8 text-center text-slate-400 text-sm">
        Tidak ada data untuk ditampilkan.
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
      {/* Control bar */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800 text-xs">
        <span className="font-semibold text-slate-700 dark:text-slate-300">
          JSON Tree Structure
        </span>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setExpandAll(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
          >
            <ChevronsUpDown className="w-3.5 h-3.5" />
            <span>Expand All</span>
          </button>
          <button
            onClick={() => setExpandAll(false)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
          >
            <ChevronsDownUp className="w-3.5 h-3.5" />
            <span>Collapse All</span>
          </button>
        </div>
      </div>

      {/* Tree items */}
      <div className="overflow-x-auto py-2">
        <TreeNode
          label="root"
          value={data}
          path=""
          defaultExpanded={true}
          expandAll={expandAll}
          onCopyPath={handleCopyPath}
        />
      </div>
    </div>
  );
}
