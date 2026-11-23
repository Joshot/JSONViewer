'use client';

import React, { useState } from 'react';
import { useTheme } from 'next-themes';
import { Sun, Moon, Settings as SettingsIcon, Table2, RotateCcw, X, Check } from 'lucide-react';
import { AppSettings } from '@/types';
import { DEFAULT_ID_KEYWORDS } from '@/lib/formatters';
import clsx from 'clsx';

interface HeaderProps {
  settings: AppSettings;
  updateSettings: (updates: Partial<AppSettings>) => void;
  resetSettings: () => void;
  onLoadSample: () => void;
  onClear: () => void;
  hasData: boolean;
}

export function Header({
  settings,
  updateSettings,
  resetSettings,
  onLoadSample,
  onClear,
  hasData,
}: HeaderProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [keywordInput, setKeywordInput] = useState(settings.idKeywords.join(', '));

  const toggleDarkMode = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  const handleKeywordsChange = (val: string) => {
    setKeywordInput(val);
    const keywords = val
      .split(',')
      .map((k) => k.trim())
      .filter((k) => k.length > 0);
    updateSettings({ idKeywords: keywords });
  };

  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-sm shadow-indigo-500/30">
            <Table2 className="w-4 h-4" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-bold tracking-tight text-slate-900 dark:text-white font-mono text-base">
              JSONVIEWER
            </span>
            <span className="text-[10px] uppercase font-semibold tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-1.5 py-0.5 rounded border border-indigo-200/50 dark:border-indigo-800/50">
              Client-Only
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {hasData && (
            <>
              <button
                onClick={onLoadSample}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Muat data contoh"
              >
                Sample
              </button>
              <button
                onClick={onClear}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                title="Hapus data saat ini"
              >
                Clear
              </button>
              <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1 hidden sm:block" />
            </>
          )}

          {/* Settings Button */}
          <div className="relative">
            <button
              onClick={() => setIsSettingsOpen(!isSettingsOpen)}
              className={clsx(
                'p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors',
                isSettingsOpen && 'bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400'
              )}
              title="Pengaturan Tampilan"
              aria-label="Settings"
            >
              <SettingsIcon className="w-4 h-4" />
            </button>

            {/* Settings Popover */}
            {isSettingsOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 p-4 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 z-50 animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-3">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Pengaturan Tampilan
                  </h3>
                  <button
                    onClick={() => setIsSettingsOpen(false)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4 text-xs">
                  {/* Bahasa Tanggal */}
                  <div>
                    <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Bahasa Format Tanggal
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => updateSettings({ dateLocale: 'en-US' })}
                        className={clsx(
                          'px-3 py-1.5 rounded-lg border text-center transition-all',
                          settings.dateLocale === 'en-US'
                            ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        )}
                      >
                        English (19 Aug 2025)
                      </button>
                      <button
                        onClick={() => updateSettings({ dateLocale: 'id-ID' })}
                        className={clsx(
                          'px-3 py-1.5 rounded-lg border text-center transition-all',
                          settings.dateLocale === 'id-ID'
                            ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        )}
                      >
                        Indonesia (19 Agu 2025)
                      </button>
                    </div>
                  </div>

                  {/* Format Angka */}
                  <div>
                    <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Format Pemisah Angka
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => updateSettings({ numberLocale: 'id-ID' })}
                        className={clsx(
                          'px-3 py-1.5 rounded-lg border text-center transition-all',
                          settings.numberLocale === 'id-ID'
                            ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        )}
                      >
                        id-ID (289.800)
                      </button>
                      <button
                        onClick={() => updateSettings({ numberLocale: 'en-US' })}
                        className={clsx(
                          'px-3 py-1.5 rounded-lg border text-center transition-all',
                          settings.numberLocale === 'en-US'
                            ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        )}
                      >
                        en-US (289,800)
                      </button>
                    </div>
                  </div>

                  {/* Pengecualian ID */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="font-medium text-slate-700 dark:text-slate-300">
                        Kecualikan Pemisah Ribuan pada Kolom ID
                      </label>
                      <input
                        type="checkbox"
                        checked={settings.exemptIdColumns}
                        onChange={(e) => updateSettings({ exemptIdColumns: e.target.checked })}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                      />
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">
                      Kolom seperti GRPONo, DocEntry, ItemCode tidak diberi titik ribuan.
                    </p>
                    {settings.exemptIdColumns && (
                      <div>
                        <span className="text-[11px] text-slate-500">Kata kunci kolom (dipisah koma):</span>
                        <input
                          type="text"
                          value={keywordInput}
                          onChange={(e) => handleKeywordsChange(e.target.value)}
                          className="mt-1 w-full px-2.5 py-1 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
                    )}
                  </div>

                  {/* Auto-parse JSON in String */}
                  <div className="flex items-center justify-between pt-1">
                    <div>
                      <label className="font-medium text-slate-700 dark:text-slate-300 block">
                        Auto-parse JSON di dalam String
                      </label>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Otomatis parse stringify bertingkat (badge `parsed`).
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.autoParseJsonStrings}
                      onChange={(e) => updateSettings({ autoParseJsonStrings: e.target.checked })}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                    />
                  </div>

                  {/* Density */}
                  <div>
                    <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Kerapatan Tabel (Density)
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => updateSettings({ density: 'comfortable' })}
                        className={clsx(
                          'px-3 py-1.5 rounded-lg border text-center transition-all',
                          settings.density === 'comfortable'
                            ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        )}
                      >
                        Comfortable
                      </button>
                      <button
                        onClick={() => updateSettings({ density: 'compact' })}
                        className={clsx(
                          'px-3 py-1.5 rounded-lg border text-center transition-all',
                          settings.density === 'compact'
                            ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        )}
                      >
                        Compact
                      </button>
                    </div>
                  </div>

                  {/* Reset Button */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                    <button
                      onClick={() => {
                        resetSettings();
                        setKeywordInput(DEFAULT_ID_KEYWORDS.join(', '));
                      }}
                      className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Reset ke default
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Ganti Mode Gelap/Terang"
            aria-label="Toggle Theme"
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
