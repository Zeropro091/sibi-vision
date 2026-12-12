import React from 'react';
import {
  SIBI_DICTIONARY,
  SibiSignDefinition,
  FingerExtensions,
} from '../utils/sibiClassifier';

interface HandPoseControlsProps {
  selectedSign: SibiSignDefinition;
  customExtensions: FingerExtensions;
  customSpread: number;
  onSelectSignPreset: (sign: SibiSignDefinition) => void;
  onChangeFingerExtension: (finger: keyof FingerExtensions, value: number) => void;
  onChangeSpread: (spread: number) => void;
  mirrorView: boolean;
  onToggleMirror: () => void;
  showJointNumbers: boolean;
  onToggleJointNumbers: () => void;
  showBoundingBox: boolean;
  onToggleBoundingBox: () => void;
  autoCaptureEnabled: boolean;
  onToggleAutoCapture: () => void;
  isDemoPlaying: boolean;
  onToggleDemoPlay: () => void;
}

export const HandPoseControls: React.FC<HandPoseControlsProps> = ({
  selectedSign,
  customExtensions,
  customSpread,
  onSelectSignPreset,
  onChangeFingerExtension,
  onChangeSpread,
  mirrorView,
  onToggleMirror,
  showJointNumbers,
  onToggleJointNumbers,
  showBoundingBox,
  onToggleBoundingBox,
  autoCaptureEnabled,
  onToggleAutoCapture,
  isDemoPlaying,
  onToggleDemoPlay,
}) => {
  const letters = SIBI_DICTIONARY.filter((s) => s.category !== 'kata');
  const words = SIBI_DICTIONARY.filter((s) => s.category === 'kata');

  const fingerSliders: Array<{ key: keyof FingerExtensions; label: string; colorClass: string }> = [
    { key: 'thumb', label: 'Ekstensi Ibu Jari', colorClass: 'accent-amber-500' },
    { key: 'index', label: 'Ekstensi Jari Telunjuk', colorClass: 'accent-sky-600' },
    { key: 'middle', label: 'Ekstensi Jari Tengah', colorClass: 'accent-emerald-600' },
    { key: 'ring', label: 'Ekstensi Jari Manis', colorClass: 'accent-violet-600' },
    { key: 'pinky', label: 'Ekstensi Jari Kelingking', colorClass: 'accent-rose-600' },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
      {/* Row 1: Stage Layer Toggles & Auto-Demo */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Generator Pose & Kalibrasi Sendi Tangan (21-Keypoint)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pilih huruf SIBI atau geser sudut ekstensi kelima jari untuk menguji klasifikasi Computer Vision secara langsung.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleDemoPlay}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isDemoPlaying
                ? 'bg-amber-600 text-white border-amber-600 hover:bg-amber-700'
                : 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800'
            }`}
          >
            {isDemoPlaying ? 'Hentikan Demo Ejaan' : 'Putar Demo Ejaan "SIBI"'}
          </button>

          <button
            type="button"
            onClick={onToggleAutoCapture}
            aria-pressed={autoCaptureEnabled}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              autoCaptureEnabled
                ? 'bg-sky-50 text-sky-800 border-sky-300'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {autoCaptureEnabled ? '● Ketik Otomatis: Aktif' : '○ Ketik Otomatis: Nonaktif'}
          </button>

          <button
            type="button"
            onClick={onToggleJointNumbers}
            aria-pressed={showJointNumbers}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showJointNumbers
                ? 'bg-slate-100 text-slate-900 border-slate-300'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Indeks 0-20
          </button>

          <button
            type="button"
            onClick={onToggleBoundingBox}
            aria-pressed={showBoundingBox}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showBoundingBox
                ? 'bg-slate-100 text-slate-900 border-slate-300'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Kotak Deteksi
          </button>

          <button
            type="button"
            onClick={onToggleMirror}
            aria-pressed={mirrorView}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mirrorView
                ? 'bg-slate-100 text-slate-900 border-slate-300'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Mode Cermin
          </button>
        </div>
      </div>

      {/* Row 2: Quick Alphabet Matrix A-Z */}
      <div>
        <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
          <span className="font-medium text-slate-700">Preset Abjad SIBI (A–Z)</span>
          <span>Klik huruf untuk memuat anatomi tangan ke panggung CV</span>
        </div>
        <div className="grid grid-cols-9 sm:grid-cols-13 gap-1.5">
          {letters.map((item) => {
            const isSelected = selectedSign.code === item.code;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => onSelectSignPreset(item)}
                aria-label={`Simulasikan Huruf ${item.code}`}
                className={`h-9 rounded-lg font-mono text-xs font-semibold border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                }`}
              >
                {item.code}
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 3: Quick Daily SIBI Word Gestures */}
      <div>
        <div className="text-xs font-medium text-slate-700 mb-2">
          Isyarat Kata Dasar & Ungkapan Cepat SIBI
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {words.map((word) => {
            const isSelected = selectedSign.code === word.code;
            return (
              <button
                key={word.code}
                type="button"
                onClick={() => onSelectSignPreset(word)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold border text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="truncate">{word.title}</div>
                <div
                  className={`text-[11px] font-mono mt-0.5 truncate ${
                    isSelected ? 'text-sky-100' : 'text-slate-500'
                  }`}
                >
                  Output: &ldquo;{word.outputText.trim()}&rdquo;
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 4: 5-Finger Biomechanical Extension Sliders */}
      <div className="pt-3 border-t border-slate-200">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-800">
            Parameter Biomekanik Jari (Uji Sensitivitas Klasifikasi CV)
          </span>
          <span className="text-xs font-mono text-slate-500">
            0% = Mengepal · 100% = Lurus Penuh
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-3">
          {fingerSliders.map((slider) => {
            const val = customExtensions[slider.key];
            return (
              <div key={slider.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor={`slider-${slider.key}`}
                    className="font-medium text-slate-700"
                  >
                    {slider.label}
                  </label>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {val}%
                  </span>
                </div>
                <input
                  id={`slider-${slider.key}`}
                  type="range"
                  min={0}
                  max={100}
                  value={val}
                  onChange={(e) =>
                    onChangeFingerExtension(slider.key, Number(e.target.value))
                  }
                  className={`w-full h-1.5 bg-slate-200 rounded-lg cursor-pointer ${slider.colorClass}`}
                />
              </div>
            );
          })}

          {/* Inter-finger abduction / spread slider */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="slider-spread" className="font-medium text-slate-700">
                Rentang Sela Jari (Abduksi)
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {Math.round(customSpread * 100)}%
              </span>
            </div>
            <input
              id="slider-spread"
              type="range"
              min={0}
              max={100}
              value={Math.round(customSpread * 100)}
              onChange={(e) => onChangeSpread(Number(e.target.value) / 100)}
              className="w-full h-1.5 bg-slate-200 rounded-lg cursor-pointer accent-slate-800"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
