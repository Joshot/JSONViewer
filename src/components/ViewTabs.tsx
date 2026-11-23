'use client';

import React from 'react';
import { Table, Network, Code2, GitCompare } from 'lucide-react';
import clsx from 'clsx';

export type ActiveTab = 'tables' | 'tree' | 'raw' | 'compare';

interface ViewTabsProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  tableCount?: number;
  hasData?: boolean;
}

export function ViewTabs({
  activeTab,
  onTabChange,
  tableCount = 0,
  hasData = true,
}: ViewTabsProps) {
  const tabs = [
    {
      id: 'tables' as ActiveTab,
      label: 'Tables',
      icon: Table,
      badge: tableCount > 0 ? tableCount : undefined,
    },
    {
      id: 'tree' as ActiveTab,
      label: 'Tree View',
      icon: Network,
    },
    {
      id: 'raw' as ActiveTab,
      label: 'Raw JSON',
      icon: Code2,
    },
    {
      id: 'compare' as ActiveTab,
      label: 'Compare JSON',
      icon: GitCompare,
    },
  ];

  return (
    <div className="flex items-center gap-1 border-b border-slate-200 dark:border-slate-800 mb-6 overflow-x-auto scrollbar-none">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={clsx(
              'group relative flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium transition-all whitespace-nowrap',
              isActive
                ? 'text-indigo-600 dark:text-indigo-400 font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100/50 dark:hover:bg-slate-800/50 rounded-t-lg'
            )}
          >
            <Icon
              className={clsx(
                'w-4 h-4 transition-colors',
                isActive
                  ? 'text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'
              )}
            />
            <span>{tab.label}</span>

            {tab.badge !== undefined && (
              <span
                className={clsx(
                  'px-1.5 py-0.2 rounded-full text-[11px] font-mono',
                  isActive
                    ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                )}
              >
                {tab.badge}
              </span>
            )}

            {/* Active underline indicator */}
            {isActive && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 dark:bg-indigo-400 rounded-t-full" />
            )}
          </button>
        );
      })}
    </div>
  );
}
