import React from 'react';

export type WorkspaceSection = 'translator' | 'dictionary' | 'practice' | 'history';

interface HeaderProps {
  activeSection: WorkspaceSection;
  onSelectSection: (section: WorkspaceSection) => void;
  cameraActive: boolean;
  cameraLoading: boolean;
  onToggleCamera: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  onSelectSection,
  cameraActive,
  cameraLoading,
  onToggleCamera,
}) => {
  const navItems: Array<{ id: WorkspaceSection; label: string }> = [
    { id: 'translator', label: 'Penerjemah Live' },
    { id: 'dictionary', label: 'Kamus SIBI' },
    { id: 'practice', label: 'Latihan Ejaan' },
    { id: 'history', label: 'Riwayat Kalimat' },
  ];

  return (
    <header className="flex items-center justify-between gap-8 px-6 py-3.5 bg-white border-b border-slate-200">
      {/* Zone 1: Single text element wordmark */}
      <a
        href="#workspace"
        onClick={(e) => {
          e.preventDefault();
          onSelectSection('translator');
        }}
        className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600"
      >
        SIBI Vision
      </a>

      {/* Zone 2: 4 concise single-line text navigation links */}
      <nav aria-label="Navigasi Utama" className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                onSelectSection(item.id);
              }}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                isActive
                  ? 'text-slate-900 border-sky-600 font-semibold'
                  : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              {item.label}
            </a>
          );
        })}
      </nav>

      {/* Zone 3: 1 primary action */}
      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onToggleCamera}
          disabled={cameraLoading}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
            cameraActive
              ? 'bg-rose-600 text-white hover:bg-rose-700'
              : 'bg-sky-600 text-white hover:bg-sky-700'
          } disabled:opacity-60`}
        >
          {cameraLoading
            ? 'Memuat Model CV...'
            : cameraActive
            ? 'Matikan Kamera'
            : 'Aktifkan Kamera'}
        </button>
      </div>
    </header>
  );
};
