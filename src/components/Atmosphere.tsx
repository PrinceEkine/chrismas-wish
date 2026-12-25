import React, { useEffect, useRef } from 'react';

interface AtmosphereProps {
  /** Enable gentle floating hearts for the special letter experience */
  showHearts?: boolean;
  /** Render twinkling fairy lights garland along the top edge */
  showLights?: boolean;
  /** Adjust snow intensity slightly for welcome vs reading screens */
  density?: 'soft' | 'full';
}

interface Flake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  driftX: number;
  phase: number;
  alpha: number;
  gold: boolean;
}

const LIGHT_COUNT = 18;
const HEARTS = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  left: `${6 + ((i * 8.3) % 88)}%`,
  delay: `${(i * 1.15) % 9}s`,
  duration: `${8.5 + (i % 4) * 1.6}s`,
  size: 10 + (i % 3) * 4,
}));

export const Atmosphere: React.FC<AtmosphereProps> = ({
  showHearts = false,
  showLights = true,
  density = 'full',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const count = prefersReduced
      ? 24
      : density === 'full'
        ? Math.min(82, Math.floor((width * height) / 17000))
        : Math.min(46, Math.floor((width * height) / 28000));

    const flakes: Flake[] = Array.from({ length: count }, (_, i) => {
      const gold = i % 5 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: gold ? 1.1 + Math.random() * 1.8 : 0.9 + Math.random() * 2.1,
        speedY: gold ? 0.14 + Math.random() * 0.25 : 0.28 + Math.random() * 0.52,
        driftX: (Math.random() - 0.5) * 0.35,
        phase: Math.random() * Math.PI * 2,
        alpha: gold ? 0.35 + Math.random() * 0.45 : 0.22 + Math.random() * 0.42,
        gold,
      };
    });

    let rafId = 0;
    let lastTime = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 16.67, 2.5);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        if (!prefersReduced) {
          f.phase += 0.012 * dt;
          f.y += (f.gold ? -f.speedY * 0.35 : f.speedY) * dt;
          f.x += (f.driftX + Math.sin(f.phase) * 0.24) * dt;

          if (!f.gold && f.y > height + 8) {
            f.y = -8;
            f.x = Math.random() * width;
          } else if (f.gold && f.y < -8) {
            f.y = height + 8;
            f.x = Math.random() * width;
          }
          if (f.x > width + 8) f.x = -8;
          if (f.x < -8) f.x = width + 8;
        }

        const shimmer = f.gold ? 0.65 + 0.35 * Math.sin(f.phase * 2.4) : 1;
        const opacity = f.alpha * shimmer;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        if (f.gold) {
          ctx.fillStyle = `rgba(240, 212, 146, ${opacity.toFixed(3)})`;
          ctx.shadowBlur = 8;
          ctx.shadowColor = 'rgba(217, 181, 111, 0.55)';
        } else {
          ctx.fillStyle = `rgba(250, 245, 235, ${opacity.toFixed(3)})`;
          ctx.shadowBlur = 0;
        }
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      if (!prefersReduced) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame(performance.now());

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [density]);

  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden" aria-hidden="true">
      {/* Subtle twinkling holiday fairy-light string */}
      {showLights && (
        <div className="absolute inset-x-0 top-0 h-14 overflow-hidden opacity-85">
          <svg
            viewBox="0 0 1200 56"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            <path
              d="M0,10 Q150,40 300,12 T600,14 T900,12 T1200,16"
              fill="none"
              stroke="rgba(217,181,111,0.22)"
              strokeWidth="1.2"
            />
          </svg>
          <div className="absolute inset-0 flex items-start justify-around px-2">
            {Array.from({ length: LIGHT_COUNT }, (_, i) => {
              const offset = Math.round(Math.sin((i / (LIGHT_COUNT - 1)) * Math.PI * 3) * 8 + 14);
              const isWarm = i % 3 !== 1;
              return (
                <span
                  key={i}
                  className="animate-twinkle block rounded-full"
                  style={{
                    marginTop: `${offset}px`,
                    width: isWarm ? '6px' : '5px',
                    height: isWarm ? '6px' : '5px',
                    animationDelay: `${(i * 0.37) % 3.2}s`,
                    animationDuration: `${2.8 + (i % 3) * 0.7}s`,
                    backgroundColor: isWarm ? '#F4D896' : '#E8737A',
                    boxShadow: isWarm
                      ? '0 0 12px 3px rgba(240, 210, 130, 0.65)'
                      : '0 0 10px 2px rgba(200, 75, 82, 0.5)',
                  }}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Optimized falling snow & floating golden dust canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Gentle floating hearts reserved for the special experience */}
      {showHearts && (
        <div className="absolute inset-x-0 bottom-0 h-full overflow-hidden">
          {HEARTS.map((heart) => (
            <svg
              key={heart.id}
              viewBox="0 0 24 24"
              fill="currentColor"
              className="animate-float-heart absolute bottom-8 text-[#D9B56F]/55"
              style={{
                left: heart.left,
                width: `${heart.size}px`,
                height: `${heart.size}px`,
                animationDelay: heart.delay,
                animationDuration: heart.duration,
              }}
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          ))}
        </div>
      )}
    </div>
  );
};
