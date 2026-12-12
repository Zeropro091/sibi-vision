import React, { useState } from 'react';
import {
  PRACTICE_CHALLENGES,
  PracticeChallenge,
  SIBI_DICTIONARY,
  SibiSignDefinition,
} from '../utils/sibiClassifier';

export interface SavedTranscriptItem {
  id: string;
  text: string;
  timestamp: string;
  signCount: number;
}

interface PracticeAndHistoryDeckProps {
  activeChallenge: PracticeChallenge;
  challengeStepIndex: number;
  completedCount: number;
  onSelectChallenge: (challenge: PracticeChallenge) => void;
  onResetChallenge: () => void;
  onPerformTargetStep: (sign: SibiSignDefinition) => void;
  history: SavedTranscriptItem[];
  onSpeakText: (text: string) => void;
  onDeleteHistoryItem: (id: string) => void;
  onClearHistory: () => void;
}

export const PracticeAndHistoryDeck: React.FC<PracticeAndHistoryDeckProps> = ({
  activeChallenge,
  challengeStepIndex,
  completedCount,
  onSelectChallenge,
  onResetChallenge,
  onPerformTargetStep,
  history,
  onSpeakText,
  onDeleteHistoryItem,
  onClearHistory,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const isCompleted = challengeStepIndex >= activeChallenge.targetCodes.length;
  const currentTargetCode = !isCompleted
    ? activeChallenge.targetCodes[challengeStepIndex]
    : null;
  const currentTargetSign = currentTargetCode
    ? SIBI_DICTIONARY.find((s) => s.code === currentTargetCode)
    : null;

  const handleCopy = (item: SavedTranscriptItem) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(item.text).catch(() => {});
    }
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-5">
      {/* Section 1: Interactive SIBI Spelling Challenge */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Latihan & Uji Ejaan SIBI
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Peragakan setiap huruf target secara berurutan pada panggung CV.
            </p>
          </div>
          <div className="text-right font-mono">
            <div className="text-xs text-slate-500">TERSELESAIKAN</div>
            <div className="text-sm font-bold text-emerald-600 tabular-nums">
              {completedCount} Kata
            </div>
          </div>
        </div>

        {/* Challenge Selector Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {PRACTICE_CHALLENGES.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => onSelectChallenge(ch)}
              className={`flex-1 px-2.5 py-1.5 text-xs font-mono font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeChallenge.id === ch.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {ch.word}
            </button>
          ))}
        </div>

        {/* Letter Step Boxes */}
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Makna: {activeChallenge.meaning}</span>
            <span className="font-mono tabular-nums">
              Langkah {Math.min(challengeStepIndex + 1, activeChallenge.targetCodes.length)} /{' '}
              {activeChallenge.targetCodes.length}
            </span>
          </div>

          <div className="flex items-center justify-center gap-2.5 py-1">
            {activeChallenge.targetCodes.map((code, idx) => {
              const isDone = idx < challengeStepIndex;
              const isCurrent = idx === challengeStepIndex;
              return (
                <div
                  key={`${code}-${idx}`}
                  className={`w-12 h-12 rounded-xl font-mono text-lg font-bold flex flex-col items-center justify-center border transition-colors ${
                    isDone
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : isCurrent
                      ? 'bg-sky-50 text-sky-700 border-sky-500 ring-2 ring-sky-500/20'
                      : 'bg-white text-slate-400 border-slate-200'
                  }`}
                >
                  <span>{code}</span>
                  <span className="text-[9px] font-normal">
                    {isDone ? '✓' : isCurrent ? 'Target' : `#${idx + 1}`}
                  </span>
                </div>
              );
            })}
          </div>

          {isCompleted ? (
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-emerald-700">
                ● Luar biasa! Kata &ldquo;{activeChallenge.word}&rdquo; berhasil dieja dengan tepat.
              </span>
              <button
                type="button"
                onClick={onResetChallenge}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Ulangi Kata
              </button>
            </div>
          ) : (
            currentTargetSign && (
              <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-3">
                <div className="text-xs text-slate-600">
                  <span className="font-semibold text-slate-900">
                    Petunjuk Huruf {currentTargetSign.code}:
                  </span>{' '}
                  {currentTargetSign.description}
                </div>
                <button
                  type="button"
                  onClick={() => onPerformTargetStep(currentTargetSign)}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-sky-600 rounded-lg hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Peragakan &ldquo;{currentTargetSign.code}&rdquo;
                </button>
              </div>
            )
          )}
        </div>
      </div>

      {/* Section 2: Saved Translation History */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Riwayat Kalimat Terjemahan
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Daftar kalimat yang diterjemahkan dari sesi SIBI Live.
            </p>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="text-xs font-medium text-rose-600 hover:text-rose-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Hapus Semua
            </button>
          )}
        </div>

        <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
          {history.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500 bg-slate-50 rounded-lg border border-slate-200">
              Belum ada kalimat tersimpan. Ketik atau tahan pose isyarat lalu klik &ldquo;Simpan Kalimat&rdquo;.
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-sm font-bold text-slate-900 break-words">
                    {item.text}
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5 font-mono">
                    <span>{item.timestamp}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.signCount} Karakter</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSpeakText(item.text)}
                    aria-label={`Bacakan kalimat ${item.text}`}
                    className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Suara
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(item)}
                    aria-label={`Salin kalimat ${item.text}`}
                    className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedId === item.id ? 'Tersalin' : 'Salin'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteHistoryItem(item.id)}
                    aria-label={`Hapus kalimat ${item.text}`}
                    className="px-2 py-1.5 text-xs font-medium text-rose-600 bg-white border border-slate-200 rounded-md hover:bg-rose-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
