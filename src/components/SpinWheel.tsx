'use client';

import { useRef, useState, useEffect } from 'react';

interface Props {
  names: string[];
  onResult: (index: number) => void;
  disabled?: boolean;
}

const COLORS = ['#8b5e3c', '#f5f0e8'];

export default function SpinWheel({ names, onResult, disabled }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [spinning, setSpinning] = useState(false);
  const [flashing, setFlashing] = useState(false);
  const angleRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(320);

  useEffect(() => {
    function updateSize() {
      const w = containerRef.current?.offsetWidth ?? 320;
      setSize(Math.min(w, 400));
    }
    updateSize();
    const ro = new ResizeObserver(updateSize);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    draw(angleRef.current);
  }, [names, size]);

  function draw(angle: number, highlightIndex?: number, highlightOn?: boolean) {
    const canvas = canvasRef.current;
    if (!canvas || names.length === 0) return;
    const ctx = canvas.getContext('2d')!;
    const r = size / 2;
    const arc = (2 * Math.PI) / names.length;
    ctx.clearRect(0, 0, size, size);

    names.forEach((name, i) => {
      const start = angle + i * arc;
      const end = start + arc;
      const isWinner = i === highlightIndex && highlightOn;

      ctx.beginPath();
      ctx.moveTo(r, r);
      ctx.arc(r, r, r - 2, start, end);
      ctx.closePath();
      const segColor = COLORS[i % COLORS.length];
      ctx.fillStyle = isWinner ? '#c4956a' : segColor;
      ctx.fill();
      ctx.strokeStyle = 'rgba(139,94,60,0.20)';
      ctx.lineWidth = isWinner ? 3 : 1.5;
      ctx.stroke();

      ctx.save();
      ctx.translate(r, r);
      ctx.rotate(start + arc / 2);
      ctx.textAlign = 'right';
      const textColor = isWinner ? '#3d2008' : (segColor === '#f5f0e8' ? '#8b5e3c' : '#faf8f4');
      ctx.fillStyle = textColor;
      const fontSize = Math.max(10, Math.min(14, (r * 0.9) / (name.length * 0.65)));
      ctx.font = `600 ${fontSize}px 'Noto Serif TC', serif`;
      ctx.shadowColor = 'rgba(42,26,14,0.15)';
      ctx.shadowBlur = 2;
      const maxWidth = r - 28;
      const displayName = name.length > 8 ? name.slice(0, 7) + '…' : name;
      ctx.fillText(displayName, r - 14, fontSize / 3, maxWidth);
      ctx.restore();
    });

    // Center circle
    ctx.beginPath();
    ctx.arc(r, r, 22, 0, 2 * Math.PI);
    ctx.fillStyle = '#f0efeb';
    ctx.shadowColor = 'rgba(42,26,14,0.12)';
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(139,94,60,0.30)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  function flashWinner(finalAngle: number, winnerIndex: number, callback: () => void) {
    let count = 0;
    function step() {
      if (count >= 6) {
        draw(finalAngle);
        callback();
        return;
      }
      draw(finalAngle, winnerIndex, count % 2 === 0);
      count++;
      setTimeout(step, 160);
    }
    step();
  }

  function spin() {
    if (spinning || flashing || disabled || names.length === 0) return;
    setSpinning(true);

    const totalRotation = 2 * Math.PI * (8 + Math.random() * 5);
    const duration = 3500 + Math.random() * 500;
    const start = performance.now();
    const startAngle = angleRef.current;

    function easeOut(t: number) {
      return 1 - Math.pow(1 - t, 4);
    }

    function frame(now: number) {
      const elapsed = now - start;
      const t = Math.min(elapsed / duration, 1);
      const current = startAngle + totalRotation * easeOut(t);
      angleRef.current = current;
      draw(current);

      if (t < 1) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        setSpinning(false);
        const arc = (2 * Math.PI) / names.length;
        const pointerAngle = -Math.PI / 2;
        const normalized = ((pointerAngle - current) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
        const index = Math.floor(normalized / arc) % names.length;

        setFlashing(true);
        flashWinner(current, index, () => {
          setFlashing(false);
          onResult(index);
        });
      }
    }

    rafRef.current = requestAnimationFrame(frame);
  }

  if (names.length === 0) return null;

  const isActive = spinning || flashing;

  return (
    <div ref={containerRef} className="flex flex-col items-center gap-6 w-full">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Pointer */}
        <div
          className={`absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 z-10 ${flashing ? 'animate-pointer-bounce' : ''}`}
          style={{
            width: 0, height: 0,
            borderLeft: '12px solid transparent',
            borderRight: '12px solid transparent',
            borderTop: '28px solid #8b5e3c',
            filter: 'drop-shadow(0 2px 4px rgba(42,26,14,0.15))',
          }}
        />
        <canvas
          ref={canvasRef}
          width={size}
          height={size}
          className={`rounded-full transition-shadow duration-300 ${spinning ? 'wheel-spinning' : ''}`}
          style={{ display: 'block', boxShadow: '0 4px 24px rgba(42,26,14,0.12)' }}
        />
      </div>

      <button
        onClick={spin}
        disabled={isActive || disabled}
        className="px-12 py-4 rounded-2xl text-white font-bold text-lg tracking-wide active:scale-95 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
        style={{ background: isActive ? '#a07050' : '#8b5e3c', boxShadow: '0 4px 16px rgba(42,26,14,0.18)' }}
      >
        {spinning ? '旋轉中…' : flashing ? '✦ 就是你！' : '轉！'}
      </button>
    </div>
  );
}
