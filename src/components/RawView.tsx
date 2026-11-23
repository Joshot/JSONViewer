'use client';

import React, { useMemo } from 'react';
import { Copy, Check } from 'lucide-react';
import { useToast } from './Toast';

interface RawViewProps {
  jsonString: string;
}

export function RawView({ jsonString }: RawViewProps) {
  const { showToast } = useToast();

  const formattedJson = useMemo(() => {
    try {
      if (!jsonString.trim()) return '';
      const parsed = JSON.parse(jsonString);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return jsonString;
    }
  }, [jsonString]);

  const handleCopy = () => {
    navigator.clipboard.writeText(formattedJson);
    showToast('Raw JSON berhasil disalin!', 'success');
  };

  // Syntax highlighting sederhana menggunakan regex tanpa dependency besar
  const highlightedHtml = useMemo(() => {
    if (!formattedJson) return '';

    // Escape karakter HTML terlebih dahulu
    const escaped = formattedJson
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // Terapkan highlight warna untuk key, string, number, boolean, null
    return escaped.replace(
      /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g,
      (match) => {
        let cls = 'text-sky-600 dark:text-sky-400'; // number default
        if (/^"/.test(match)) {
          if (/:$/.test(match)) {
            cls = 'text-indigo-600 dark:text-indigo-400 font-semibold'; // key
          } else {
            cls = 'text-emerald-600 dark:text-emerald-400'; // string
          }
        } else if (/true|false/.test(match)) {
          cls = 'text-amber-600 dark:text-amber-400 font-bold'; // boolean
        } else if (/null/.test(match)) {
          cls = 'text-rose-500 font-bold'; // null
        }
        return `<span class="${cls}">${match}</span>`;
      }
    );
  }, [formattedJson]);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm relative">
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800 text-xs">
        <span className="font-semibold text-slate-700 dark:text-slate-300">
          Raw Pretty-Printed JSON
        </span>
        <button
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
        >
          <Copy className="w-3.5 h-3.5" />
          <span>Copy JSON</span>
        </button>
      </div>

      <pre className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 font-mono text-xs overflow-auto max-h-[700px] leading-relaxed select-text">
        <code dangerouslySetInnerHTML={{ __html: highlightedHtml }} />
      </pre>
    </div>
  );
}
