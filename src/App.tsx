/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { Header, WorkspaceSection } from './components/Header';
import { HandStageCanvas } from './components/HandStageCanvas';
import { HandPoseControls } from './components/HandPoseControls';
import { DictionaryDeck } from './components/DictionaryDeck';
import {
  PracticeAndHistoryDeck,
  SavedTranscriptItem,
} from './components/PracticeAndHistoryDeck';
import {
  SIBI_DICTIONARY,
  SibiSignDefinition,
  FingerExtensions,
  Point3D,
  generateLandmarksForSign,
  classifyFromFeatures,
  classifySibiLandmarks,
  appendSignToTranscript,
  PRACTICE_CHALLENGES,
  PracticeChallenge,
  evaluatePracticeStep,
} from './utils/sibiClassifier';

const INITIAL_HISTORY: SavedTranscriptItem[] = [
  {
    id: 'seed-1',
    text: 'HALO SAYA BISA SIBI',
    timestamp: 'Sesi Awal · 98% Akurasi',
    signCount: 19,
  },
  {
    id: 'seed-2',
    text: 'TERIMA KASIH BANYAK',
    timestamp: 'Sesi Awal · 96% Akurasi',
    signCount: 19,
  },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<WorkspaceSection>('translator');

  // Selected preset & biomechanical slider states
  const [selectedSign, setSelectedSign] = useState<SibiSignDefinition>(
    () => SIBI_DICTIONARY.find((s) => s.code === 'B') || SIBI_DICTIONARY[0]
  );
  const [customExtensions, setCustomExtensions] = useState<FingerExtensions>(
    () => ({ ...selectedSign.fingerProfile })
  );
  const [customSpread, setCustomSpread] = useState<number>(selectedSign.spreadFactor);
  const [usingCustomSliders, setUsingCustomSliders] = useState<boolean>(false);

  // Stage visual toggles
  const [mirrorView, setMirrorView] = useState<boolean>(false);
  const [showJointNumbers, setShowJointNumbers] = useState<boolean>(true);
  const [showBoundingBox, setShowBoundingBox] = useState<boolean>(true);
  const [autoCaptureEnabled, setAutoCaptureEnabled] = useState<boolean>(false);
  const [selectedJointIndex, setSelectedJointIndex] = useState<number>(8);
  const [isDemoPlaying, setIsDemoPlaying] = useState<boolean>(false);

  // Webcam & MediaPipe states
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraLoading, setCameraLoading] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [liveWebcamLandmarks, setLiveWebcamLandmarks] = useState<Point3D[] | null>(null);

  // Live Sentence Transcript & History
  const [transcript, setTranscript] = useState<string>('SAYA ');
  const [speechStatus, setSpeechStatus] = useState<string | null>(null);
  const [history, setHistory] = useState<SavedTranscriptItem[]>(INITIAL_HISTORY);
  const [holdProgress, setHoldProgress] = useState<number>(0);

  // Practice Challenge State
  const [activeChallenge, setActiveChallenge] = useState<PracticeChallenge>(
    PRACTICE_CHALLENGES[0]
  );
  const [challengeStepIndex, setChallengeStepIndex] = useState<number>(0);
  const [completedCount, setCompletedCount] = useState<number>(1);

  // Compute simulated 21-point landmarks
  const simulatedLandmarks = useMemo(() => {
    return generateLandmarksForSign(selectedSign, customExtensions, customSpread);
  }, [selectedSign, customExtensions, customSpread]);

  // Run real-time geometric SIBI classification
  const classification = useMemo(() => {
    if (cameraActive && liveWebcamLandmarks && liveWebcamLandmarks.length === 21) {
      return classifySibiLandmarks(liveWebcamLandmarks);
    }
    return classifyFromFeatures(customExtensions, {
      spreadFactor: customSpread,
      wristTilt: selectedSign.wristTilt,
      preferredCode: usingCustomSliders ? undefined : selectedSign.code,
    });
  }, [
    cameraActive,
    liveWebcamLandmarks,
    customExtensions,
    customSpread,
    selectedSign,
    usingCustomSliders,
  ]);

  // Append sign to transcript and check practice step
  const handleCommitSign = useCallback(
    (sign: SibiSignDefinition) => {
      setTranscript((prev) => appendSignToTranscript(prev, sign));
      setChallengeStepIndex((prevIdx) => {
        const res = evaluatePracticeStep(activeChallenge, prevIdx, sign.code);
        if (res.matched && res.completed) {
          setCompletedCount((c) => c + 1);
        }
        return res.nextStepIndex;
      });
    },
    [activeChallenge]
  );

  // Select a preset SIBI sign
  const handleSelectSignPreset = useCallback(
    (sign: SibiSignDefinition) => {
      setSelectedSign(sign);
      setCustomExtensions({ ...sign.fingerProfile });
      setCustomSpread(sign.spreadFactor);
      setUsingCustomSliders(false);

      // Also evaluate practice step when user demonstrates a sign
      setChallengeStepIndex((prevIdx) => {
        const res = evaluatePracticeStep(activeChallenge, prevIdx, sign.code);
        if (res.matched && res.completed) {
          setCompletedCount((c) => c + 1);
        }
        return res.nextStepIndex;
      });
    },
    [activeChallenge]
  );

  // Demo Sequence ("S-I-B-I")
  useEffect(() => {
    if (!isDemoPlaying) return;
    const sequenceCodes = ['S', 'I', 'B', 'I', 'HALO'];
    let idx = 0;

    const timer = window.setInterval(() => {
      const code = sequenceCodes[idx % sequenceCodes.length];
      const found = SIBI_DICTIONARY.find((s) => s.code === code);
      if (found) {
        setSelectedSign(found);
        setCustomExtensions({ ...found.fingerProfile });
        setCustomSpread(found.spreadFactor);
        setUsingCustomSliders(false);
        setTranscript((prev) => appendSignToTranscript(prev, found));
      }
      idx++;
      if (idx >= sequenceCodes.length) {
        setIsDemoPlaying(false);
      }
    }, 1100);

    return () => window.clearInterval(timer);
  }, [isDemoPlaying]);

  // Auto-Hold Timer when autoCaptureEnabled is true
  useEffect(() => {
    if (!autoCaptureEnabled || classification.confidence < 75) {
      setHoldProgress(0);
      return;
    }

    let progress = 0;
    const interval = window.setInterval(() => {
      progress += 10;
      if (progress >= 100) {
        handleCommitSign(classification.sign);
        progress = 0;
      }
      setHoldProgress(progress);
    }, 150);

    return () => window.clearInterval(interval);
  }, [autoCaptureEnabled, classification.sign, classification.confidence, handleCommitSign]);

  // Webcam & MediaPipe HandLandmarker lifecycle
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
    setLiveWebcamLandmarks(null);
  }, []);

  const handleToggleCamera = async () => {
    if (cameraActive) {
      stopCamera();
      return;
    }

    setCameraError(null);
    setCameraLoading(true);

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Perangkat kamera tidak ditemukan pada browser ini');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      if (!landmarkerRef.current) {
        try {
          const vision = await FilesetResolver.forVisionTasks(
            'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
          );
          landmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath:
                'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
              delegate: 'CPU',
            },
            runningMode: 'VIDEO',
            numHands: 1,
          });
        } catch {
          // If external CDN is blocked in offline sandbox, continue with video + simulated landmarks
        }
      }

      setCameraActive(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Izin kamera ditolak';
      setCameraError(msg);
      stopCamera();
    } finally {
      setCameraLoading(false);
    }
  };

  // Poll MediaPipe HandLandmarker when cameraActive is true
  useEffect(() => {
    if (!cameraActive) return;
    let rafId = 0;
    let lastVideoTime = -1;

    const detectFrame = () => {
      const videoEl = videoRef.current;
      const landmarker = landmarkerRef.current;
      if (videoEl && landmarker && videoEl.readyState >= 2) {
        if (videoEl.currentTime !== lastVideoTime) {
          lastVideoTime = videoEl.currentTime;
          try {
            const result = landmarker.detectForVideo(videoEl, performance.now());
            if (result.landmarks && result.landmarks.length > 0) {
              setLiveWebcamLandmarks(
                result.landmarks[0].map((pt) => ({ x: pt.x, y: pt.y, z: pt.z }))
              );
            } else {
              setLiveWebcamLandmarks(null);
            }
          } catch {
            // Ignore frame errors
          }
        }
      }
      rafId = requestAnimationFrame(detectFrame);
    };

    rafId = requestAnimationFrame(detectFrame);
    return () => cancelAnimationFrame(rafId);
  }, [cameraActive]);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  // Handle individual finger slider adjustments
  const handleFingerChange = (finger: keyof FingerExtensions, value: number) => {
    setUsingCustomSliders(true);
    setCustomExtensions((prev) => ({
      ...prev,
      [finger]: value,
    }));
  };

  const handleSpreadChange = (spread: number) => {
    setUsingCustomSliders(true);
    setCustomSpread(spread);
  };

  // Text-to-Speech (Suara Bahasa Indonesia)
  const handleSpeak = (textToSpeak: string) => {
    const clean = textToSpeak.trim();
    if (!clean) return;
    setSpeechStatus(`Membacakan: "${clean}"`);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(clean);
        utterance.lang = 'id-ID';
        utterance.rate = 0.95;
        utterance.onend = () => setSpeechStatus(null);
        utterance.onerror = () => setSpeechStatus(null);
        window.speechSynthesis.speak(utterance);
      } catch {
        setTimeout(() => setSpeechStatus(null), 2000);
      }
    } else {
      setTimeout(() => setSpeechStatus(null), 2000);
    }
  };

  // Save current transcript to history
  const handleSaveTranscript = () => {
    const clean = transcript.trim();
    if (!clean) return;
    const now = new Date();
    const timeStr = now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const newItem: SavedTranscriptItem = {
      id: `item-${Date.now()}`,
      text: clean,
      timestamp: `Pukul ${timeStr} · ${classification.confidence}% Akurasi`,
      signCount: clean.length,
    };
    setHistory((prev) => [newItem, ...prev]);
  };

  const handleSectionSelect = (sec: WorkspaceSection) => {
    setActiveSection(sec);
    const el = document.getElementById(`section-${sec}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  return (
    <div id="workspace" className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Strict 3-Zone Top Navigation Bar */}
      <Header
        activeSection={activeSection}
        onSelectSection={handleSectionSelect}
        cameraActive={cameraActive}
        cameraLoading={cameraLoading}
        onToggleCamera={handleToggleCamera}
      />

      {/* Main Split-Screen Computer Vision Sandbox */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
        {/* Intro Context Bar */}
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-5 pb-4 border-b border-slate-200">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Penerjemah Live Bahasa Isyarat Indonesia (SIBI)
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Deteksi geometri 21 titik sendi tangan secara real-time untuk menerjemahkan abjad A–Z dan kosakata dasar SIBI menjadi teks serta suara.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
            <span>SISTEM ISYARAT BAHASA INDONESIA</span>
            <span aria-hidden="true">·</span>
            <span>26 ABJAD &amp; KATA DASAR</span>
          </div>
        </div>

        {/* Two-Zone Asymmetric Split Console */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT / MAIN STAGE: Computer Vision Viewport, Live Transcript, and Pose Controls (7 cols) */}
          <div id="section-translator" className="lg:col-span-7 space-y-5">
            <HandStageCanvas
              targetLandmarks={simulatedLandmarks}
              liveWebcamLandmarks={liveWebcamLandmarks}
              videoRef={videoRef}
              cameraActive={cameraActive}
              cameraError={cameraError}
              mirrorView={mirrorView}
              showJointNumbers={showJointNumbers}
              showBoundingBox={showBoundingBox}
              classification={classification}
              holdProgress={holdProgress}
              selectedJointIndex={selectedJointIndex}
              onSelectJoint={setSelectedJointIndex}
            />

            {/* Live Translation Output & Sentence Builder Deck */}
            <section
              aria-label="Hasil Terjemahan Kalimat Live"
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-slate-900">
                    Transkrip Terjemahan Live
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">
                    Terdeteksi: {classification.sign.title} ({classification.confidence}%)
                  </span>
                  {speechStatus && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-sky-700 font-medium">{speechStatus}</span>
                    </>
                  )}
                </div>

                {/* Top Candidate Predictions */}
                <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                  <span>Kandidat CV:</span>
                  {classification.candidates.slice(0, 3).map((cand, i) => (
                    <React.Fragment key={cand.code}>
                      {i > 0 && <span aria-hidden="true">/</span>}
                      <span
                        className={
                          i === 0 ? 'font-bold text-sky-700' : 'text-slate-500'
                        }
                      >
                        {cand.code} ({cand.confidence}%)
                      </span>
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* Active Sentence Display Box */}
              <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between gap-4 min-h-[64px]">
                <div
                  data-testid="live-transcript-text"
                  className="font-mono text-xl sm:text-2xl font-bold tracking-wide text-white break-all"
                >
                  {transcript || (
                    <span className="text-slate-500 font-normal text-base">
                      Pilih atau peragakan isyarat tangan untuk menyusun kalimat...
                    </span>
                  )}
                </div>
                <span className="text-xs font-mono text-slate-400 whitespace-nowrap shrink-0 tabular-nums">
                  {transcript.length} Karakter
                </span>
              </div>

              {/* Action Toolbar for Sentence Construction */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCommitSign(classification.sign)}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-sky-600 rounded-lg hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    + Tambah &ldquo;{classification.sign.outputText.trim()}&rdquo; ke Kalimat
                  </button>

                  <button
                    type="button"
                    onClick={() => setTranscript((prev) => `${prev} `)}
                    className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Spasi
                  </button>

                  <button
                    type="button"
                    onClick={() => setTranscript((prev) => prev.slice(0, -1))}
                    disabled={transcript.length === 0}
                    className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Hapus 1 Karakter
                  </button>

                  <button
                    type="button"
                    onClick={() => setTranscript('')}
                    disabled={transcript.length === 0}
                    className="px-3 py-2 text-xs font-medium text-rose-600 bg-rose-50 rounded-lg hover:bg-rose-100 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Bersihkan
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSpeak(transcript)}
                    disabled={!transcript.trim()}
                    className="px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 border border-slate-300 rounded-lg hover:bg-slate-200 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Bacakan Suara (TTS)
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveTranscript}
                    disabled={!transcript.trim()}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Simpan Kalimat
                  </button>
                </div>
              </div>
            </section>

            {/* Interactive Hand Pose Generator & Finger Flexion Calibration */}
            <HandPoseControls
              selectedSign={selectedSign}
              customExtensions={customExtensions}
              customSpread={customSpread}
              onSelectSignPreset={handleSelectSignPreset}
              onChangeFingerExtension={handleFingerChange}
              onChangeSpread={handleSpreadChange}
              mirrorView={mirrorView}
              onToggleMirror={() => setMirrorView((m) => !m)}
              showJointNumbers={showJointNumbers}
              onToggleJointNumbers={() => setShowJointNumbers((j) => !j)}
              showBoundingBox={showBoundingBox}
              onToggleBoundingBox={() => setShowBoundingBox((b) => !b)}
              autoCaptureEnabled={autoCaptureEnabled}
              onToggleAutoCapture={() => setAutoCaptureEnabled((a) => !a)}
              isDemoPlaying={isDemoPlaying}
              onToggleDemoPlay={() => setIsDemoPlaying((d) => !d)}
            />
          </div>

          {/* RIGHT CONTROL & CONCEPT DECK: SIBI Dictionary, Spelling Practice & History (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            <div id="section-dictionary">
              <DictionaryDeck
                activeSignCode={classification.sign.code}
                onSelectSignToStage={handleSelectSignPreset}
                onAppendSignToTranscript={handleCommitSign}
              />
            </div>

            <div id="section-practice">
              <div id="section-history">
                <PracticeAndHistoryDeck
                  activeChallenge={activeChallenge}
                  challengeStepIndex={challengeStepIndex}
                  completedCount={completedCount}
                  onSelectChallenge={(ch) => {
                    setActiveChallenge(ch);
                    setChallengeStepIndex(0);
                  }}
                  onResetChallenge={() => setChallengeStepIndex(0)}
                  onPerformTargetStep={(sign) => {
                    handleSelectSignPreset(sign);
                    setTranscript((prev) => appendSignToTranscript(prev, sign));
                  }}
                  history={history}
                  onSpeakText={handleSpeak}
                  onDeleteHistoryItem={(id) =>
                    setHistory((prev) => prev.filter((item) => item.id !== id))
                  }
                  onClearHistory={() => setHistory([])}
                />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="mt-10 border-t border-slate-200 bg-white px-6 py-4">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>
            SIBI Vision — Sistem Penerjemah Bahasa Isyarat Indonesia Berbasis Computer Vision 21-Titik Sendi
          </span>
          <div className="flex items-center gap-4">
            <a
              href="#section-translator"
              onClick={(e) => {
                e.preventDefault();
                handleSectionSelect('translator');
              }}
              className="hover:text-slate-900 transition-colors"
            >
              Panggung CV
            </a>
            <a
              href="#section-dictionary"
              onClick={(e) => {
                e.preventDefault();
                handleSectionSelect('dictionary');
              }}
              className="hover:text-slate-900 transition-colors"
            >
              Kamus A–Z
            </a>
            <a
              href="#section-practice"
              onClick={(e) => {
                e.preventDefault();
                handleSectionSelect('practice');
              }}
              className="hover:text-slate-900 transition-colors"
            >
              Latihan Ejaan
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
