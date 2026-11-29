import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface Props {
  hiddenText: string;
  initiallyRevealed?: boolean;
  onRevealed: () => void;
}

const GRID_COLS = 24;
const GRID_ROWS = 8;

export const ScratchCardCanvas: React.FC<Props> = ({ hiddenText, initiallyRevealed = false, onRevealed }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const gridRef = useRef<Uint8Array>(new Uint8Array(GRID_COLS * GRID_ROWS));
  const lastPctRef = useRef(0);
  const [revealed, setRevealed] = useState(initiallyRevealed);
  const [percent, setPercent] = useState(initiallyRevealed ? 100 : 0);

  useEffect(() => {
    if (initiallyRevealed || revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    gridRef.current.fill(0);
    lastPctRef.current = 0;

    const w = canvas.width;
    const h = canvas.height;
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#D89A6C');
    grad.addColorStop(0.5, '#C05A3F');
    grad.addColorStop(1, '#9E4128');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Foil texture pattern
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    for (let i = 0; i < 60; i++) {
      ctx.beginPath();
      ctx.arc((i * 47) % w, (i * 29) % h, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCRATCH HERE TO REVEAL ANSWER', w / 2, h / 2 + 4);
  }, [initiallyRevealed, revealed]);

  const markGridRadius = (x: number, y: number, w: number, h: number) => {
    const brushRadius = 24;
    const minCol = Math.max(0, Math.floor(((x - brushRadius) / w) * GRID_COLS));
    const maxCol = Math.min(GRID_COLS - 1, Math.floor(((x + brushRadius) / w) * GRID_COLS));
    const minRow = Math.max(0, Math.floor(((y - brushRadius) / h) * GRID_ROWS));
    const maxRow = Math.min(GRID_ROWS - 1, Math.floor(((y + brushRadius) / h) * GRID_ROWS));

    for (let r = minRow; r <= maxRow; r++) {
      for (let c = minCol; c <= maxCol; c++) {
        gridRef.current[r * GRID_COLS + c] = 1;
      }
    }
  };

  const updateProgress = () => {
    let cleared = 0;
    const grid = gridRef.current;
    for (let i = 0; i < grid.length; i++) {
      if (grid[i] === 1) cleared++;
    }
    const pct = Math.min(100, Math.round((cleared / grid.length) * 100));
    if (pct !== lastPctRef.current) {
      lastPctRef.current = pct;
      setPercent(pct);
    }
    if (pct >= 52 && !revealed) {
      setRevealed(true);
      drawingRef.current = false;
      onRevealed();
    }
  };

  const scratchSegment = (clientX: number, clientY: number, isStart: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 44;

    const prev = isStart || !lastPointRef.current ? { x, y } : lastPointRef.current;

    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(x, y);
    ctx.stroke();

    // Interpolate grid hits along fast swipes so progress never lags
    const steps = Math.max(1, Math.ceil(Math.hypot(x - prev.x, y - prev.y) / 14));
    for (let i = 0; i <= steps; i++) {
      const ix = prev.x + ((x - prev.x) * i) / steps;
      const iy = prev.y + ((y - prev.y) * i) / steps;
      markGridRadius(ix, iy, canvas.width, canvas.height);
    }

    lastPointRef.current = { x, y };
  };

  return (
    <div className="space-y-2">
      <div className="relative flex h-28 w-full items-center justify-center overflow-hidden rounded-2xl border border-[var(--border-token)] bg-[var(--bg-elevated)] p-4 text-center">
        <motion.div
          animate={{ scale: revealed ? 1.02 : 0.98 }}
          transition={{ type: 'spring', stiffness: 320, damping: 20 }}
          className="px-2 select-none"
        >
          <p className="font-hand text-2xl font-bold leading-snug text-[var(--accent-primary)]">{hiddenText}</p>
        </motion.div>

        {!revealed && (
          <canvas
            ref={canvasRef}
            width={340}
            height={112}
            style={{
              touchAction: 'none',
              WebkitUserSelect: 'none',
              userSelect: 'none',
              WebkitTouchCallout: 'none',
            }}
            className="absolute inset-0 h-full w-full cursor-crosshair touch-none select-none"
            onPointerDown={(e) => {
              e.preventDefault();
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                // ignore if synthetic pointer
              }
              drawingRef.current = true;
              scratchSegment(e.clientX, e.clientY, true);
              updateProgress();
            }}
            onPointerMove={(e) => {
              if (!drawingRef.current) return;
              const coalesced = e.nativeEvent.getCoalescedEvents?.();
              if (coalesced && coalesced.length > 0) {
                for (const ev of coalesced) {
                  scratchSegment(ev.clientX, ev.clientY, false);
                }
              } else {
                scratchSegment(e.clientX, e.clientY, false);
              }
              updateProgress();
            }}
            onPointerUp={(e) => {
              drawingRef.current = false;
              lastPointRef.current = null;
              try {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
              } catch {
                // ignore
              }
              updateProgress();
            }}
            onPointerCancel={() => {
              drawingRef.current = false;
              lastPointRef.current = null;
            }}
          />
        )}
      </div>

      {!revealed && (
        <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
          <span>Rub foil to reveal ({percent}%)</span>
          <button
            type="button"
            onClick={() => {
              setRevealed(true);
              setPercent(100);
              onRevealed();
            }}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium text-[var(--accent-primary)] hover:bg-[var(--bg-elevated)]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Tap to Reveal
          </button>
        </div>
      )}
    </div>
  );
};
