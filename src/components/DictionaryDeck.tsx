import React, { useMemo, useState } from 'react';
import {
  SIBI_DICTIONARY,
  SibiSignDefinition,
  SibiCategory,
  generateLandmarksForSign,
  HAND_CONNECTIONS,
} from '../utils/sibiClassifier';

interface DictionaryDeckProps {
  activeSignCode: string;
  onSelectSignToStage: (sign: SibiSignDefinition) => void;
  onAppendSignToTranscript: (sign: SibiSignDefinition) => void;
}

const MiniHandDiagram: React.FC<{ sign: SibiSignDefinition }> = ({ sign }) => {
  const pts = useMemo(() => generateLandmarksForSign(sign), [sign]);

  return (
    <svg
      viewBox="0 0 100 100"
      className="w-16 h-16 bg-slate-900 rounded-lg border border-slate-800 shrink-0"
      aria-label={`Diagram 21 titik sendi untuk ${sign.title}`}
    >
      {/* Bones */}
      {HAND_CONNECTIONS.map(([a, b], i) => (
        <line
          key={i}
          x1={pts[a].x * 100}
          y1={pts[a].y * 100}
          x2={pts[b].x * 100}
          y2={pts[b].y * 100}
          stroke={b <= 4 ? '#F59E0B' : b <= 8 ? '#38BDF8' : '#94A3B8'}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      ))}
      {/* Joints */}
      {pts.map((p, idx) => (
        <circle
          key={idx}
          cx={p.x * 100}
          cy={p.y * 100}
          r={idx === 4 || idx === 8 || idx === 12 || idx === 16 || idx === 20 ? 2.6 : 1.8}
          fill={idx === 0 ? '#F8FAFC' : '#38BDF8'}
        />
      ))}
    </svg>
  );
};

export const DictionaryDeck: React.FC<DictionaryDeckProps> = ({
  activeSignCode,
  onSelectSignToStage,
  onAppendSignToTranscript,
}) => {
  const [filterCategory, setFilterCategory] = useState<'semua' | SibiCategory>('semua');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSigns = useMemo(() => {
    return SIBI_DICTIONARY.filter((item) => {
      if (filterCategory !== 'semua' && item.category !== filterCategory) {
        return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.code.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.exampleWord.toLowerCase().includes(q)
      );
    });
  }, [filterCategory, searchQuery]);

  const inspectedSign = useMemo(() => {
    return (
      SIBI_DICTIONARY.find((s) => s.code === activeSignCode) || SIBI_DICTIONARY[0]
    );
  }, [activeSignCode]);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
      {/* Header & Search */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">
            Kamus & Anatomi Isyarat SIBI
          </h2>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            {filteredSigns.length} Isyarat
          </span>
        </div>

        {/* Search input */}
        <div>
          <label htmlFor="sibi-search" className="sr-only">
            Cari huruf atau kata isyarat SIBI
          </label>
          <input
            id="sibi-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari huruf (A-Z), kata, atau aturan posisi jari..."
            className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600 focus:bg-white"
          />
        </div>

        {/* Interactive Filter Segmented Control */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(
            [
              { id: 'semua', label: 'Semua' },
              { id: 'vokal', label: 'Vokal (5)' },
              { id: 'konsonan', label: 'Konsonan (21)' },
              { id: 'kata', label: 'Kata Dasar (4)' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterCategory(tab.id)}
              className={`flex-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filterCategory === tab.id
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Active Sign Anatomical Breakdown Card */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex items-start gap-3.5">
          <MiniHandDiagram sign={inspectedSign} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-semibold text-sky-700">
                KODE: {inspectedSign.code}
              </span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{inspectedSign.category}</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 mt-0.5">
              {inspectedSign.title}
            </h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              {inspectedSign.description}
            </p>
          </div>
        </div>

        {/* 5-Finger Biomechanical Rules Table */}
        <div className="pt-2 border-t border-slate-200/80 space-y-1.5 text-xs">
          <div className="font-semibold text-slate-800">
            Aturan Posisi 5 Jari (SIBI Standar):
          </div>
          <div className="grid grid-cols-1 gap-1 text-slate-600">
            <div className="flex justify-between gap-2">
              <span className="font-medium text-slate-700">Ibu Jari:</span>
              <span className="text-right">{inspectedSign.fingerRules.thumb}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="font-medium text-slate-700">Telunjuk:</span>
              <span className="text-right">{inspectedSign.fingerRules.index}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="font-medium text-slate-700">Jari Tengah:</span>
              <span className="text-right">{inspectedSign.fingerRules.middle}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="font-medium text-slate-700">Jari Manis:</span>
              <span className="text-right">{inspectedSign.fingerRules.ring}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="font-medium text-slate-700">Kelingking:</span>
              <span className="text-right">{inspectedSign.fingerRules.pinky}</span>
            </div>
          </div>
          <div className="pt-1.5 text-slate-500 flex items-center justify-between">
            <span>Contoh Kata: {inspectedSign.exampleWord}</span>
            <button
              type="button"
              onClick={() => onAppendSignToTranscript(inspectedSign)}
              className="text-sky-700 hover:text-sky-800 font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              + Tambah ke Kalimat
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable Sign Catalog List */}
      <div className="max-h-[340px] overflow-y-auto space-y-2 pr-1">
        {filteredSigns.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            Tidak ada isyarat SIBI yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.
          </div>
        ) : (
          filteredSigns.map((sign) => {
            const isCurrent = sign.code === activeSignCode;
            return (
              <div
                key={sign.code}
                className={`p-3 rounded-lg border transition-colors flex items-center justify-between gap-3 ${
                  isCurrent
                    ? 'bg-sky-50/70 border-sky-300'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-bold text-slate-900">
                      {sign.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-slate-800">{sign.title}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{sign.category}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5 truncate">
                    {sign.description}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectSignToStage(sign)}
                    aria-label={`Peragakan ${sign.title} di panggung CV`}
                    className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Peragakan
                  </button>
                  <button
                    type="button"
                    onClick={() => onAppendSignToTranscript(sign)}
                    aria-label={`Ketik ${sign.title} ke kalimat`}
                    className="px-2.5 py-1.5 text-xs font-semibold text-white bg-sky-600 rounded-md hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    + Ketik
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
