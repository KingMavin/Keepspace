import React, { useEffect, useRef } from 'react';
import { ThemeId } from '../../core/types';

interface Props {
  theme: ThemeId;
  enabled: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  rot: number;
  vRot: number;
  hue?: string;
}

const PARTICLE_COLORS: Record<ThemeId, string> = {
  'classic-paper': 'rgba(192, 90, 63, 0.22)',
  'evening-noir': 'rgba(227, 179, 104, 0.28)',
  'midnight-starlight': 'rgba(253, 224, 71, 0.65)',
  'comic-hero': 'rgba(225, 29, 72, 0.25)',
  'nature-botanical': 'rgba(45, 106, 79, 0.30)',
  'sakura-rose': 'rgba(214, 69, 122, 0.36)',
};

export const AtmosphereCanvas: React.FC<Props> = ({ theme, enabled }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };
    resize();

    const count = theme === 'midnight-starlight' ? 28 : 16;
    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: theme === 'sakura-rose' ? 0.3 + Math.random() * 0.2 : (Math.random() - 0.5) * 0.25,
      vy:
        theme === 'midnight-starlight'
          ? (Math.random() - 0.5) * 0.08
          : theme === 'evening-noir'
            ? -0.32 - Math.random() * 0.22
            : 0.22 + Math.random() * 0.26,
      size: theme === 'midnight-starlight' ? 1.2 + Math.random() * 2.4 : 2.5 + Math.random() * 3.6,
      alpha: 0.25 + Math.random() * 0.55,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.025,
      hue: i % 3 === 0 ? '#38BDF8' : i % 3 === 1 ? '#FDE047' : '#C084FC',
    }));

    let tick = 0;
    let shooter = { active: false, x: 0, y: 0, vx: 6.5, vy: 3.2, life: 0 };

    let raf = 0;
    const render = () => {
      if (document.visibilityState === 'hidden' || canvas.width === 0 || canvas.height === 0) {
        raf = requestAnimationFrame(render);
        return;
      }
      tick += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (theme === 'midnight-starlight') {
        const mx = canvas.width - 68;
        const my = 104;

        const aura = ctx.createRadialGradient(mx, my, 4, mx, my, 64);
        aura.addColorStop(0, 'rgba(253, 224, 71, 0.22)');
        aura.addColorStop(0.5, 'rgba(109, 40, 217, 0.14)');
        aura.addColorStop(1, 'transparent');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(mx, my, 64, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.fillStyle = 'rgba(253, 224, 71, 0.85)';
        ctx.beginPath();
        ctx.arc(mx, my, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(mx + 7, my - 5, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.translate(48, canvas.height - 148);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.rotate(-0.35);
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.42)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, 24, 6, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        if (!shooter.active && tick % 240 === 40) {
          shooter = { active: true, x: Math.random() * canvas.width * 0.55, y: 55 + Math.random() * 120, vx: 6.2, vy: 2.6, life: 24 };
        }
        if (shooter.active) {
          ctx.save();
          const grad = ctx.createLinearGradient(shooter.x, shooter.y, shooter.x - shooter.vx * 8, shooter.y - shooter.vy * 8);
          grad.addColorStop(0, 'rgba(255,255,255,0.95)');
          grad.addColorStop(1, 'rgba(56,189,248,0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(shooter.x, shooter.y);
          ctx.lineTo(shooter.x - shooter.vx * 8, shooter.y - shooter.vy * 8);
          ctx.stroke();
          ctx.restore();
          shooter.x += shooter.vx;
          shooter.y += shooter.vy;
          shooter.life -= 1;
          if (shooter.life <= 0) shooter.active = false;
        }
      }

      if (theme === 'comic-hero') {
        // 1. Dynamic Radial Action Speed Lines (top-right corner, 100% copyright-free comic motif)
        ctx.save();
        const ox = canvas.width;
        const oy = 40;
        const pulse = 0.85 + 0.15 * Math.sin(tick * 0.03);
        ctx.strokeStyle = 'rgba(29, 78, 216, 0.13)';
        ctx.lineWidth = 1.4;
        for (let ray = 0; ray < 9; ray++) {
          const angle = Math.PI * 0.52 + (ray / 8) * (Math.PI * 0.46);
          const len = (ray % 2 === 0 ? 128 : 96) * pulse;
          ctx.beginPath();
          ctx.moveTo(ox + Math.cos(angle) * 26, oy + Math.sin(angle) * 26);
          ctx.lineTo(ox + Math.cos(angle) * len, oy + Math.sin(angle) * len);
          ctx.stroke();
        }

        // 2. Subtle Kirby-Krackle Energy Dot Cluster (bottom-left corner)
        const kx = 34;
        const ky = canvas.height - 135;
        const krackle = [
          [-10, -14, 4.5], [4, -18, 3], [14, -6, 5.2], [-16, 2, 3.2],
          [0, 0, 6], [12, 10, 3.6], [-8, 14, 4], [22, 2, 2.4],
        ];
        krackle.forEach(([dx, dy, r], idx) => {
          const drift = Math.sin(tick * 0.025 + idx) * 2;
          ctx.fillStyle = idx % 3 === 0 ? 'rgba(225, 29, 72, 0.14)' : 'rgba(15, 23, 42, 0.12)';
          ctx.beginPath();
          ctx.arc(kx + dx + drift, ky + dy - drift * 0.5, r, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      }

      const color = PARTICLE_COLORS[theme] || PARTICLE_COLORS['classic-paper'];

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        if (p.y > canvas.height + 12) p.y = -12;
        if (p.y < -12) p.y = canvas.height + 12;
        if (p.x > canvas.width + 12) p.x = -12;
        if (p.x < -12) p.x = canvas.width + 12;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);

        if (theme === 'midnight-starlight') {
          const pulse = 0.5 + 0.5 * Math.sin(tick * 0.05 + p.x);
          ctx.globalAlpha = 0.35 + pulse * 0.65;
          ctx.fillStyle = p.hue || '#FDE047';
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 1.5);
          ctx.quadraticCurveTo(0, 0, p.size * 1.5, 0);
          ctx.quadraticCurveTo(0, 0, 0, p.size * 1.5);
          ctx.quadraticCurveTo(0, 0, -p.size * 1.5, 0);
          ctx.quadraticCurveTo(0, 0, 0, -p.size * 1.5);
          ctx.fill();
        } else if (theme === 'sakura-rose') {
          ctx.fillStyle = color;
          for (let pet = 0; pet < 5; pet++) {
            ctx.rotate((Math.PI * 2) / 5);
            ctx.beginPath();
            ctx.ellipse(p.size, 0, p.size * 0.9, p.size * 0.5, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (theme === 'nature-botanical') {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.5, p.size * 0.72, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(22, 48, 32, 0.22)';
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(-p.size * 1.2, 0);
          ctx.lineTo(p.size * 1.2, 0);
          ctx.stroke();
        } else if (theme === 'comic-hero') {
          // Original Hero Starbursts & Mini Lightning Bolts
          const kind = Math.floor(p.size * 10) % 3;
          if (kind === 0) {
            ctx.fillStyle = 'rgba(250, 204, 21, 0.34)';
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            for (let s = 0; s < 8; s++) {
              const rad = s % 2 === 0 ? p.size * 1.7 : p.size * 0.7;
              const a = (s * Math.PI) / 4;
              if (s === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
              else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else if (kind === 1) {
            ctx.fillStyle = 'rgba(225, 29, 72, 0.24)';
            ctx.beginPath();
            ctx.moveTo(-p.size * 0.4, -p.size * 1.4);
            ctx.lineTo(p.size * 0.7, -p.size * 0.2);
            ctx.lineTo(0, -p.size * 0.1);
            ctx.lineTo(p.size * 0.5, p.size * 1.4);
            ctx.lineTo(-p.size * 0.7, p.size * 0.1);
            ctx.lineTo(0, 0);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.fillStyle = 'rgba(29, 78, 216, 0.2)';
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.9, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [theme, enabled]);

  if (!enabled) return null;

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-95" />;
};
