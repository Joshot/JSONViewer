'use client';

import React, { useState, useRef, useEffect, DragEvent, ChangeEvent } from 'react';
import {
  FileCode2,
  Upload,
  Sparkles,
  Minimize2,
  Trash2,
  Play,
  AlertCircle,
  FileJson,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useToast } from './Toast';
import clsx from 'clsx';

interface JsonInputProps {
  value: string;
  onChange: (val: string) => void;
  onParse: (text?: string) => void;
  onLoadSample: () => void;
  onClear: () => void;
  error?: string;
  errorLocation?: { line: number; column: number };
  isCollapsible?: boolean;
  totalTables?: number;
  totalRows?: number;
  sizeBytes?: number;
}

export function JsonInput({
  value,
  onChange,
  onParse,
  onLoadSample,
  onClear,
  error,
  errorLocation,
  isCollapsible = false,
  totalTables = 0,
  totalRows = 0,
  sizeBytes = 0,
}: JsonInputProps) {
  const { showToast } = useToast();
  const [isCollapsed, setIsCollapsed] = useState(isCollapsible);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Jika isCollapsible berubah dari false ke true, auto collapse
  useEffect(() => {
    if (isCollapsible) {
      setIsCollapsed(true);
    }
  }, [isCollapsible]);

  // Handle format / pretty print
  const handleFormat = () => {
    try {
      if (!value.trim()) return;
      const parsed = JSON.parse(value);
      const formatted = JSON.stringify(parsed, null, 2);
      onChange(formatted);
      showToast('JSON berhasil diformat (pretty print)', 'success');
    } catch {
      showToast('JSON tidak valid, tidak dapat memformat', 'error');
    }
  };

  // Handle minify
  const handleMinify = () => {
    try {
      if (!value.trim()) return;
      const parsed = JSON.parse(value);
      const minified = JSON.stringify(parsed);
      onChange(minified);
      showToast('JSON berhasil diminifikasi', 'success');
    } catch {
      showToast('JSON tidak valid, tidak dapat meminifikasi', 'error');
    }
  };

  // Handle paste dengan debounce 400ms
  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const pastedText = e.clipboardData.getData('text');
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => {
      onParse(pastedText);
    }, 400);
  };

  // Handle file drop
  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (!file.name.endsWith('.json') && file.type !== 'application/json' && file.type !== 'text/plain') {
        showToast('Mohon upload file berformat .json', 'error');
        return;
      }
      readFile(file);
    }
  };

  // Handle file select
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      readFile(file);
    }
  };

  const readFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        onChange(content);
        onParse(content);
        showToast(`File ${file.name} berhasil dimuat!`, 'success');
      }
    };
    reader.onerror = () => {
      showToast('Gagal membaca file', 'error');
    };
    reader.readAsText(file);
  };

  // Format ukuran byte ke string KB / MB
  const formatSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-sm transition-all overflow-hidden mb-6">
      {/* Header bar input */}
      <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="flex items-center gap-2">
          <FileCode2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
            Input JSON Data
          </span>

          {/* Quick stats badge jika ada data */}
          {sizeBytes > 0 && (
            <div className="hidden sm:flex items-center gap-2 ml-2">
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-mono">
                {formatSize(sizeBytes)}
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-medium">
                {totalTables} {totalTables === 1 ? 'tabel' : 'tabel'}
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 font-medium">
                {totalRows} total baris
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Action buttons */}
          <button
            onClick={() => onParse()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg shadow-sm shadow-indigo-600/20 transition-colors min-h-[36px]"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Parse
          </button>

          <button
            onClick={handleFormat}
            disabled={!value}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg disabled:opacity-40 transition-colors min-h-[36px]"
            title="Format / Pretty Print"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            <span className="hidden sm:inline">Format</span>
          </button>

          <button
            onClick={handleMinify}
            disabled={!value}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg disabled:opacity-40 transition-colors min-h-[36px]"
            title="Minify JSON"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Minify</span>
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json,application/json,text/plain"
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors min-h-[36px]"
            title="Upload File .json"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Upload</span>
          </button>

          <button
            onClick={onLoadSample}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-950/70 border border-indigo-200/60 dark:border-indigo-800/60 rounded-lg transition-colors min-h-[36px]"
            title="Muat Data Contoh SAP PO/GRPO"
          >
            <FileJson className="w-3.5 h-3.5" />
            <span>Load Sample</span>
          </button>

          {value && (
            <button
              onClick={onClear}
              className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
              title="Clear text"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}

          {isCollapsible && (
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="ml-1 p-2 min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              title={isCollapsed ? 'Tampilkan Input JSON' : 'Sembunyikan Input JSON'}
            >
              {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>

      {/* Area textarea & error */}
      {!isCollapsed && (
        <div
          className={clsx(
            'p-4 transition-colors relative',
            isDragging && 'bg-indigo-50/50 dark:bg-indigo-950/20 border-2 border-dashed border-indigo-500'
          )}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <div className="relative">
            <textarea
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onPaste={handlePaste}
              placeholder='Paste JSON di sini atau drag & drop file .json... (Contoh: { "items": [...] })'
              rows={isCollapsible ? 5 : 8}
              className={clsx(
                'w-full min-h-[160px] max-h-[50vh] p-3 font-mono text-xs rounded-lg border bg-slate-50/70 dark:bg-slate-950/70 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all resize-y',
                error
                  ? 'border-rose-400 dark:border-rose-600 focus:border-rose-500'
                  : 'border-slate-200 dark:border-slate-800 focus:border-indigo-500'
              )}
              spellCheck={false}
            />

            {isDragging && (
              <div className="absolute inset-0 bg-indigo-500/10 backdrop-blur-[1px] flex flex-col items-center justify-center text-indigo-600 dark:text-indigo-400 font-medium rounded-lg pointer-events-none">
                <Upload className="w-8 h-8 mb-2 animate-bounce" />
                <span>Lepaskan file .json di sini</span>
              </div>
            )}
          </div>

          {/* Pesan Error yang Jelas */}
          {error && (
            <div className="mt-3 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/80 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">Kesalahan Format JSON:</p>
                <p className="font-mono text-[11px] break-all">{error}</p>
                {errorLocation && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">
                    Posisi: Baris <span className="font-mono font-bold">{errorLocation.line}</span>, Kolom{' '}
                    <span className="font-mono font-bold">{errorLocation.column}</span>
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Baris ringkas saat collapsed */}
      {isCollapsed && (
        <div
          onClick={() => setIsCollapsed(false)}
          className="px-4 py-2.5 bg-slate-50 dark:bg-slate-900/40 flex items-center justify-between text-xs text-slate-500 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-850 transition-colors"
        >
          <span className="font-mono truncate max-w-2xl text-slate-600 dark:text-slate-400">
            {value.slice(0, 100)}...
          </span>
          <span className="text-indigo-600 dark:text-indigo-400 font-medium hover:underline flex items-center gap-1">
            Edit JSON
            <ChevronDown className="w-3.5 h-3.5" />
          </span>
        </div>
      )}
    </div>
  );
}
