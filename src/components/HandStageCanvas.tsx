import React, { useEffect, useRef, useState } from 'react';
import {
  Point3D,
  HAND_CONNECTIONS,
  LANDMARK_NAMES,
  ClassificationResult,
} from '../utils/sibiClassifier';

interface HandStageCanvasProps {
  targetLandmarks: Point3D[];
  liveWebcamLandmarks: Point3D[] | null;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  cameraActive: boolean;
  cameraError: string | null;
  mirrorView: boolean;
  showJointNumbers: boolean;
  showBoundingBox: boolean;
  classification: ClassificationResult;
  holdProgress: number; // 0 to 100
  selectedJointIndex: number;
  onSelectJoint: (index: number) => void;
}

const FINGER_COLORS: Record<string, string> = {
  thumb: '#F59E0B',  // Amber
  index: '#0284C7',  // Sky Blue
  middle: '#059669', // Emerald
  ring: '#7C3AED',   // Violet
  pinky: '#E11D48',  // Rose
  palm: '#64748B',   // Slate
};

function getBoneColor(startIdx: number, endIdx: number): string {
  if (endIdx <= 4) return FINGER_COLORS.thumb;
  if (endIdx <= 8 && startIdx >= 5) return FINGER_COLORS.index;
  if (endIdx <= 12 && startIdx >= 9) return FINGER_COLORS.middle;
  if (endIdx <= 16 && startIdx >= 13) return FINGER_COLORS.ring;
  if (endIdx <= 20 && startIdx >= 17) return FINGER_COLORS.pinky;
  return FINGER_COLORS.palm;
}

function getJointColor(idx: number): string {
  if (idx === 0) return '#0F172A';
  if (idx <= 4) return FINGER_COLORS.thumb;
  if (idx <= 8) return FINGER_COLORS.index;
  if (idx <= 12) return FINGER_COLORS.middle;
  if (idx <= 16) return FINGER_COLORS.ring;
  return FINGER_COLORS.pinky;
}

export const HandStageCanvas: React.FC<HandStageCanvasProps> = ({
  targetLandmarks,
  liveWebcamLandmarks,
  videoRef,
  cameraActive,
  cameraError,
  mirrorView,
  showJointNumbers,
  showBoundingBox,
  classification,
  holdProgress,
  selectedJointIndex,
  onSelectJoint,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animatedLandmarksRef = useRef<Point3D[]>(targetLandmarks);
  const targetRef = useRef<Point3D[]>(targetLandmarks);
  const webcamRef = useRef<Point3D[] | null>(liveWebcamLandmarks);
  const [hoveredJoint, setHoveredJoint] = useState<number | null>(null);

  useEffect(() => {
    targetRef.current = targetLandmarks;
  }, [targetLandmarks]);

  useEffect(() => {
    webcamRef.current = liveWebcamLandmarks;
  }, [liveWebcamLandmarks]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      // 1. Background or Webcam Feed
      const videoEl = videoRef.current;
      const hasLiveVideo =
        cameraActive &&
        videoEl &&
        videoEl.readyState >= 2 &&
        videoEl.videoWidth > 0;

      if (hasLiveVideo && videoEl) {
        ctx.save();
        if (mirrorView) {
          ctx.translate(width, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(videoEl, 0, 0, width, height);
        ctx.restore();

        // Subtle dark scrim for clear telemetry legibility
        ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
        ctx.fillRect(0, 0, width, height);
      } else {
        // Technical laboratory slate backdrop with precision coordinate grid
        ctx.fillStyle = '#0B1120';
        ctx.fillRect(0, 0, width, height);

        ctx.strokeStyle = 'rgba(148, 163, 184, 0.09)';
        ctx.lineWidth = 1;
        const gridStep = 36;
        for (let x = gridStep; x < width; x += gridStep) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
          ctx.stroke();
        }
        for (let y = gridStep; y < height; y += gridStep) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }

        // Crosshair axes at center
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(width / 2, 0);
        ctx.lineTo(width / 2, height);
        ctx.moveTo(0, height / 2);
        ctx.lineTo(width, height / 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // 2. Interpolate landmarks smoothly and detect whether motion is still settling
      const activeSource =
        cameraActive && webcamRef.current && webcamRef.current.length === 21
          ? webcamRef.current
          : targetRef.current;

      let maxDelta = 0;
      if (animatedLandmarksRef.current.length !== 21) {
        animatedLandmarksRef.current = activeSource.map((p) => ({ ...p }));
        maxDelta = 1;
      } else {
        for (let i = 0; i < 21; i++) {
          const cur = animatedLandmarksRef.current[i];
          const tgt = activeSource[i] || { x: 0.5, y: 0.5, z: 0 };
          const dx = tgt.x - cur.x;
          const dy = tgt.y - cur.y;
          const dz = tgt.z - cur.z;
          const delta = Math.abs(dx) + Math.abs(dy) + Math.abs(dz);
          if (delta > maxDelta) maxDelta = delta;
          if (delta < 0.001) {
            cur.x = tgt.x;
            cur.y = tgt.y;
            cur.z = tgt.z;
          } else {
            cur.x += dx * 0.35;
            cur.y += dy * 0.35;
            cur.z += dz * 0.35;
          }
        }
      }

      const pts = animatedLandmarksRef.current.map((p) => {
        const normX = mirrorView ? 1 - p.x : p.x;
        // Center the hand vertically in the canvas with generous breathing room
        const shiftedY = Math.max(0.08, Math.min(0.92, (p.y - 0.5) * 0.92 + 0.48));
        return {
          px: normX * width,
          py: shiftedY * height,
          normX,
          normY: shiftedY,
          z: p.z,
        };
      });

      // 3. Draw Palm Structural Polygon (0 -> 1 -> 5 -> 9 -> 13 -> 17 -> 0)
      const palmIndices = [0, 1, 5, 9, 13, 17];
      ctx.beginPath();
      palmIndices.forEach((idx, i) => {
        if (i === 0) ctx.moveTo(pts[idx].px, pts[idx].py);
        else ctx.lineTo(pts[idx].px, pts[idx].py);
      });
      ctx.closePath();
      ctx.fillStyle = 'rgba(14, 165, 233, 0.12)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // 4. Draw Bounding Box if enabled
      if (showBoundingBox && pts.length === 21) {
        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;
        for (const pt of pts) {
          if (pt.px < minX) minX = pt.px;
          if (pt.px > maxX) maxX = pt.px;
          if (pt.py < minY) minY = pt.py;
          if (pt.py > maxY) maxY = pt.py;
        }
        const pad = 22;
        const bx = Math.max(8, minX - pad);
        const by = Math.max(26, minY - pad);
        const bw = Math.min(width - bx - 8, maxX - minX + pad * 2);
        const bh = Math.min(height - by - 8, maxY - minY + pad * 2);

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
        ctx.lineWidth = 1.25;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(bx, by, bw, bh);
        ctx.setLineDash([]);

        // Corner ticks
        const cornerLen = 10;
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        // Top-left
        ctx.moveTo(bx, by + cornerLen);
        ctx.lineTo(bx, by);
        ctx.lineTo(bx + cornerLen, by);
        // Top-right
        ctx.moveTo(bx + bw - cornerLen, by);
        ctx.lineTo(bx + bw, by);
        ctx.lineTo(bx + bw, by + cornerLen);
        // Bottom-left
        ctx.moveTo(bx, by + bh - cornerLen);
        ctx.lineTo(bx, by + bh);
        ctx.lineTo(bx + cornerLen, by + bh);
        // Bottom-right
        ctx.moveTo(bx + bw - cornerLen, by + bh);
        ctx.lineTo(bx + bw, by + bh);
        ctx.lineTo(bx + bw, by + bh - cornerLen);
        ctx.stroke();

        // Bounding Box Header Label
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.fillRect(bx, Math.max(4, by - 22), 196, 19);
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.fillStyle = '#38BDF8';
        ctx.fillText(
          `SIBI: ${classification.sign.code} · AKURASI ${classification.confidence}%`,
          bx + 6,
          Math.max(17, by - 9)
        );
      }

      // 5. Draw Anatomical Hand Bones
      for (const [startIdx, endIdx] of HAND_CONNECTIONS) {
        const a = pts[startIdx];
        const b = pts[endIdx];
        ctx.beginPath();
        ctx.moveTo(a.px, a.py);
        ctx.lineTo(b.px, b.py);
        ctx.strokeStyle = getBoneColor(startIdx, endIdx);
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      // 6. Draw 21 Keypoints
      pts.forEach((pt, idx) => {
        const isTip = idx === 4 || idx === 8 || idx === 12 || idx === 16 || idx === 20;
        const isSelected = idx === selectedJointIndex || idx === hoveredJoint;
        const radius = isSelected ? 7.5 : isTip ? 6 : 4.5;

        ctx.beginPath();
        ctx.arc(pt.px, pt.py, radius, 0, Math.PI * 2);
        ctx.fillStyle = isSelected ? '#FFFFFF' : getJointColor(idx);
        ctx.fill();
        ctx.lineWidth = isSelected ? 3 : 1.75;
        ctx.strokeStyle = isSelected ? '#38BDF8' : '#0F172A';
        ctx.stroke();

        if (showJointNumbers) {
          ctx.font = '600 10px "JetBrains Mono", monospace';
          ctx.fillStyle = '#F8FAFC';
          ctx.fillText(String(idx), pt.px + 7, pt.py + 3);
        }
      });

      // Only continue scheduling frames if camera is streaming or landmarks are still interpolating
      if (cameraActive || maxDelta >= 0.001) {
        animId = requestAnimationFrame(render);
      }
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [
    targetLandmarks,
    liveWebcamLandmarks,
    cameraActive,
    mirrorView,
    showJointNumbers,
    showBoundingBox,
    classification.sign.code,
    classification.confidence,
    selectedJointIndex,
    hoveredJoint,
    videoRef,
  ]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clickX = (e.clientX - rect.left) * scaleX;
    const clickY = (e.clientY - rect.top) * scaleY;

    let closestIdx = selectedJointIndex;
    let minDist = 28;

    animatedLandmarksRef.current.forEach((pt, idx) => {
      const normX = mirrorView ? 1 - pt.x : pt.x;
      const shiftedY = Math.max(0.08, Math.min(0.92, (pt.y - 0.5) * 0.92 + 0.48));
      const px = normX * canvas.width;
      const py = shiftedY * canvas.height;
      const d = Math.hypot(clickX - px, clickY - py);
      if (d < minDist) {
        minDist = d;
        closestIdx = idx;
      }
    });

    onSelectJoint(closestIdx);
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const moveX = (e.clientX - rect.left) * scaleX;
    const moveY = (e.clientY - rect.top) * scaleY;

    let found: number | null = null;
    let minDist = 22;

    animatedLandmarksRef.current.forEach((pt, idx) => {
      const normX = mirrorView ? 1 - pt.x : pt.x;
      const shiftedY = Math.max(0.08, Math.min(0.92, (pt.y - 0.5) * 0.92 + 0.48));
      const px = normX * canvas.width;
      const py = shiftedY * canvas.height;
      const d = Math.hypot(moveX - px, moveY - py);
      if (d < minDist) {
        minDist = d;
        found = idx;
      }
    });

    setHoveredJoint(found);
  };

  const inspectedJoint = animatedLandmarksRef.current[selectedJointIndex] || {
    x: 0.5,
    y: 0.5,
    z: 0,
  };

  return (
    <div className="relative bg-slate-950 border border-slate-200 rounded-xl overflow-hidden">
      {/* Hidden video element for MediaPipe webcam stream */}
      <video
        ref={videoRef}
        playsInline
        muted
        className="hidden"
        aria-label="Kamera Umpan Balik Bahasa Isyarat"
      />

      {/* Top Overlay Telemetry Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-slate-900 border-b border-slate-800 text-xs text-slate-300">
        <div className="flex items-center gap-2 font-mono">
          <span className={cameraActive ? 'text-emerald-400 font-semibold' : 'text-sky-400 font-semibold'}>
            {cameraActive
              ? liveWebcamLandmarks
                ? '● KAMERA LIVE: TANGAN TERDETEKSI'
                : '▲ KAMERA LIVE: MENUNGGU TANGAN'
              : '● SIMULASI 21-SENDI AKTIF'}
          </span>
          <span aria-hidden="true">·</span>
          <span>21 TITIK LANDMARK</span>
          <span aria-hidden="true">·</span>
          <span>PINCH: {classification.pinchDistance.toFixed(2)}</span>
        </div>

        <div className="flex items-center gap-2 font-mono text-slate-400">
          <span>SENDI #{selectedJointIndex}:</span>
          <span className="text-slate-200">
            ({inspectedJoint.x.toFixed(2)}, {inspectedJoint.y.toFixed(2)}, {inspectedJoint.z.toFixed(2)})
          </span>
        </div>
      </div>

      {/* Interactive Computer Vision Canvas (Unobstructed 21-Keypoint Stage) */}
      <div className="relative h-[310px] sm:h-[340px] w-full">
        <canvas
          ref={canvasRef}
          width={760}
          height={340}
          data-testid="sibi-cv-canvas"
          onClick={handleCanvasClick}
          onMouseMove={handleCanvasMouseMove}
          onMouseLeave={() => setHoveredJoint(null)}
          className="w-full h-full block cursor-crosshair"
        />
      </div>

      {/* Docked Non-Overlapping Detection & Joint Telemetry Strip */}
      <div className="px-4 py-3 bg-slate-900 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-lg bg-sky-500/15 border border-sky-500/40 flex items-center justify-center shrink-0">
            <span
              data-testid="detected-sign-code"
              className="text-2xl font-bold font-mono text-sky-400"
            >
              {classification.sign.code}
            </span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="font-semibold text-white">{classification.sign.title}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-emerald-400 font-semibold">{classification.confidence}% AKURAT</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-slate-400 uppercase">{classification.sign.category}</span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5 truncate">
              {classification.sign.description}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:items-end justify-center shrink-0 font-mono text-[11px] text-slate-300">
          <div className="text-slate-400">
            INSPEKSI: {LANDMARK_NAMES[selectedJointIndex]}
          </div>
          <div className="flex items-center gap-2.5 mt-1">
            <span className="text-amber-400">■ Ibu Jari</span>
            <span className="text-sky-400">■ Telunjuk</span>
            <span className="text-emerald-400">■ Tengah</span>
            <span className="text-violet-400">■ Manis</span>
            <span className="text-rose-400">■ Kelingking</span>
          </div>
        </div>
      </div>

      {/* Auto-Hold Progress Ribbon */}
      <div className="h-1.5 w-full bg-slate-950 overflow-hidden">
        <div
          className="h-full bg-sky-500 transition-transform duration-150 origin-left"
          style={{ transform: `scaleX(${Math.min(1, Math.max(0, holdProgress / 100))})` }}
        />
      </div>

      {/* Camera Permission / Fallback Banner if Webcam failed */}
      {cameraError && (
        <div
          role="alert"
          className="px-4 py-2.5 bg-amber-950/90 border-t border-amber-800 text-amber-200 text-xs flex items-center justify-between gap-4"
        >
          <span>
            ▲ Kamera tidak dapat diakses ({cameraError}). Sistem otomatis berjalan pada Mode Simulasi 21-Sendi Interaktif.
          </span>
        </div>
      )}
    </div>
  );
};
