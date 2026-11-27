import React from 'react';
import { FileDown } from 'lucide-react';

export type AppView = 'studio' | 'my-tests' | 'city-bank' | 'roadmap';

interface TopBarProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  onOpenExport: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onChangeView,
  onOpenExport,
}) => {
  const navItems: Array<{ id: AppView; label: string }> = [
    { id: 'studio', label: 'テスト作成' },
    { id: 'my-tests', label: 'マイテスト' },
    { id: 'city-bank', label: '市内共有' },
    { id: 'roadmap', label: '作成ステップ' },
  ];

  return (
    <header className="no-print sticky top-0 z-30 h-14 bg-white border-b border-[#DCE3EA] px-6 flex items-center justify-between gap-8">
      {/* Zone 1: Single text wordmark */}
      <button
        type="button"
        onClick={() => onChangeView('studio')}
        className="text-lg font-bold tracking-tight text-[#111827] whitespace-nowrap shrink-0 cursor-pointer"
      >
        数作スタジオ
      </button>

      {/* Zone 2: Clean single-line text navigation links */}
      <nav className="flex items-center gap-7">
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeView(item.id)}
              className={`relative py-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'text-[#1E40AF]'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
              {isActive && (
                <span className="absolute left-0 right-0 bottom-0 h-0.5 bg-[#1E40AF]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Single primary action */}
      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onOpenExport}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <FileDown className="w-3.5 h-3.5" />
          Word出力 / 印刷
        </button>
      </div>
    </header>
  );
};
