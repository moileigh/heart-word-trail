import { useEffect, useRef } from 'react';

export interface BurstTrigger {
  id: number;
  kind: 'micro' | 'victory';
  originX?: number; // 0..1 normalized viewport
  originY?: number; // 0..1 normalized viewport
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vr: number;
  life: number;
  maxLife: number;
  shape: 'rect' | 'heart' | 'star';
}

const PALETTE = ['#CF3E57', '#1E7469', '#E0911F', '#5BA8A0', '#F2B84B', '#E57A8D'];

function drawHeart(ctx: CanvasRenderingContext2D, size: number) {
  const s = size * 0.55;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.45);
  ctx.bezierCurveTo(-s, -s * 0.15, -s * 0.95, -s * 0.95, 0, -s * 0.35);
  ctx.bezierCurveTo(s * 0.95, -s * 0.95, s, -s * 0.15, 0, s * 0.45);
  ctx.fill();
}

function drawStar(ctx: CanvasRenderingContext2D, size: number) {
  const spikes = 5;
  const outer = size * 0.6;
  const inner = size * 0.28;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (i * Math.PI) / spikes - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

export function CelebrationBurst({ trigger }: { trigger: BurstTrigger | null }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!trigger) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const ox = (trigger.originX ?? 0.5) * width;
    const oy = (trigger.originY ?? (trigger.kind === 'victory' ? 0.55 : 0.42)) * height;
    const count = trigger.kind === 'victory' ? 90 : 28;

    for (let i = 0; i < count; i++) {
      const spread = trigger.kind === 'victory' ? Math.PI * 1.1 : Math.PI * 2;
      const angle =
        trigger.kind === 'victory'
          ? -Math.PI / 2 + (Math.random() - 0.5) * spread
          : Math.random() * spread;
      const speed =
        trigger.kind === 'victory'
          ? 360 + Math.random() * 520
          : 140 + Math.random() * 280;
      const shapes: Particle['shape'][] = ['rect', 'heart', 'star'];
      const shape = shapes[i % 3];
      particlesRef.current.push({
        x: ox + (trigger.kind === 'victory' ? (Math.random() - 0.5) * width * 0.45 : 0),
        y: oy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (trigger.kind === 'victory' ? 120 : 80),
        size: trigger.kind === 'victory' ? 9 + Math.random() * 7 : 7 + Math.random() * 6,
        color:
          shape === 'heart'
            ? '#CF3E57'
            : shape === 'star'
              ? '#E0911F'
              : PALETTE[i % PALETTE.length],
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 9,
        life: 0,
        maxLife: trigger.kind === 'victory' ? 1.8 + Math.random() * 0.9 : 0.85 + Math.random() * 0.45,
        shape,
      });
    }

    if (rafRef.current !== null) return;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const c = canvasRef.current;
      if (!c) {
        rafRef.current = null;
        return;
      }
      const ctx = c.getContext('2d');
      if (!ctx) {
        rafRef.current = null;
        return;
      }
      ctx.clearRect(0, 0, c.width, c.height);

      const alive: Particle[] = [];
      for (const p of particlesRef.current) {
        p.life += dt;
        if (p.life >= p.maxLife) continue;
        p.vy += 680 * dt;
        p.vx *= 0.985;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += p.vr * dt;
        const alpha = Math.max(0, 1 - Math.pow(p.life / p.maxLife, 1.8));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (p.shape === 'heart') {
          drawHeart(ctx, p.size);
        } else if (p.shape === 'star') {
          drawStar(ctx, p.size);
        } else {
          ctx.fillRect(-p.size * 0.6, -p.size * 0.32, p.size * 1.2, p.size * 0.64);
        }
        ctx.restore();
        alive.push(p);
      }
      particlesRef.current = alive;
      if (alive.length > 0) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, c.width, c.height);
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(step);
  }, [trigger]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="print:hidden pointer-events-none fixed inset-0 z-50"
    />
  );
}
