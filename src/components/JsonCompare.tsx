'use client';

import React, { useState, useMemo } from 'react';
import { GitCompare, ArrowRight, Plus, Minus, RefreshCw, Check, Eye, EyeOff } from 'lucide-react';
import { AppSettings, JsonDiffResult } from '@/types';
import { parseJsonSafe } from '@/lib/parseJson';
import { diffTwoJsons } from '@/lib/diff';
import { CellRenderer } from './CellRenderer';
import { useToast } from './Toast';
import clsx from 'clsx';

interface JsonCompareProps {
  initialJsonA?: string;
  settings: AppSettings;
}

export function JsonCompare({ initialJsonA = '', settings }: JsonCompareProps) {
  const { showToast } = useToast();
  const [textA, setTextA] = useState(initialJsonA);
  const [textB, setTextB] = useState('');
  const [matchKey, setMatchKey] = useState<string>('');
  const [hideSame, setHideSame] = useState<boolean>(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [diffResults, setDiffResults] = useState<{
    diffs: JsonDiffResult[];
    summary: { added: number; removed: number; changed: number; same: number };
  } | null>(null);

  // Cari kemungkinan key unik untuk opsi "Match rows by"
  const potentialKeys = useMemo(() => {
    const keys = new Set<string>();
    const findKeys = (txt: string) => {
      try {
        const parsed = JSON.parse(txt);
        const scan = (obj: unknown) => {
          if (Array.isArray(obj)) {
            obj.forEach((item) => {
              if (item && typeof item === 'object') {
                Object.keys(item).forEach((k) => keys.add(k));
              }
            });
          } else if (obj && typeof obj === 'object') {
            Object.values(obj).forEach(scan);
          }
        };
        scan(parsed);
      } catch {}
    };

    if (textA) findKeys(textA);
    if (textB) findKeys(textB);

    return Array.from(keys);
  }, [textA, textB]);

  const handleCompare = () => {
    const parseA = parseJsonSafe(textA);
    if (!parseA.success) {
      showToast('JSON A tidak valid: ' + parseA.error, 'error');
      return;
    }

    const parseB = parseJsonSafe(textB);
    if (!parseB.success) {
      showToast('JSON B tidak valid: ' + parseB.error, 'error');
      return;
    }

    const res = diffTwoJsons(parseA.data, parseB.data, matchKey || undefined);
    setDiffResults(res);
    showToast('Perbandingan selesai!', 'success');
  };

  const filteredDiffs = useMemo(() => {
    if (!diffResults) return [];
    return diffResults.diffs.filter((item) => {
      if (hideSame && item.status === 'same') return false;
      if (filterStatus !== 'all' && item.status !== filterStatus) return false;
      return true;
    });
  }, [diffResults, hideSame, filterStatus]);

  return (
    <div className="space-y-6">
      {/* Input JSON A & B Berdampingan */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Kolom JSON A */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              JSON A (Original)
            </span>
            <button
              onClick={() => setTextA('')}
              className="text-[11px] text-slate-400 hover:text-rose-500 transition-colors"
            >
              Clear
            </button>
          </div>
          <textarea
            value={textA}
            onChange={(e) => setTextA(e.target.value)}
            placeholder="Paste JSON A di sini..."
            rows={10}
            className="w-full flex-1 p-3 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 resize-y"
            spellCheck={false}
          />
        </div>

        {/* Kolom JSON B */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              JSON B (Modifikasi / Perbandingan)
            </span>
            <button
              onClick={() => setTextB('')}
              className="text-[11px] text-slate-400 hover:text-rose-500 transition-colors"
            >
              Clear
            </button>
          </div>
          <textarea
            value={textB}
            onChange={(e) => setTextB(e.target.value)}
            placeholder="Paste JSON B di sini..."
            rows={10}
            className="w-full flex-1 p-3 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 resize-y"
            spellCheck={false}
          />
        </div>
      </div>

      {/* Control Bar: Match Key & Compare Button */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
        <div className="flex items-center gap-3 flex-wrap">
          <label className="text-slate-600 dark:text-slate-400 font-medium">
            Cocokkan baris array berdasarkan:
          </label>
          <select
            value={matchKey}
            onChange={(e) => setMatchKey(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="">Indeks Baris (Default)</option>
            {potentialKeys.map((k) => (
              <option key={k} value={k}>
                Kolom: {k}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleCompare}
          disabled={!textA.trim() || !textB.trim()}
          className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-md shadow-indigo-600/20 disabled:opacity-40 transition-colors"
        >
          <GitCompare className="w-4 h-4" />
          <span>Bandingkan JSON</span>
        </button>
      </div>

      {/* Hasil Perbandingan (Diff Results) */}
      {diffResults && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden animate-in fade-in">
          {/* Ringkasan Diff */}
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-900/50 text-xs">
            <div className="flex items-center gap-4 flex-wrap">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Ringkasan Diff:
              </span>
              <button
                onClick={() => setFilterStatus(filterStatus === 'added' ? 'all' : 'added')}
                className={clsx(
                  'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition-all',
                  filterStatus === 'added'
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 font-semibold text-emerald-700 dark:text-emerald-400'
                    : 'border-emerald-200 dark:border-emerald-800/60 text-emerald-600 dark:text-emerald-400'
                )}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{diffResults.summary.added} Ditambah</span>
              </button>

              <button
                onClick={() => setFilterStatus(filterStatus === 'removed' ? 'all' : 'removed')}
                className={clsx(
                  'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition-all',
                  filterStatus === 'removed'
                    ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/60 font-semibold text-rose-700 dark:text-rose-400'
                    : 'border-rose-200 dark:border-rose-800/60 text-rose-600 dark:text-rose-400'
                )}
              >
                <Minus className="w-3.5 h-3.5" />
                <span>{diffResults.summary.removed} Dihapus</span>
              </button>

              <button
                onClick={() => setFilterStatus(filterStatus === 'changed' ? 'all' : 'changed')}
                className={clsx(
                  'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition-all',
                  filterStatus === 'changed'
                    ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/60 font-semibold text-amber-700 dark:text-amber-400'
                    : 'border-amber-200 dark:border-amber-800/60 text-amber-600 dark:text-amber-400'
                )}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{diffResults.summary.changed} Berubah</span>
              </button>

              <span className="text-slate-400">
                {diffResults.summary.same} Sama
              </span>
            </div>

            {/* Toggle Sembunyikan yang Sama */}
            <button
              onClick={() => setHideSame(!hideSame)}
              className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              {hideSame ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{hideSame ? 'Tampilkan yang Sama' : 'Sembunyikan yang Sama'}</span>
            </button>
          </div>

          {/* List Perubahan */}
          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs max-h-[600px] overflow-y-auto">
            {filteredDiffs.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                Tidak ada perbedaan yang ditampilkan dengan filter ini.
              </div>
            ) : (
              filteredDiffs.map((diff, idx) => (
                <div
                  key={idx}
                  className={clsx(
                    'p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors',
                    diff.status === 'added' && 'bg-emerald-50/40 dark:bg-emerald-950/20',
                    diff.status === 'removed' && 'bg-rose-50/40 dark:bg-rose-950/20',
                    diff.status === 'changed' && 'bg-amber-50/40 dark:bg-amber-950/20',
                    diff.status === 'same' && 'opacity-60 bg-slate-50/30 dark:bg-slate-900/30'
                  )}
                >
                  {/* Path */}
                  <div className="flex items-center gap-2 min-w-[240px]">
                    <span
                      className={clsx(
                        'w-2 h-2 rounded-full shrink-0',
                        diff.status === 'added' && 'bg-emerald-500',
                        diff.status === 'removed' && 'bg-rose-500',
                        diff.status === 'changed' && 'bg-amber-500',
                        diff.status === 'same' && 'bg-slate-300 dark:bg-slate-600'
                      )}
                    />
                    <span className="font-mono font-medium text-slate-800 dark:text-slate-200 break-all">
                      {diff.path}
                    </span>
                  </div>

                  {/* Nilai Diff */}
                  <div className="flex items-center gap-3 overflow-hidden">
                    {diff.status === 'added' && (
                      <span className="text-emerald-700 dark:text-emerald-400 font-mono">
                        +{' '}
                        <CellRenderer
                          value={diff.newValue}
                          columnName={diff.path.split('.').pop()}
                          settings={settings}
                        />
                      </span>
                    )}

                    {diff.status === 'removed' && (
                      <span className="text-rose-700 dark:text-rose-400 font-mono line-through">
                        -{' '}
                        <CellRenderer
                          value={diff.oldValue}
                          columnName={diff.path.split('.').pop()}
                          settings={settings}
                        />
                      </span>
                    )}

                    {diff.status === 'changed' && (
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 px-2 py-0.5 rounded font-mono">
                          <CellRenderer
                            value={diff.oldValue}
                            columnName={diff.path.split('.').pop()}
                            settings={settings}
                          />
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded font-mono">
                          <CellRenderer
                            value={diff.newValue}
                            columnName={diff.path.split('.').pop()}
                            settings={settings}
                          />
                        </span>
                      </div>
                    )}

                    {diff.status === 'same' && (
                      <span className="text-slate-500 font-mono">
                        <CellRenderer
                          value={diff.newValue}
                          columnName={diff.path.split('.').pop()}
                          settings={settings}
                        />
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
