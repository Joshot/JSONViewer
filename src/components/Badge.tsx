import React from 'react';
import clsx from 'clsx';
import { StatusCategory } from '@/types';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'neutral' | 'success' | 'danger' | 'warning' | 'info' | 'purple';
  size?: 'xs' | 'sm';
  className?: string;
  title?: string;
}

export function Badge({
  children,
  variant = 'neutral',
  size = 'xs',
  className,
  title,
}: BadgeProps) {
  const baseClasses = 'inline-flex items-center font-medium rounded-full transition-colors';
  const sizeClasses = size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  const variantClasses = {
    neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700',
    success: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800',
    danger: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200 dark:border-rose-800',
    warning: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800',
    info: 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-400 border border-sky-200 dark:border-sky-800',
    purple: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800',
  };

  return (
    <span
      title={title}
      className={clsx(baseClasses, sizeClasses, variantClasses[variant], className)}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status, text }: { status: StatusCategory; text: string }) {
  const variantMap: Record<StatusCategory, 'success' | 'danger' | 'warning' | 'neutral'> = {
    success: 'success',
    danger: 'danger',
    warning: 'warning',
    neutral: 'neutral',
  };

  return <Badge variant={variantMap[status]}>{text}</Badge>;
}
