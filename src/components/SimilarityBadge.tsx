'use client';

import React from 'react';
import { Copy, Layers, Slash } from 'lucide-react';
import { RowSimilarityInfo } from '@/types';
import clsx from 'clsx';

interface SimilarityRowBadgeProps {
  info: RowSimilarityInfo;
  onScrollToPartner?: (partnerRowIndex: number) => void;
}

export function SimilarityRowBadge({ info, onScrollToPartner }: SimilarityRowBadgeProps) {
  const { group, partnerRowIndices, differentFields, isExact, similarityPercent } = info;

  if (!group) return null;

  // Format tooltip teks
  const partnersText = partnerRowIndices.map((i) => `#${i + 1}`).join(', ');
  const diffsText =
    differentFields.length > 0 ? ` Beda di: ${differentFields.join(', ')}` : '';
  const tooltip = isExact
    ? `Sama persis dengan baris ${partnersText}.${diffsText}`
    : `Mirip ${similarityPercent}% dengan baris ${partnersText}.${diffsText}`;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (partnerRowIndices.length > 0 && onScrollToPartner) {
      onScrollToPartner(partnerRowIndices[0]);
    }
  };

  return (
    <div
      onClick={handleClick}
      title={tooltip}
      className="inline-flex items-center gap-1.5 cursor-pointer select-none py-0.5 group"
    >
      {/* Kode Kelompok (A, B, C...) - huruf tebal agar aman buta warna */}
      <span
        style={{ borderColor: group.colorHex }}
        className={clsx(
          'w-5 h-5 rounded-md flex items-center justify-center font-mono font-bold text-[11px] border shadow-xs',
          group.colorBadgeClass
        )}
      >
        {group.groupId}
      </span>

      {/* Badge Sama Persis / Mirip N% */}
      {isExact ? (
        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 group-hover:scale-105 transition-transform">
          <Copy className="w-2.5 h-2.5" />
          <span>Sama persis</span>
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300 dark:border-amber-800 group-hover:scale-105 transition-transform">
          <Layers className="w-2.5 h-2.5" />
          <span>Mirip {similarityPercent}%</span>
        </span>
      )}
    </div>
  );
}

/**
 * Badge `=` pada header kolom yang nilainya identik di semua baris
 */
export function IdenticalColumnBadge() {
  return (
    <span
      title="Nilai sama di semua baris"
      className="inline-flex items-center justify-center w-4 h-4 rounded text-[11px] font-mono font-bold bg-emerald-200/80 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200 border border-emerald-400/60 dark:border-emerald-700 select-none shadow-xs"
    >
      =
    </span>
  );
}

/**
 * Badge `⊘` pada header kolom yang diabaikan dari perhitungan kemiripan
 */
export function IgnoredColumnBadge() {
  return (
    <span
      title="Tidak ikut dihitung dalam kesamaan"
      className="inline-flex items-center justify-center w-4 h-4 rounded text-[10px] font-mono text-slate-500 bg-slate-200/80 dark:bg-slate-800 dark:text-slate-400 border border-slate-300 dark:border-slate-700 select-none"
    >
      ⊘
    </span>
  );
}
