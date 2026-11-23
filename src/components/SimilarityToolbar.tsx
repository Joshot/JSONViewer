'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Sliders,
  Filter,
  ArrowUpDown,
  HelpCircle,
  X,
  AlertCircle,
  Eye,
  EyeOff,
  MoreHorizontal,
} from 'lucide-react';
import { SimilarityOptions } from '@/types';
import clsx from 'clsx';

interface SimilarityToolbarProps {
  options: SimilarityOptions;
  allColumns: string[];
  autoUniqueColumns: string[];
  onToggleEnabled: () => void;
  onSetThreshold: (t: number) => void;
  onToggleIgnoredColumn: (col: string) => void;
  onApplyAutoIgnored: (cols: string[]) => void;
  onClearIgnored: () => void;
  onSetApplyToLevel1And2: (val: boolean) => void;
  onSetSortByGroup: (val: boolean) => void;
  onToggleShowRepeatedChips?: () => void;
}

export function SimilarityToolbar({
  options,
  allColumns,
  autoUniqueColumns,
  onToggleEnabled,
  onSetThreshold,
  onToggleIgnoredColumn,
  onApplyAutoIgnored,
  onClearIgnored,
  onSetApplyToLevel1And2,
  onSetSortByGroup,
  onToggleShowRepeatedChips,
}: SimilarityToolbarProps) {
  const [isIgnoredDropdownOpen, setIsIgnoredDropdownOpen] = useState(false);
  const [isLegendOpen, setIsLegendOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Periksa apakah ada kolom unik otomatis yang belum dimasukkan ke ignoredColumns
  const pendingAutoUnique = autoUniqueColumns.filter(
    (col) => !options.ignoredColumns.includes(col)
  );

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsIgnoredDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const thresholdPercent = Math.round(
    options.threshold > 1 ? options.threshold : options.threshold * 100
  );

  return (
    <div className="flex flex-col gap-2.5 px-4 py-3 bg-slate-50/70 dark:bg-slate-900/80 border-b border-slate-200/80 dark:border-slate-800 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Switch Mode Kesamaan */}
        <div className="flex items-center gap-3">
          <label className="relative inline-flex items-center cursor-pointer select-none min-h-[40px] sm:min-h-0">
            <input
              type="checkbox"
              checked={options.enabled}
              onChange={onToggleEnabled}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-slate-600 peer-checked:bg-indigo-600"></div>
            <span className="ml-2.5 font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span>Kesamaan Data</span>
            </span>
          </label>

          {options.enabled && (
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100/80 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-medium">
              Aktif
            </span>
          )}
        </div>

        {/* Kontrol saat Mode Kesamaan Aktif */}
        {options.enabled && (
          <div className="flex items-center gap-2 flex-wrap">
            {/* Slider Ambang Batas Kemiripan */}
            <div className="flex items-center gap-2 bg-white dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 shadow-2xs">
              <Sliders className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-600 dark:text-slate-400">Ambang:</span>
              <input
                type="range"
                min={50}
                max={100}
                step={5}
                value={thresholdPercent}
                onChange={(e) => onSetThreshold(Number(e.target.value) / 100)}
                className="w-16 sm:w-20 accent-indigo-600 cursor-pointer"
              />
              <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400 min-w-[32px] text-right">
                {thresholdPercent}%
              </span>
            </div>

            {/* Dropdown Abaikan Kolom */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsIgnoredDropdownOpen(!isIgnoredDropdownOpen)}
                className={clsx(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-colors shadow-2xs min-h-[38px] sm:min-h-0',
                  options.ignoredColumns.length > 0
                    ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300 font-medium'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                )}
                title="Pilih kolom yang tidak dihitung dalam kesamaan baris"
              >
                <Filter className="w-3.5 h-3.5" />
                <span>
                  Abaikan {options.ignoredColumns.length > 0 && `(${options.ignoredColumns.length})`}
                </span>
              </button>

              {isIgnoredDropdownOpen && (
                <div className="absolute right-0 mt-1.5 w-64 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl z-40 animate-in fade-in zoom-in-95">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                      Kolom Diabaikan
                    </span>
                    {options.ignoredColumns.length > 0 && (
                      <button
                        onClick={onClearIgnored}
                        className="text-[11px] text-slate-500 hover:text-rose-500 underline"
                      >
                        Reset
                      </button>
                    )}
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">
                    Kolom ini tidak dihitung saat mengelompokkan baris mirip (Level 3).
                  </p>

                  <div className="max-h-52 overflow-y-auto space-y-1 pr-1">
                    {allColumns.map((col) => {
                      const isIgnored = options.ignoredColumns.includes(col);
                      return (
                        <label
                          key={col}
                          className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer select-none text-slate-700 dark:text-slate-300 text-xs"
                        >
                          <input
                            type="checkbox"
                            checked={isIgnored}
                            onChange={() => onToggleIgnoredColumn(col)}
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                          />
                          <span className="truncate">{col}</span>
                        </label>
                      );
                    })}
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <label className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-400 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={options.applyIgnoredToLevel1And2}
                        onChange={(e) => onSetApplyToLevel1And2(e.target.checked)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                      />
                      <span>Terapkan juga ke Level 1 & 2</span>
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* Toggle Urutkan per Kelompok */}
            <button
              onClick={() => onSetSortByGroup(!options.sortByGroup)}
              className={clsx(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-colors shadow-2xs min-h-[38px] sm:min-h-0',
                options.sortByGroup
                  ? 'bg-indigo-600 text-white font-medium border-indigo-600 shadow-indigo-600/20'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
              )}
              title="Urutkan baris agar anggota sekelompok saling berdekatan"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Urutkan Kelompok</span>
            </button>

            {/* Toggle Level 2 Nilai Berulang (Chip Warna) */}
            {onToggleShowRepeatedChips && (
              <button
                onClick={onToggleShowRepeatedChips}
                className={clsx(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-colors shadow-2xs min-h-[38px] sm:min-h-0',
                  options.showRepeatedChips
                    ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300 border-sky-300 dark:border-sky-800 font-medium'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                )}
                title="Tampilkan warna sorot pada nilai yang berulang (Level 2)"
              >
                {options.showRepeatedChips ? (
                  <Eye className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                )}
                <span className="hidden md:inline">Sorot Nilai Berulang</span>
              </button>
            )}

            {/* Tombol Legenda */}
            <button
              onClick={() => setIsLegendOpen(true)}
              className="p-2 sm:p-1.5 min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors shadow-2xs"
              title="Penjelasan Tanda & Legenda Kesamaan"
              aria-label="Legenda Kesamaan"
            >
              <HelpCircle className="w-4 h-4 text-indigo-500" />
            </button>
          </div>
        )}
      </div>

      {/* Alert Saran Kolom Unik Otomatis */}
      {options.enabled && pendingAutoUnique.length > 0 && (
        <div className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 text-amber-800 dark:text-amber-300 text-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              Kolom <strong className="font-mono">{pendingAutoUnique.join(', ')}</strong> selalu berbeda di setiap baris. Abaikan saat menghitung kesamaan baris?
            </span>
          </div>
          <button
            onClick={() => onApplyAutoIgnored(pendingAutoUnique)}
            className="px-3 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs shadow-2xs transition-colors shrink-0"
          >
            Terapkan
          </button>
        </div>
      )}

      {/* Modal Legenda Penjelasan Tanda Kesamaan */}
      {isLegendOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Panduan Tanda Kesamaan Data
                </h3>
              </div>
              <button
                onClick={() => setIsLegendOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              <div className="flex items-start gap-3 p-2.5 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-800/50">
                <span className="w-5 h-5 rounded flex items-center justify-center font-bold font-mono text-emerald-800 bg-emerald-200/90 shrink-0">
                  =
                </span>
                <div>
                  <strong className="text-emerald-900 dark:text-emerald-200 block mb-0.5">
                    Level 1: Sama di Semua Baris
                  </strong>
                  Nilai pada kolom ini identik di 100% baris. Kolom diberi badge <code className="font-bold">=</code> dan sel berlatar hijau sangat halus.
                </div>
              </div>

              <div className="flex items-start gap-3 p-2.5 rounded-lg bg-sky-50/60 dark:bg-sky-950/30 border border-sky-100 dark:border-sky-800/50">
                <span className="px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-sky-100 text-sky-800 border border-sky-300 shrink-0">
                  Sorot Nilai
                </span>
                <div>
                  <strong className="text-sky-900 dark:text-sky-200 block mb-0.5">
                    Level 2: Sama di Sebagian Baris
                  </strong>
                  Nilai yang muncul berulang di 2 baris atau lebih. Secara default tidak mewarnai seluruh tabel. Klik sel atau aktifkan &quot;Sorot Nilai Berulang&quot; untuk melihat baris yang nilainya sama.
                </div>
              </div>

              <div className="flex items-start gap-3 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-1 shrink-0">
                  <span className="w-4 h-4 rounded font-bold font-mono text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center justify-center">
                    A
                  </span>
                  <span className="px-1 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800">
                    Sama
                  </span>
                </div>
                <div>
                  <strong className="text-slate-900 dark:text-slate-100 block mb-0.5">
                    Level 3: Baris Kembar (Kelompok)
                  </strong>
                  Baris yang memiliki kemiripan &ge; ambang batas dikelompokkan dengan strip tipis 3px dan kode huruf (<code className="font-bold">A, B...</code>). Badge hijau berarti 100% sama, badge kuning menunjukkan persentase kemiripan.
                </div>
              </div>

              <div className="flex items-start gap-3 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <span className="w-4 h-4 rounded flex items-center justify-center font-mono text-[10px] text-slate-500 bg-slate-200 dark:bg-slate-700 shrink-0">
                  ⊘
                </span>
                <div>
                  <strong className="text-slate-900 dark:text-slate-100 block mb-0.5">
                    Kolom Diabaikan
                  </strong>
                  Kolom ber-badge <code className="font-bold">⊘</code> dikecualikan dari perhitungan kemiripan baris (Level 3), misalnya nomor transaksi unik seperti <code className="font-mono">GRPONo</code>.
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setIsLegendOpen(false)}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
