'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { SimilarityAnalysisResult, SimilarityOptions } from '@/types';
import { analyzeSimilarity } from '@/lib/similarity';

export function useSimilarity(
  tablePath: string,
  rows: Record<string, unknown>[],
  columns: string[]
) {
  const storageKey = `jsonviewer_sim_ignored_${tablePath || 'root'}`;

  const [options, setOptions] = useState<SimilarityOptions>({
    enabled: true,
    threshold: 0.9,
    ignoredColumns: [],
    applyIgnoredToLevel1And2: false,
    sortByGroup: false,
    showRepeatedChips: false, // Default OFF sesuai Fase 4
  });

  const [isLoaded, setIsLoaded] = useState(false);

  // Muat daftar kolom yang diabaikan dari localStorage saat mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          // Sanitasi kolom: pastikan kolom yang diabaikan benar-benar ada di tabel saat ini
          // dan tidak mengabaikan 100% kolom tabel
          const colSet = new Set(columns);
          const validCols = parsed.filter((c) => colSet.has(c));
          if (columns.length > 0 && validCols.length >= columns.length) {
            // Jika mengabaikan semua kolom, reset agar data tidak rusak
            setOptions((prev) => ({ ...prev, ignoredColumns: [] }));
          } else {
            setOptions((prev) => ({ ...prev, ignoredColumns: validCols }));
          }
        }
      }
    } catch (e) {
      console.warn('Gagal memuat setting similarity dari localStorage', e);
    } finally {
      setIsLoaded(true);
    }
  }, [storageKey, columns]);

  // Simpan ignoredColumns ke localStorage saat berubah
  const saveIgnoredColumns = useCallback(
    (cols: string[]) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(cols));
      } catch {}
    },
    [storageKey]
  );

  const toggleEnabled = () => {
    setOptions((prev) => ({ ...prev, enabled: !prev.enabled }));
  };

  const setThreshold = (threshold: number) => {
    setOptions((prev) => ({ ...prev, threshold }));
  };

  const toggleIgnoredColumn = (col: string) => {
    setOptions((prev) => {
      const exists = prev.ignoredColumns.includes(col);
      const nextIgnored = exists
        ? prev.ignoredColumns.filter((c) => c !== col)
        : [...prev.ignoredColumns, col];
      saveIgnoredColumns(nextIgnored);
      return { ...prev, ignoredColumns: nextIgnored };
    });
  };

  const applyAutoIgnoredColumns = (cols: string[]) => {
    setOptions((prev) => {
      const merged = Array.from(new Set([...prev.ignoredColumns, ...cols]));
      saveIgnoredColumns(merged);
      return { ...prev, ignoredColumns: merged };
    });
  };

  const clearIgnoredColumns = () => {
    setOptions((prev) => {
      saveIgnoredColumns([]);
      return { ...prev, ignoredColumns: [] };
    });
  };

  const setApplyIgnoredToLevel1And2 = (val: boolean) => {
    setOptions((prev) => ({ ...prev, applyIgnoredToLevel1And2: val }));
  };

  const setSortByGroup = (val: boolean) => {
    setOptions((prev) => ({ ...prev, sortByGroup: val }));
  };

  const toggleShowRepeatedChips = () => {
    setOptions((prev) => ({
      ...prev,
      showRepeatedChips: !prev.showRepeatedChips,
    }));
  };

  const setShowRepeatedChips = (val: boolean) => {
    setOptions((prev) => ({ ...prev, showRepeatedChips: val }));
  };

  // Kalkulasi analisis kesamaan dengan memoization agar non-blocking
  const analysisResult: SimilarityAnalysisResult = useMemo(() => {
    return analyzeSimilarity(rows, columns, options);
  }, [rows, columns, options]);

  return {
    options,
    analysisResult,
    toggleEnabled,
    setThreshold,
    toggleIgnoredColumn,
    applyAutoIgnoredColumns,
    clearIgnoredColumns,
    setApplyIgnoredToLevel1And2,
    setSortByGroup,
    toggleShowRepeatedChips,
    setShowRepeatedChips,
    isLoaded,
  };
}
