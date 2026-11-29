import React, { useEffect, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { soundEffects } from '../../core/soundEffects';

interface Props {
  triggerKey: number;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vRot: number;
  color: string;
  glitter: boolean;
}

const COLORS = ['#FDE047', '#E11D48', '#38BDF8', '#34D399', '#F472B6', '#FB923C', '#C084FC'];

export const InviteCelebrationOverlay: React.FC<Props> = ({ triggerKey }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Deterministic vector confetti & glitter shower emitted from all 4 trumpet bells
  const vectorBursts = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => {
        const fromLeft = i % 2 === 0;
        const isLower = Math.floor(i / 2) % 2 === 1;
        const spreadX = 36 + ((i * 29) % 210);
        const arcPeakY = -48 - ((i * 19) % 100);
        const fallY = 140 + ((i * 37) % 240);
        return {
          id: i,
          fromLeft,
          startX: fromLeft ? 44 : 336,
          startY: isLower ? 280 : 125,
          endX: fromLeft ? 44 + spreadX : 336 - spreadX,
          peakY: arcPeakY,
          fallY,
          delay: (i % 6) * 0.045,
          size: 7 + (i % 5) * 2,
          rot: (i % 2 === 0 ? 1 : -1) * (160 + (i % 5) * 60),
          color: COLORS[i % COLORS.length],
          isGlitter: i % 3 !== 0,
        };
      }),
    []
  );

  useEffect(() => {
    // Gentle fanfare chord via shared singleton Web Audio context
    soundEffects.playChord([523.25, 659.25, 783.99, 1046.5], 0.1, 0.55, 0.075, 'triangle', true);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const parent = canvas.parentElement;
    canvas.width = parent?.clientWidth || 390;
    canvas.height = parent?.clientHeight || 760;

    // 100 confetti + glitter particles firing cleanly from all 4 side trumpets
    const pieces: ConfettiPiece[] = Array.from({ length: 100 }, (_, i) => {
      const fromLeft = i % 2 === 0;
      const isLower = Math.floor(i / 2) % 2 === 1;
      const originY = isLower ? canvas.height * 0.37 : canvas.height * 0.15;
      return {
        x: fromLeft ? 48 : canvas.width - 48,
        y: originY + (Math.random() - 0.5) * 20,
        vx: (fromLeft ? 1 : -1) * (2.6 + Math.random() * 5.8),
        vy: -4.2 - Math.random() * 6.4,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        color: COLORS[i % COLORS.length],
        glitter: i % 2 === 0,
      };
    });

    let frame = 0;
    let raf = 0;

    const render = () => {
      frame += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of pieces) {
        p.vy += 0.11;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot * 0.65;

        const fade = frame > 220 ? Math.max(0, 1 - (frame - 220) / 90) : 1;
        if (fade <= 0) continue;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = fade;
        ctx.fillStyle = p.color;

        if (p.glitter) {
          ctx.beginPath();
          ctx.moveTo(0, -p.w * 0.75);
          ctx.lineTo(p.w * 0.35, 0);
          ctx.lineTo(0, p.w * 0.75);
          ctx.lineTo(-p.w * 0.35, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }

      if (frame < 310) {
        raf = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [triggerKey]);

  return (
    <div key={triggerKey} className="pointer-events-none absolute inset-0 z-50 overflow-hidden">
      {/* Canvas Particle Confetti & Glitter Layer */}
      <canvas ref={canvasRef} className="h-full w-full" />

      {/* Vector Confetti & 4-Point Glitter Burst (always crisp at every frame rate) */}
      {vectorBursts.map((b) => (
        <motion.div
          key={b.id}
          initial={{ x: b.startX, y: b.startY, scale: 0.4, opacity: 1, rotate: 0 }}
          animate={{
            x: [b.startX, (b.startX + b.endX) / 2, b.endX],
            y: [b.startY, b.startY + b.peakY, b.startY + b.fallY],
            scale: [0.5, 1.15, 0.85],
            opacity: [0, 1, 1, 0],
            rotate: b.rot,
          }}
          transition={{ duration: 3.9, delay: b.delay * 1.4, times: [0, 0.28, 0.78, 1], ease: 'easeOut' }}
          className="absolute top-0 left-0"
        >
          {b.isGlitter ? (
            <svg width={b.size * 1.4} height={b.size * 1.4} viewBox="0 0 24 24" fill={b.color}>
              <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2Z" />
            </svg>
          ) : (
            <div
              className="rounded-xs"
              style={{ width: b.size, height: b.size * 0.55, backgroundColor: b.color }}
            />
          )}
        </motion.div>
      ))}

      {/* 4 Golden Fanfare Trumpets: 2 stacked on Left, 2 stacked on Right with space between */}
      {[
        { side: 'left', topClass: 'top-[11%]', delay: 0, ribbon: '#E11D48', stroke: '#881337' },
        { side: 'left', topClass: 'top-[34%]', delay: 0.14, ribbon: '#38BDF8', stroke: '#075985' },
        { side: 'right', topClass: 'top-[11%]', delay: 0.06, ribbon: '#38BDF8', stroke: '#075985' },
        { side: 'right', topClass: 'top-[34%]', delay: 0.2, ribbon: '#E11D48', stroke: '#881337' },
      ].map((t, idx) => {
        const isLeft = t.side === 'left';
        return (
          <motion.div
            key={idx}
            initial={{ x: isLeft ? -85 : 85, y: 0, rotate: isLeft ? -26 : 26, opacity: 0 }}
            animate={{
              x: isLeft ? [-85, -2, -6] : [85, 2, 6],
              rotate: isLeft ? [-26, -8, -12] : [26, 8, 12],
              opacity: [0, 1, 1, 0],
            }}
            transition={{ duration: 4.2, delay: t.delay, times: [0, 0.18, 0.82, 1], ease: 'easeInOut' }}
            className={`absolute ${t.topClass} ${isLeft ? 'left-0' : 'right-0'}`}
          >
            <svg viewBox="0 0 96 68" className={`h-16 w-20 drop-shadow-lg ${isLeft ? '' : '-scale-x-100'}`}>
              <path d="M6 38 L58 28 L82 10 L82 54 L58 38 L6 44 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
              <ellipse cx="82" cy="32" rx="6" ry="22" fill="#FDE047" stroke="#78350F" strokeWidth="1.8" />
              <path d="M36 40 L36 62 L46 56 L56 62 L56 38 Z" fill={t.ribbon} stroke={t.stroke} strokeWidth="1.5" />
              <path d="M88 20 Q94 32 88 44" stroke="#FDE047" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            </svg>
          </motion.div>
        );
      })}
    </div>
  );
};
