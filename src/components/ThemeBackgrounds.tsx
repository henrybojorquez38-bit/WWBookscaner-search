import React, { useEffect, useRef } from 'react';
import { ReaderTheme } from '../types/wikipedia';

const IMAGE_CRIMSON_DRAGON =
  '/assets/aistudio/Meta_AI_939738694_2429400237882270_4417212061422262040_n_20261217_213341_2ca22d61.webp';
const ICON_DARK_MINOMUS =
  '/assets/aistudio/Meta_AI_939738989_2976308032737782_7670932685189296309_n_20261216_165945_1b6b6db2.webp';
const ICON_LIGHT_GRAFFITI =
  '/assets/aistudio/Meta_AI_wwbookscaner_cutout_20261217_210740_cd1dfa45.png';
const ICON_KHAKI_GIABOOK =
  '/assets/aistudio/Meta_AI_939641325_1517848740255268_255848410241693610_n_20261216_110256_2896126c.webp';
const IMAGE_GAMETA_CYBER =
  '/assets/aistudio/Meta_AI_939719787_1490374572449830_4638713641144609113_n_20261216_113556_9f9e04ef.webp';

/**
 * 1) Matrix Cyberpunk Purple Neon Telemetry Canvas
 */
const CyberPurpleMatrixCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const glyphs = '01アイウエオカキクケコサシスセソタチツテトナニヌネノABCDEF789<>+=*';
    const fontSize = 15;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let columns = Math.ceil(width / fontSize);
    let drops = Array.from({ length: columns }, () => Math.random() * (height / fontSize));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      columns = Math.ceil(width / fontSize);
      drops = Array.from({ length: columns }, () => Math.random() * (height / fontSize));
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    let lastTick = 0;

    const drawFrame = (timestamp: number) => {
      if (!prefersReduced && timestamp - lastTick < 46) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }
      lastTick = timestamp;

      ctx.fillStyle = 'rgba(8, 2, 20, 0.16)';
      ctx.fillRect(0, 0, width, height);

      ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;

      for (let i = 0; i < drops.length; i++) {
        const ch = glyphs.charAt(Math.floor(Math.random() * glyphs.length));
        const x = i * fontSize;
        const y = drops[i] * fontSize;

        // Bright fuchsia/lilac lead character
        ctx.fillStyle = i % 5 === 0 ? '#f5d0fe' : '#e879f9';
        ctx.shadowColor = '#c026d3';
        ctx.shadowBlur = 10;
        ctx.fillText(ch, x, y);

        // Trailing deep neon violet echo
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(168, 85, 247, 0.58)';
        ctx.fillText(
          glyphs.charAt(Math.floor(Math.random() * glyphs.length)),
          x,
          y - fontSize
        );

        if (y > height && Math.random() > 0.965) {
          drops[i] = 0;
        }
        drops[i] += 0.72 + (i % 3) * 0.16;
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    // Initial pre-fill so matrix columns are visible immediately
    ctx.fillStyle = '#070214';
    ctx.fillRect(0, 0, width, height);
    for (let k = 0; k < 22; k++) {
      drawFrame(k * 60);
    }

    if (!prefersReduced) {
      rafId = requestAnimationFrame(drawFrame);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-75" />;
};

/**
 * 2) Inferno Fire Meteor Shower + Rising Neon Flames Canvas
 */
const InfernoFireCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    interface FireMeteor {
      x: number;
      y: number;
      vx: number;
      vy: number;
      length: number;
      size: number;
      hue: number;
    }

    interface FlameEmber {
      x: number;
      y: number;
      vy: number;
      vx: number;
      radius: number;
      alpha: number;
      phase: number;
    }

    const createMeteor = (initial = false): FireMeteor => ({
      x: Math.random() * width * 1.25,
      y: initial ? Math.random() * height * 0.75 : -40 - Math.random() * 180,
      vx: -4.2 - Math.random() * 5.2,
      vy: 4.8 + Math.random() * 5.4,
      length: 70 + Math.random() * 115,
      size: 2.2 + Math.random() * 2.6,
      hue: 12 + Math.random() * 34,
    });

    const createEmber = (initial = false): FlameEmber => ({
      x: Math.random() * width,
      y: initial ? height * (0.45 + Math.random() * 0.55) : height + Math.random() * 40,
      vy: -1.1 - Math.random() * 2.4,
      vx: (Math.random() - 0.5) * 0.9,
      radius: 1.5 + Math.random() * 3.8,
      alpha: 0.45 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
    });

    const meteors: FireMeteor[] = Array.from({ length: 22 }, () => createMeteor(true));
    const embers: FlameEmber[] = Array.from({ length: 75 }, () => createEmber(true));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    let t = 0;

    const render = () => {
      t += 0.035;
      ctx.clearRect(0, 0, width, height);

      // Rising neon flame glow waves at the bottom hell horizon
      const flameGrad = ctx.createLinearGradient(0, height * 0.68, 0, height);
      flameGrad.addColorStop(0, 'rgba(255, 69, 0, 0)');
      flameGrad.addColorStop(0.55, 'rgba(234, 42, 0, 0.24)');
      flameGrad.addColorStop(0.85, 'rgba(255, 115, 0, 0.48)');
      flameGrad.addColorStop(1, 'rgba(255, 200, 45, 0.62)');
      ctx.fillStyle = flameGrad;
      ctx.fillRect(0, height * 0.68, width, height * 0.32);

      // Animated neon flame tongues along bottom edge
      const tongueCount = Math.max(12, Math.floor(width / 78));
      for (let i = 0; i < tongueCount; i++) {
        const baseX = (i / tongueCount) * width + 32;
        const sway = Math.sin(t * 2.1 + i * 1.3) * 18;
        const flameH = 75 + Math.sin(t * 3.2 + i * 0.9) * 32 + (i % 3) * 24;
        const g = ctx.createRadialGradient(
          baseX + sway * 0.4,
          height - flameH * 0.25,
          4,
          baseX,
          height,
          flameH * 1.1
        );
        g.addColorStop(0, 'rgba(255, 240, 140, 0.65)');
        g.addColorStop(0.35, 'rgba(255, 110, 10, 0.5)');
        g.addColorStop(0.75, 'rgba(220, 20, 0, 0.22)');
        g.addColorStop(1, 'rgba(150, 0, 0, 0)');

        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(baseX - 46, height + 10);
        ctx.quadraticCurveTo(baseX - 18 + sway, height - flameH * 0.65, baseX + sway, height - flameH);
        ctx.quadraticCurveTo(baseX + 22 + sway * 0.6, height - flameH * 0.55, baseX + 46, height + 10);
        ctx.closePath();
        ctx.fill();
      }

      // Fiery neon shooting stars / meteor shower
      for (const m of meteors) {
        const speed = Math.hypot(m.vx, m.vy) || 1;
        const tailX = m.x - (m.vx / speed) * m.length;
        const tailY = m.y - (m.vy / speed) * m.length;

        const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        grad.addColorStop(0, 'rgba(255, 250, 210, 0.98)');
        grad.addColorStop(0.22, `hsla(${m.hue + 14}, 100%, 62%, 0.92)`);
        grad.addColorStop(0.65, `hsla(${m.hue}, 100%, 48%, 0.45)`);
        grad.addColorStop(1, 'rgba(255, 30, 0, 0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = m.size * 1.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        // Blazing star head with 4-point flare
        ctx.fillStyle = '#fff7d6';
        ctx.shadowColor = '#ff5e00';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size * 1.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        if (!prefersReduced) {
          m.x += m.vx;
          m.y += m.vy;
          if (m.y > height + 100 || m.x < -120) {
            Object.assign(m, createMeteor(false));
          }
        }
      }

      // Rising glowing embers
      for (const e of embers) {
        const pulse = 0.7 + 0.3 * Math.sin(t * 3 + e.phase);
        ctx.fillStyle = `rgba(255, ${140 + Math.floor(pulse * 90)}, 35, ${e.alpha * pulse})`;
        ctx.shadowColor = '#ff4500';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        if (!prefersReduced) {
          e.y += e.vy;
          e.x += e.vx + Math.sin(t * 2 + e.phase) * 0.45;
          if (e.y < -20) {
            Object.assign(e, createEmber(false));
          }
        }
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
};

/**
 * 3) Bio-Cyber Dark Green & Neon Cyan Matrix + Floating Bio-Cells Canvas
 */
const BioCyberMatrixCellsCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const glyphs = '01ATCG◈◇▣░▒▓ネオン0194';
    const fontSize = 14;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let columns = Math.ceil(width / 22);
    let drops = Array.from({ length: columns }, () => Math.random() * (height / fontSize));

    interface BioCell {
      x: number;
      y: number;
      r: number;
      vx: number;
      vy: number;
      phase: number;
      cyanTint: boolean;
    }

    const cells: BioCell[] = Array.from({ length: 18 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * (height * 0.78),
      r: 18 + Math.random() * 34,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.28,
      phase: i * 0.7,
      cyanTint: i % 2 === 0,
    }));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      columns = Math.ceil(width / 22);
      drops = Array.from({ length: columns }, () => Math.random() * (height / fontSize));
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    let time = 0;

    const render = () => {
      time += 0.018;
      ctx.clearRect(0, 0, width, height);

      // Subtle Matrix dark green & cyan data columns
      ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;
      for (let i = 0; i < drops.length; i++) {
        const x = i * 22 + 6;
        const headY = drops[i] * fontSize;
        for (let trail = 0; trail < 8; trail++) {
          const ty = headY - trail * fontSize;
          if (ty < 0 || ty > height * 0.86) continue;
          const alpha = (1 - trail / 8) * (trail === 0 ? 0.62 : 0.28);
          ctx.fillStyle =
            trail === 0
              ? `rgba(45, 255, 224, ${alpha})`
              : `rgba(16, 185, 129, ${alpha})`;
          const ch = glyphs.charAt((i * 7 + trail + Math.floor(time * 5)) % glyphs.length);
          ctx.fillText(ch, x, ty);
        }
        if (!prefersReduced) {
          drops[i] += 0.28 + (i % 4) * 0.08;
          if (drops[i] * fontSize > height * 0.92 && Math.random() > 0.96) {
            drops[i] = 0;
          }
        }
      }

      // Floating Organic Bio-Cells (double membrane + glowing cyan/emerald nucleus)
      for (const c of cells) {
        const wobble = 1 + Math.sin(time * 1.4 + c.phase) * 0.05;
        const rx = c.r * wobble;
        const ry = c.r * (2 - wobble);

        // Outer soft glow
        const cellGrad = ctx.createRadialGradient(c.x, c.y, rx * 0.1, c.x, c.y, rx * 1.25);
        cellGrad.addColorStop(
          0,
          c.cyanTint ? 'rgba(34, 211, 238, 0.28)' : 'rgba(16, 185, 129, 0.26)'
        );
        cellGrad.addColorStop(0.65, 'rgba(6, 78, 59, 0.14)');
        cellGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = cellGrad;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, rx * 1.2, ry * 1.2, c.phase, 0, Math.PI * 2);
        ctx.fill();

        // Outer membrane ring
        ctx.strokeStyle = c.cyanTint
          ? 'rgba(45, 212, 191, 0.48)'
          : 'rgba(52, 211, 153, 0.44)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, rx, ry, c.phase, 0, Math.PI * 2);
        ctx.stroke();

        // Inner cytoplasm membrane
        ctx.strokeStyle = 'rgba(0, 255, 200, 0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, rx * 0.72, ry * 0.72, c.phase + 0.5, 0, Math.PI * 2);
        ctx.stroke();

        // Glowing nucleus
        ctx.fillStyle = c.cyanTint
          ? 'rgba(103, 232, 249, 0.62)'
          : 'rgba(110, 231, 183, 0.58)';
        ctx.beginPath();
        ctx.arc(
          c.x + Math.cos(c.phase) * rx * 0.18,
          c.y + Math.sin(c.phase) * ry * 0.18,
          Math.max(3.5, c.r * 0.22),
          0,
          Math.PI * 2
        );
        ctx.fill();

        // Tiny organelle dots
        ctx.fillStyle = 'rgba(167, 243, 208, 0.45)';
        ctx.beginPath();
        ctx.arc(c.x - rx * 0.34, c.y + ry * 0.2, 2.2, 0, Math.PI * 2);
        ctx.arc(c.x + rx * 0.28, c.y - ry * 0.28, 1.8, 0, Math.PI * 2);
        ctx.fill();

        if (!prefersReduced) {
          c.x += c.vx;
          c.y += c.vy;
          if (c.x < -c.r * 2) c.x = width + c.r;
          if (c.x > width + c.r * 2) c.x = -c.r;
          if (c.y < -c.r * 2) c.y = height * 0.78;
          if (c.y > height * 0.8) c.y = -c.r;
        }
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
};

interface ThemeBackgroundsProps {
  theme: ReaderTheme;
}

export const ThemeBackgrounds: React.FC<ThemeBackgroundsProps> = ({ theme }) => {
  // 1. Crimson: User-provided crimson dragon & globe WWbookscaner artwork
  if (theme === 'crimson') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none bg-[radial-gradient(circle_at_center,#9e000c_0%,#750008_55%,#4a0004_100%)]"
      >
        {/* Subtle full-bleed ambient fill */}
        <img
          src={IMAGE_CRIMSON_DRAGON}
          alt=""
          className="absolute inset-0 w-full h-full object-cover object-center opacity-30 blur-xl scale-110"
        />
        {/* Crisp centered full artwork so dragon, globe, stars & logo remain fully visible */}
        <div className="absolute inset-0 flex items-center justify-center">
          <img
            src={IMAGE_CRIMSON_DRAGON}
            alt=""
            className="w-full h-full max-w-[920px] max-h-[920px] object-contain opacity-85"
          />
        </div>
        {/* Measured readability scrim */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#4a0005]/50 via-[#6b0008]/25 to-[#3d0004]/60" />
      </div>
    );
  }

  // 2. Dark (Fondo Negro): 1st attached icon (Studio Minomus)
  if (theme === 'dark') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none bg-[#050507]"
      >
        <div className="absolute inset-0 flex items-center justify-center p-6">
          <img
            src={ICON_DARK_MINOMUS}
            alt=""
            className="w-[min(84vw,620px)] h-[min(84vw,620px)] object-contain opacity-45 drop-shadow-[0_0_45px_rgba(255,255,255,0.16)]"
          />
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_28%,rgba(5,5,7,0.82)_82%)]" />
      </div>
    );
  }

  // 3. Light (Fondo Blanco): 2nd attached icon (WWbookscaner graffiti open book)
  if (theme === 'light') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none bg-white"
      >
        <div className="absolute inset-0 flex items-center justify-center p-6">
          <img
            src={ICON_LIGHT_GRAFFITI}
            alt=""
            className="w-[min(86vw,680px)] max-h-[78vh] object-contain opacity-30 sm:opacity-35"
          />
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.22)_0%,rgba(255,255,255,0.72)_78%)]" />
      </div>
    );
  }

  // 4. Sepia / Khaki (Fondo Blanco con Caqui): 3rd attached icon (GIA Book)
  if (theme === 'sepia') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none bg-khaki-paper"
      >
        <div className="absolute inset-0 flex items-center justify-center p-6">
          <img
            src={ICON_KHAKI_GIABOOK}
            alt=""
            className="w-[min(84vw,640px)] max-h-[78vh] object-contain opacity-38 mix-blend-multiply"
          />
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(253,249,238,0.15)_0%,rgba(227,212,175,0.58)_85%)]" />
      </div>
    );
  }

  // 5. Gameta GIA (4th attached image full-bleed cyberpunk neon)
  if (theme === 'gameta') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none bg-[#070210]"
      >
        <img
          src={IMAGE_GAMETA_CYBER}
          alt=""
          className="absolute inset-0 w-full h-full object-cover object-center opacity-58"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#090214]/75 via-[#110424]/45 to-[#070210]/85" />
      </div>
    );
  }

  // 6. Cyber-Purple: Matrix Style #1 — Neon Purple Cyberpunk Telemetry
  if (theme === 'cyber-purple') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none bg-cyber-purple"
      >
        <CyberPurpleMatrixCanvas />

        {/* Cyberpunk Purple Neon Telemetry HUD Overlay */}
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full opacity-55"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <filter id="purple-neon-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer Cyberpunk Telemetry Frame & Corner Reticles */}
          <g stroke="#c084fc" strokeOpacity="0.45" strokeWidth="1.5" filter="url(#purple-neon-glow)">
            <path d="M 48 110 L 48 48 L 130 48" />
            <path d="M 1392 110 L 1392 48 L 1310 48" />
            <path d="M 48 790 L 48 852 L 130 852" />
            <path d="M 1392 790 L 1392 852 L 1310 852" />
            <line x1="60" y1="450" x2="180" y2="450" strokeDasharray="6 6" />
            <line x1="1260" y1="450" x2="1380" y2="450" strokeDasharray="6 6" />
          </g>

          {/* Center Rotating Telemetry Radar Rings */}
          <g filter="url(#purple-neon-glow)">
            <circle
              cx="720"
              cy="450"
              r="280"
              stroke="#a855f7"
              strokeOpacity="0.35"
              strokeWidth="1.6"
              strokeDasharray="18 10 4 10"
              className="ww-radar-spin-slow"
            />
            <circle
              cx="720"
              cy="450"
              r="220"
              stroke="#e879f9"
              strokeOpacity="0.42"
              strokeWidth="2"
              strokeDasharray="48 18 12 18"
              className="ww-radar-spin-reverse"
            />
            <circle
              cx="720"
              cy="450"
              r="150"
              stroke="#c026d3"
              strokeOpacity="0.32"
              strokeWidth="1.2"
              strokeDasharray="6 6"
            />
            {/* Crosshair Ticks */}
            <line x1="720" y1="140" x2="720" y2="210" stroke="#e879f9" strokeOpacity="0.45" strokeWidth="1.5" />
            <line x1="720" y1="690" x2="720" y2="760" stroke="#e879f9" strokeOpacity="0.45" strokeWidth="1.5" />
            <line x1="410" y1="450" x2="480" y2="450" stroke="#e879f9" strokeOpacity="0.45" strokeWidth="1.5" />
            <line x1="960" y1="450" x2="1030" y2="450" stroke="#e879f9" strokeOpacity="0.45" strokeWidth="1.5" />
          </g>

          {/* Left & Right Telemetry Oscilloscope Waveforms */}
          <g stroke="#e879f9" strokeOpacity="0.5" strokeWidth="2" filter="url(#purple-neon-glow)">
            <path d="M 70 680 L 110 680 L 128 632 L 146 720 L 166 650 L 184 696 L 204 680 L 290 680" />
            <path d="M 1150 680 L 1220 680 L 1238 642 L 1256 716 L 1276 628 L 1296 704 L 1316 680 L 1370 680" />
          </g>

          {/* Bottom Neon Perspective Grid */}
          <g stroke="#a855f7" strokeOpacity="0.28" strokeWidth="1">
            <line x1="0" y1="740" x2="1440" y2="740" />
            <line x1="0" y1="780" x2="1440" y2="780" />
            <line x1="0" y1="830" x2="1440" y2="830" />
            <line x1="0" y1="885" x2="1440" y2="885" />
            <line x1="720" y1="740" x2="720" y2="900" />
            <line x1="560" y1="740" x2="360" y2="900" />
            <line x1="880" y1="740" x2="1080" y2="900" />
            <line x1="400" y1="740" x2="40" y2="900" />
            <line x1="1040" y1="740" x2="1400" y2="900" />
          </g>
        </svg>
      </div>
    );
  }

  // 7. Inferno: Matrix Style #2 — Fire Meteor Shower, Neon Flames & Hellscape
  if (theme === 'inferno') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none bg-inferno-hell"
      >
        <InfernoFireCanvas />

        {/* Jagged Volcanic Hellscape Mountains Silhouette at Bottom */}
        <svg
          viewBox="0 0 1440 280"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 right-0 w-full h-44 sm:h-56 opacity-90"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="lava-rim" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff6a00" stopOpacity="0.9" />
              <stop offset="35%" stopColor="#520802" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#140201" stopOpacity="1" />
            </linearGradient>
          </defs>
          {/* Back volcanic ridge */}
          <path
            d="M 0 280 L 0 175 L 110 118 L 210 165 L 330 88 L 460 158 L 590 74 L 720 148 L 860 66 L 990 146 L 1120 82 L 1260 142 L 1370 96 L 1440 150 L 1440 280 Z"
            fill="#280502"
            stroke="#ff5500"
            strokeOpacity="0.5"
            strokeWidth="2"
          />
          {/* Front obsidian spires with molten rim */}
          <path
            d="M 0 280 L 0 212 L 85 162 L 170 205 L 275 136 L 390 210 L 505 144 L 640 216 L 785 130 L 920 208 L 1060 140 L 1190 212 L 1320 152 L 1440 206 L 1440 280 Z"
            fill="url(#lava-rim)"
            stroke="#ff9100"
            strokeOpacity="0.65"
            strokeWidth="2"
          />
        </svg>
      </div>
    );
  }

  // 8. Bio-Cyber: Matrix Style #3 — Nebulous Dark Green/Cyan + Bio-Cells + Cybernetic Grid Frame + Futuristic City at Bottom
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none bg-bio-cyber"
    >
      {/* Nebulous Cosmic Dark Green & Neon Cyan Fog Clouds */}
      <div className="absolute -top-24 -left-24 w-[55vw] h-[55vw] max-w-[680px] max-h-[680px] rounded-full bg-[#00ffaa]/12 blur-[110px] ww-nebula-drift" />
      <div
        className="absolute top-1/4 -right-20 w-[50vw] h-[50vw] max-w-[640px] max-h-[640px] rounded-full bg-[#00e5ff]/14 blur-[120px] ww-nebula-drift"
        style={{ animationDelay: '-6s' }}
      />
      <div
        className="absolute bottom-24 left-1/3 w-[45vw] h-[38vw] max-w-[560px] max-h-[420px] rounded-full bg-[#065f46]/35 blur-[95px] ww-nebula-drift"
        style={{ animationDelay: '-10s' }}
      />

      {/* Animated Matrix + Organic Bio-Cells Canvas */}
      <BioCyberMatrixCellsCanvas />

      {/* Cybernetic Grid Frame (Cuadro de Red Cibernética) */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full opacity-55"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <filter id="cyan-grid-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <pattern id="bio-cyber-mesh" width="54" height="54" patternUnits="userSpaceOnUse">
            <path
              d="M 54 0 L 0 0 0 54"
              fill="none"
              stroke="#14b8a6"
              strokeOpacity="0.24"
              strokeWidth="1"
            />
            <circle cx="0" cy="0" r="1.6" fill="#2dd4bf" fillOpacity="0.45" />
          </pattern>
        </defs>

        {/* Central Cybernetic Network Box Frame */}
        <g filter="url(#cyan-grid-glow)">
          <rect
            x="96"
            y="84"
            width="1248"
            height="580"
            rx="16"
            fill="url(#bio-cyber-mesh)"
            stroke="#00f5d4"
            strokeOpacity="0.38"
            strokeWidth="1.8"
          />
          {/* Cybernetic Corner Brackets */}
          <path d="M 80 144 L 80 68 L 164 68" stroke="#2dd4bf" strokeWidth="3" />
          <path d="M 1360 144 L 1360 68 L 1276 68" stroke="#2dd4bf" strokeWidth="3" />
          <path d="M 80 604 L 80 680 L 164 680" stroke="#2dd4bf" strokeWidth="3" />
          <path d="M 1360 604 L 1360 680 L 1276 680" stroke="#2dd4bf" strokeWidth="3" />

          {/* Cybernetic Circuit Nodes & Diagonal Links */}
          <path
            d="M 150 220 L 258 220 L 312 274 L 420 274 M 1290 220 L 1182 220 L 1128 274 L 1020 274"
            stroke="#00ff9d"
            strokeOpacity="0.45"
            strokeWidth="1.6"
          />
          <circle cx="258" cy="220" r="4" fill="#00f5d4" />
          <circle cx="420" cy="274" r="4" fill="#00ff9d" />
          <circle cx="1182" cy="220" r="4" fill="#00f5d4" />
          <circle cx="1020" cy="274" r="4" fill="#00ff9d" />
        </g>
      </svg>

      {/* Futuristic Dark-Green & Neon-Cyan City Skyline at the Bottom */}
      <svg
        viewBox="0 0 1440 270"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 right-0 w-full h-44 sm:h-60 opacity-95"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="city-horizon-glow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00f5d4" stopOpacity="0" />
            <stop offset="62%" stopColor="#059669" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#00f5d4" stopOpacity="0.45" />
          </linearGradient>
          <linearGradient id="tower-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#052e27" />
            <stop offset="100%" stopColor="#01120f" />
          </linearGradient>
          <filter id="city-neon" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Ambient Horizon Fog Glow behind City */}
        <rect x="0" y="70" width="1440" height="200" fill="url(#city-horizon-glow)" />

        {/* Distant Layer Futuristic Towers */}
        <g fill="#03211c" stroke="#0d9488" strokeOpacity="0.45" strokeWidth="1.2">
          <path d="M 35 270 V 140 L 58 118 L 82 140 V 270 Z" />
          <path d="M 190 270 V 96 L 210 64 L 230 96 V 270 Z" />
          <path d="M 390 270 V 112 H 442 V 270 Z" />
          <path d="M 610 270 V 82 L 642 48 L 674 82 V 270 Z" />
          <path d="M 855 270 V 90 L 882 58 L 910 90 V 270 Z" />
          <path d="M 1065 270 V 104 H 1126 V 270 Z" />
          <path d="M 1275 270 V 88 L 1304 54 L 1334 88 V 270 Z" />
        </g>

        {/* Foreground Futuristic Skyscrapers with Neon Cyan/Emerald Edges */}
        <g fill="url(#tower-fill)" stroke="#2dd4bf" strokeOpacity="0.82" strokeWidth="1.6" filter="url(#city-neon)">
          {/* Left Sector */}
          <path d="M 0 270 V 170 H 52 V 132 H 104 V 270 Z" />
          <path d="M 118 270 V 116 L 146 86 L 174 116 V 270 Z" />
          <line x1="146" y1="86" x2="146" y2="54" stroke="#00ff9d" strokeWidth="2" />
          <path d="M 248 270 V 126 H 316 V 92 H 358 V 270 Z" />

          {/* Center Citadel Mega-Towers */}
          <path d="M 458 270 V 136 L 490 108 H 542 V 270 Z" />
          <path d="M 556 270 V 96 L 588 64 L 620 96 V 270 Z" />
          <line x1="588" y1="64" x2="588" y2="24" stroke="#00f5d4" strokeWidth="2.2" />
          <path d="M 684 270 V 68 L 720 34 L 756 68 V 270 Z" />
          <line x1="720" y1="34" x2="720" y2="4" stroke="#00ff9d" strokeWidth="2.4" />
          <path d="M 776 270 V 112 H 842 V 270 Z" />

          {/* Right Sector */}
          <path d="M 926 270 V 104 L 962 72 L 998 104 V 270 Z" />
          <line x1="962" y1="72" x2="962" y2="38" stroke="#00f5d4" strokeWidth="2" />
          <path d="M 1018 270 V 142 H 1086 V 270 Z" />
          <path d="M 1140 270 V 94 L 1178 66 L 1216 94 V 270 Z" />
          <path d="M 1236 270 V 134 H 1304 V 270 Z" />
          <path d="M 1348 270 V 110 L 1396 86 H 1440 V 270 Z" />
        </g>

        {/* Elevated Glowing Skybridges */}
        <g stroke="#00ff9d" strokeOpacity="0.7" strokeWidth="2" filter="url(#city-neon)">
          <line x1="174" y1="184" x2="248" y2="184" />
          <line x1="620" y1="158" x2="684" y2="158" />
          <line x1="756" y1="174" x2="776" y2="174" />
          <line x1="998" y1="190" x2="1018" y2="190" />
        </g>

        {/* Neon Cyan & Emerald Skyscraper Window Strips */}
        <g fill="#2dd4bf" fillOpacity="0.72">
          <rect x="136" y="128" width="20" height="4" />
          <rect x="136" y="142" width="20" height="4" />
          <rect x="136" y="156" width="20" height="4" />
          <rect x="266" y="146" width="34" height="4" />
          <rect x="266" y="162" width="34" height="4" />
          <rect x="266" y="178" width="34" height="4" />
          <rect x="576" y="108" width="24" height="4" />
          <rect x="576" y="124" width="24" height="4" />
          <rect x="576" y="140" width="24" height="4" />
          <rect x="702" y="80" width="36" height="5" fill="#00ff9d" />
          <rect x="702" y="98" width="36" height="5" />
          <rect x="702" y="116" width="36" height="5" fill="#00ff9d" />
          <rect x="702" y="134" width="36" height="5" />
          <rect x="702" y="152" width="36" height="5" fill="#00ff9d" />
          <rect x="946" y="116" width="32" height="4" />
          <rect x="946" y="132" width="32" height="4" fill="#00ff9d" />
          <rect x="946" y="148" width="32" height="4" />
          <rect x="1162" y="108" width="32" height="4" fill="#00ff9d" />
          <rect x="1162" y="124" width="32" height="4" />
          <rect x="1162" y="140" width="32" height="4" />
          <rect x="1368" y="128" width="44" height="4" />
          <rect x="1368" y="146" width="44" height="4" fill="#00ff9d" />
        </g>

        {/* Glowing Base Neon Horizon Line */}
        <line x1="0" y1="266" x2="1440" y2="266" stroke="#00f5d4" strokeWidth="3" strokeOpacity="0.8" />
      </svg>
    </div>
  );
};
