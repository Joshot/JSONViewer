'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/Header';
import { JsonInput } from '@/components/JsonInput';
import { ViewTabs, ActiveTab } from '@/components/ViewTabs';
import { TableSection } from '@/components/TableSection';
import { TreeView } from '@/components/TreeView';
import { RawView } from '@/components/RawView';
import { JsonCompare } from '@/components/JsonCompare';
import { RowCompare } from '@/components/RowCompare';
import { ToastProvider, useToast } from '@/components/Toast';
import { CellRenderer } from '@/components/CellRenderer';
import { useLocalSettings } from '@/hooks/useLocalSettings';
import { parseJsonSafe } from '@/lib/parseJson';
import { analyzeJsonData } from '@/lib/detectTables';
import { SAMPLE_JSON } from '@/lib/sample';
import { DetectedTable, ParseResult } from '@/types';
import {
  FileCode2,
  Table2,
  Sparkles,
  Layers,
  ArrowRight,
  ShieldCheck,
  CheckCircle,
  HelpCircle,
} from 'lucide-react';

function ViewerContent() {
  const { showToast } = useToast();
  const { settings, updateSettings, resetSettings } = useLocalSettings();

  const [inputJson, setInputJson] = useState<string>('');
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('tables');

  // State untuk modal RowCompare
  const [comparingRows, setComparingRows] = useState<{
    isOpen: boolean;
    rows: Record<string, unknown>[];
    tableTitle: string;
  }>({
    isOpen: false,
    rows: [],
    tableTitle: '',
  });

  // Fungsi parse utama
  const handleParse = useCallback(
    (textToParse?: string) => {
      const text = textToParse !== undefined ? textToParse : inputJson;
      if (!text.trim()) {
        setParseResult(null);
        return;
      }

      const safeResult = parseJsonSafe(text);
      if (!safeResult.success) {
        setParseResult({
          data: null,
          tables: [],
          infoCards: {},
          totalRows: 0,
          sizeBytes: new Blob([text]).size,
          error: safeResult.error,
          errorLocation: safeResult.errorLocation,
        });
        showToast('JSON tidak valid. Periksa pesan error.', 'error');
        return;
      }

      // Analisis struktur data dan deteksi tabel
      const analysis = analyzeJsonData(safeResult.data);
      setParseResult(analysis);
      showToast(`Berhasil mem-parse ${analysis.tables.length} tabel!`, 'success');
    },
    [inputJson, showToast]
  );

  // Load sample data
  const handleLoadSample = () => {
    setInputJson(SAMPLE_JSON);
    handleParse(SAMPLE_JSON);
    showToast('Data contoh SAP PO/GRPO berhasil dimuat!', 'success');
  };

  // Clear data
  const handleClear = () => {
    setInputJson('');
    setParseResult(null);
    showToast('Data berhasil dibersihkan', 'info');
  };

  const handleOpenRowCompare = (rows: Record<string, unknown>[], title: string) => {
    setComparingRows({
      isOpen: true,
      rows,
      tableTitle: title,
    });
  };

  const hasData = Boolean(parseResult && parseResult.data && !parseResult.error);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Header bar */}
      <Header
        settings={settings}
        updateSettings={updateSettings}
        resetSettings={resetSettings}
        onLoadSample={handleLoadSample}
        onClear={handleClear}
        hasData={hasData}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-6">
        {/* Area Input JSON */}
        <JsonInput
          value={inputJson}
          onChange={setInputJson}
          onParse={handleParse}
          onLoadSample={handleLoadSample}
          onClear={handleClear}
          error={parseResult?.error}
          errorLocation={parseResult?.errorLocation}
          isCollapsible={hasData}
          totalTables={parseResult?.tables.length}
          totalRows={parseResult?.totalRows}
          sizeBytes={parseResult?.sizeBytes}
        />

        {/* JIKA BELUM ADA DATA: Tampilan Sambutan & Fitur Utama */}
        {!hasData && !parseResult?.error && (
          <div className="py-12 sm:py-16 text-center max-w-2xl mx-auto space-y-8 animate-in fade-in duration-300">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/60 dark:border-indigo-800/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Smart JSON to Color-Coded Table Converter</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Ubah JSON Jadi Tabel Bersih & Berwarna
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                Bukan sekadar JSON formatter. Otomatis deteksi array of objects, format tanggal & angka tanpa UTC drift, parse JSON di dalam string bertingkat, dan bandingkan baris atau dua JSON secara langsung di browser Anda.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={handleLoadSample}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md shadow-indigo-600/25 transition-all"
              >
                <span>Coba Data Contoh (SAP)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Feature Highlights Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8 text-left">
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <Table2 className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-xs text-slate-900 dark:text-slate-100">
                  Auto-Detect Tables
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                  Array of objects otomatis diubah menjadi tabel interaktif dengan warna aksen header rotasi.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-xs text-slate-900 dark:text-slate-100">
                  Smart Formatting
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                  Tanggal ISO diformat rapi (ID/EN), angka ribuan dengan opsi pengecualian kolom ID (PO, No, Num).
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
                <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-xs text-slate-900 dark:text-slate-100">
                  100% Client-Side
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                  Semua data diproses di browser Anda secara aman tanpa dikirim ke server manapun.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* JIKA SUDAH ADA DATA: Tampilkan Viewer Lengkap */}
        {hasData && parseResult && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Top-Level Info Cards (misal: ReturnStatus: "Success") */}
            {Object.keys(parseResult.infoCards).length > 0 && (
              <div className="flex flex-wrap items-center gap-3 p-3.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 mr-1">
                  Info:
                </span>
                {Object.entries(parseResult.infoCards).map(([key, val]) => (
                  <div
                    key={key}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 text-xs"
                  >
                    <span className="font-mono text-slate-500 dark:text-slate-400">{key}:</span>
                    <CellRenderer value={val} columnName={key} settings={settings} />
                  </div>
                ))}
              </div>
            )}

            {/* View Tabs */}
            <ViewTabs
              activeTab={activeTab}
              onTabChange={setActiveTab}
              tableCount={parseResult.tables.length}
            />

            {/* Tab 1: Tables */}
            {activeTab === 'tables' && (
              <div>
                {parseResult.tables.map((table) => (
                  <TableSection
                    key={table.id}
                    table={table}
                    settings={settings}
                    onCompareRows={handleOpenRowCompare}
                  />
                ))}
              </div>
            )}

            {/* Tab 2: Tree View */}
            {activeTab === 'tree' && <TreeView data={parseResult.data} />}

            {/* Tab 3: Raw JSON View */}
            {activeTab === 'raw' && <RawView jsonString={inputJson} />}

            {/* Tab 4: Compare JSON */}
            {activeTab === 'compare' && (
              <JsonCompare initialJsonA={inputJson} settings={settings} />
            )}
          </div>
        )}
      </main>

      {/* Modal Perbandingan Baris (Row Compare) */}
      <RowCompare
        isOpen={comparingRows.isOpen}
        onClose={() => setComparingRows((prev) => ({ ...prev, isOpen: false }))}
        rows={comparingRows.rows}
        tableTitle={comparingRows.tableTitle}
        settings={settings}
      />
    </div>
  );
}

export default function Home() {
  return (
    <ToastProvider>
      <ViewerContent />
    </ToastProvider>
  );
}
