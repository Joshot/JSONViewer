'use client';

import { useState, useEffect } from 'react';
import { AppSettings } from '@/types';
import { DEFAULT_ID_KEYWORDS } from '@/lib/formatters';

const STORAGE_KEY = 'jsonviewer_settings';

const DEFAULT_SETTINGS: AppSettings = {
  dateLocale: 'en-US',
  numberLocale: 'id-ID',
  exemptIdColumns: true,
  autoParseJsonStrings: true,
  density: 'comfortable',
  idKeywords: DEFAULT_ID_KEYWORDS,
};

export function useLocalSettings() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);

  // Ambil setting dari localStorage saat komponen di-mount di browser
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setSettings((prev) => ({
          ...prev,
          ...parsed,
        }));
      }
    } catch (e) {
      console.warn('Gagal memuat setting dari localStorage', e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Simpan perubahan setting ke localStorage
  const updateSettings = (updates: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...updates };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch (e) {
        console.warn('Gagal menyimpan setting ke localStorage', e);
      }
      return next;
    });
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  };

  return {
    settings,
    updateSettings,
    resetSettings,
    isLoaded,
  };
}
