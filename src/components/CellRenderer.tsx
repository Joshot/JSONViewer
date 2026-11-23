'use client';

import React, { useState } from 'react';
import { AppSettings } from '@/types';
import { detectType, getStatusCategory } from '@/lib/detectType';
import { formatDate, formatNumber, isExemptIdColumn } from '@/lib/formatters';
import { deepParseString } from '@/lib/deepParse';
import { Badge, StatusBadge } from './Badge';
import { NestedCell } from './NestedCell';
import { Calendar } from 'lucide-react';
import clsx from 'clsx';

interface CellRendererProps {
  value: unknown;
  columnName?: string;
  settings: AppSettings;
  isNested?: boolean;
}

export function CellRenderer({
  value,
  columnName,
  settings,
  isNested = false,
}: CellRendererProps) {
  const [isExpandedText, setIsExpandedText] = useState(false);

  // 1. Tangani nilai undefined / missing key pada baris ini
  if (value === undefined) {
    return <span className="text-slate-300 dark:text-slate-600 font-mono select-none">—</span>;
  }

  // 2. Tangani nilai null asli
  if (value === null) {
    return (
      <Badge variant="neutral" size="xs" className="font-mono text-[10px] opacity-75">
        null
      </Badge>
    );
  }

  // 3. Tangani boolean
  if (typeof value === 'boolean') {
    return (
      <Badge variant={value ? 'success' : 'danger'} size="xs" className="font-mono text-[10px]">
        {value ? 'true' : 'false'}
      </Badge>
    );
  }

  // 4. Jika string, cek apakah fitur autoParseJsonStrings aktif dan string berisi JSON
  if (typeof value === 'string' && settings.autoParseJsonStrings) {
    const parseRes = deepParseString(value);
    if (parseRes.isParsed) {
      return (
        <NestedCell
          value={parseRes.value}
          columnName={columnName}
          isParsedJson={true}
          rawString={parseRes.rawString}
          settings={settings}
        />
      );
    }
  }

  // 5. Cek tipe data aktual
  const type = detectType(value, columnName);

  // a) Tanggal ISO
  if (type === 'date' && typeof value === 'string') {
    const formatted = formatDate(value, settings.dateLocale);
    return (
      <span
        title={`Nilai asli: ${value}`}
        className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 group cursor-default"
      >
        <Calendar className="w-3.5 h-3.5 text-indigo-500/70 shrink-0" />
        <span className="font-medium text-xs whitespace-nowrap">{formatted}</span>
      </span>
    );
  }

  // b) Kolom Status
  if (type === 'status' && (typeof value === 'string' || typeof value === 'number')) {
    const strVal = String(value);
    const category = getStatusCategory(strVal);
    return <StatusBadge status={category} text={strVal} />;
  }

  // c) Angka (number)
  if (type === 'number' && typeof value === 'number') {
    const isId = settings.exemptIdColumns && isExemptIdColumn(columnName, settings.idKeywords);
    const formatted = formatNumber(value, settings.numberLocale, isId);

    return (
      <div className="w-full text-right" title={`Nilai asli: ${value}`}>
        <span className="font-mono text-xs tabular-nums text-slate-800 dark:text-slate-200">
          {formatted}
        </span>
      </div>
    );
  }

  // d) String angka (misal "251000814")
  if (type === 'numeric-string' && typeof value === 'string') {
    return (
      <span
        title={value}
        className="font-mono text-xs text-slate-700 dark:text-slate-300"
      >
        {value}
      </span>
    );
  }

  // e) Object atau Array
  if (typeof value === 'object') {
    return <NestedCell value={value} columnName={columnName} settings={settings} />;
  }

  // f) String biasa (dengan pemotongan ellipsis jika panjang > 40 karakter)
  const str = String(value);
  const isLong = str.length > 40;

  if (isLong && !isNested) {
    return (
      <span
        onClick={() => setIsExpandedText(!isExpandedText)}
        title={isExpandedText ? 'Klik untuk ringkas' : `Klik untuk teks penuh: ${str}`}
        className={clsx(
          'cursor-pointer text-xs text-slate-800 dark:text-slate-200 transition-colors',
          !isExpandedText && 'truncate max-w-[280px] inline-block hover:text-indigo-600 dark:hover:text-indigo-400'
        )}
      >
        {isExpandedText ? str : `${str.slice(0, 38)}...`}
      </span>
    );
  }

  return (
    <span className="text-xs text-slate-800 dark:text-slate-200" title={str}>
      {str}
    </span>
  );
}
