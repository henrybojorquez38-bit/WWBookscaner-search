import React from 'react';

interface StarSpec {
  id: string;
  x: number;
  y: number;
  size: number;
  delay: string;
  duration: string;
  opacity: number;
}

const NEON_STARS: StarSpec[] = [
  // Prominent four-pointed stars framing the globe & dragon
  { id: 's1', x: 14, y: 18, size: 36, delay: '0s', duration: '3.6s', opacity: 0.95 },
  { id: 's2', x: 86, y: 18, size: 42, delay: '0.8s', duration: '4.1s', opacity: 0.95 },
  { id: 's3', x: 9, y: 54, size: 28, delay: '1.4s', duration: '3.8s', opacity: 0.85 },
  { id: 's4', x: 91, y: 48, size: 32, delay: '0.4s', duration: '4.4s', opacity: 0.9 },
  { id: 's5', x: 18, y: 80, size: 38, delay: '1.1s', duration: '3.9s', opacity: 0.9 },
  { id: 's6', x: 82, y: 78, size: 34, delay: '1.9s', duration: '4.2s', opacity: 0.92 },
  // Medium accent stars around the outer perimeter
  { id: 's7', x: 27, y: 12, size: 20, delay: '0.6s', duration: '3.4s', opacity: 0.8 },
  { id: 's8', x: 73, y: 12, size: 22, delay: '1.7s', duration: '3.7s', opacity: 0.82 },
  { id: 's9', x: 20, y: 36, size: 18, delay: '2.1s', duration: '3.3s', opacity: 0.78 },
  { id: 's10', x: 80, y: 34, size: 24, delay: '0.3s', duration: '4.0s', opacity: 0.85 },
  { id: 's11', x: 14, y: 89, size: 22, delay: '1.5s', duration: '3.6s', opacity: 0.75 },
  { id: 's12', x: 87, y: 87, size: 24, delay: '0.9s', duration: '4.3s', opacity: 0.8 },
  // Fine outer sparkle stars
  { id: 's13', x: 5, y: 31, size: 16, delay: '1.2s', duration: '3.5s', opacity: 0.7 },
  { id: 's14', x: 95, y: 29, size: 18, delay: '2.3s', duration: '3.8s', opacity: 0.75 },
  { id: 's15', x: 7, y: 72, size: 20, delay: '0.5s', duration: '4.5s', opacity: 0.72 },
  { id: 's16', x: 93, y: 69, size: 16, delay: '1.8s', duration: '3.4s', opacity: 0.7 },
  { id: 's17', x: 34, y: 89, size: 18, delay: '2.0s', duration: '4.0s', opacity: 0.75 },
  { id: 's18', x: 66, y: 89, size: 20, delay: '0.2s', duration: '3.9s', opacity: 0.78 },
];

// Generate dragon belly scale ribs and dorsal ridge spikes mathematically along the outer orbit
// Center = (400, 400), Globe radius = 185 (completely unobstructed inside!)
// Dragon coils smoothly around radius 232..262 from angle 125deg (upper-left head) counter-clockwise
// down left -> bottom -> right -> upper-right tail (-38deg), leaving the entire Earth globe 100% visible!
function polarToXY(cx: number, cy: number, r: number, deg: number): [number, number] {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function buildDragonGeometry() {
  const cx = 400;
  const cy = 400;
  // Angle sweep in SVG coords (0=right, 90=bottom, 180=left, 270=top):
  // Head sits near 225deg (upper-left), neck/body curves counter-clockwise through 180 (left) -> 90 (bottom) -> 0 (right) -> -42 (upper-right tail tip)
  const steps = 44;
  const startAngle = 216;
  const endAngle = -42;

  const outerPoints: Array<[number, number]> = [];
  const innerPoints: Array<[number, number]> = [];
  const spines: string[] = [];
  const ribs: string[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = startAngle + (endAngle - startAngle) * t;
    // Slight sinusoidal serpentine undulation outside the globe (always >= 208px from center so globe r=185 is untouched)
    const wave = Math.sin(t * Math.PI * 5) * 9;
    const centerR = 238 + wave;

    // Taper width: muscular neck & torso, tapering smoothly to slender tail
    const halfWidth =
      t < 0.1
        ? 14 + t * 80
        : t < 0.72
        ? 22 - (t - 0.1) * 9
        : Math.max(3, 16.4 * (1 - (t - 0.72) / 0.28));

    const rOuter = centerR + halfWidth;
    const rInner = Math.max(204, centerR - halfWidth);

    const pOut = polarToXY(cx, cy, rOuter, angle);
    const pIn = polarToXY(cx, cy, rInner, angle);
    outerPoints.push(pOut);
    innerPoints.push(pIn);

    // Dorsal spine triangles along the outer edge
    if (i >= 2 && i <= steps - 3 && i % 2 === 0) {
      const prevAngle = angle + 3.2;
      const nextAngle = angle - 3.2;
      const tipAngle = angle - 1.8;
      const spikeHeight = t < 0.75 ? 18 - t * 6 : 10;
      const [bx1, by1] = polarToXY(cx, cy, rOuter - 2, prevAngle);
      const [bx2, by2] = polarToXY(cx, cy, rOuter - 2, nextAngle);
      const [tx, ty] = polarToXY(cx, cy, rOuter + spikeHeight, tipAngle);
      spines.push(`M ${bx1.toFixed(1)} ${by1.toFixed(1)} L ${tx.toFixed(1)} ${ty.toFixed(1)} L ${bx2.toFixed(1)} ${by2.toFixed(1)} Z`);
    }

    // Belly scale segment lines across the body
    if (i >= 2 && i <= steps - 4 && i % 2 === 1) {
      const [rx1, ry1] = polarToXY(cx, cy, rInner + 2, angle);
      const [rx2, ry2] = polarToXY(cx, cy, centerR + halfWidth * 0.35, angle - 1.5);
      ribs.push(`M ${rx1.toFixed(1)} ${ry1.toFixed(1)} Q ${(cx + (centerR - 2) * Math.cos(((angle - 0.8) * Math.PI) / 180)).toFixed(1)} ${(cy + (centerR - 2) * Math.sin(((angle - 0.8) * Math.PI) / 180)).toFixed(1)} ${rx2.toFixed(1)} ${ry2.toFixed(1)}`);
    }
  }

  const bodyPathParts: string[] = [];
  outerPoints.forEach(([x, y], idx) => {
    bodyPathParts.push(`${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  });
  for (let i = innerPoints.length - 1; i >= 0; i--) {
    const [x, y] = innerPoints[i];
    bodyPathParts.push(`L ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  bodyPathParts.push('Z');

  return {
    bodyPath: bodyPathParts.join(' '),
    spines,
    ribs,
  };
}

const DRAGON_GEOMETRY = buildDragonGeometry();

export const NeonGlobeBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Centered White Neon Wireframe Globe surrounded by White Dragon with Black Outline */}
      <div className="absolute inset-0 flex items-center justify-center">
        <svg
          viewBox="0 0 800 800"
          className="w-[min(94vw,760px)] h-[min(94vw,760px)] opacity-55 sm:opacity-65 ww-neon-globe-float"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <filter id="neon-white-glow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3.5" result="blurSmall" />
              <feGaussianBlur stdDeviation="9" result="blurLarge" />
              <feMerge>
                <feMergeNode in="blurLarge" />
                <feMergeNode in="blurSmall" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="neon-soft-halo" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="14" result="halo" />
              <feMerge>
                <feMergeNode in="halo" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <clipPath id="globe-clip">
              <circle cx="400" cy="400" r="185" />
            </clipPath>
          </defs>

          {/* ========== LAYER 1: EARTH GLOBE (100% VISIBLE AT CENTER, r=185) ========== */}
          <ellipse
            cx="400"
            cy="400"
            rx="212"
            ry="70"
            transform="rotate(-18 400 400)"
            stroke="#FFFFFF"
            strokeOpacity="0.45"
            strokeWidth="1.4"
            strokeDasharray="6 8"
            filter="url(#neon-white-glow)"
          />

          <circle
            cx="400"
            cy="400"
            r="185"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            filter="url(#neon-soft-halo)"
          />

          <g clipPath="url(#globe-clip)" filter="url(#neon-white-glow)">
            {/* Longitude Meridians */}
            <line x1="400" y1="215" x2="400" y2="585" stroke="#FFFFFF" strokeWidth="1.8" strokeOpacity="0.92" />
            <ellipse cx="400" cy="400" rx="58" ry="185" stroke="#FFFFFF" strokeWidth="1.8" strokeOpacity="0.88" />
            <ellipse cx="400" cy="400" rx="116" ry="185" stroke="#FFFFFF" strokeWidth="1.8" strokeOpacity="0.85" />
            <ellipse cx="400" cy="400" rx="160" ry="185" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity="0.72" />

            {/* Latitude Parallels */}
            <line x1="215" y1="400" x2="585" y2="400" stroke="#FFFFFF" strokeWidth="2.2" strokeOpacity="0.95" />
            <ellipse cx="400" cy="400" rx="185" ry="54" stroke="#FFFFFF" strokeWidth="1.6" strokeOpacity="0.78" />
            <ellipse cx="400" cy="400" rx="185" ry="110" stroke="#FFFFFF" strokeWidth="1.6" strokeOpacity="0.75" />
            <path d="M 248 302 Q 400 332 552 302" stroke="#FFFFFF" strokeWidth="1.7" strokeOpacity="0.85" />
            <path d="M 248 498 Q 400 468 552 498" stroke="#FFFFFF" strokeWidth="1.7" strokeOpacity="0.85" />
            <path d="M 294 252 Q 400 276 506 252" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity="0.78" />
            <path d="M 294 548 Q 400 524 506 548" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity="0.78" />

            {/* Stylized Glowing Continent Outlines */}
            <path
              d="M 282 304 C 300 284, 334 282, 348 302 C 356 314, 344 334, 334 346 C 324 358, 330 378, 318 388 C 302 398, 290 384, 284 368 C 274 346, 268 318, 282 304 Z"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              fill="#FFFFFF"
              fillOpacity="0.1"
            />
            <path
              d="M 328 410 C 346 406, 362 422, 359 444 C 356 466, 344 500, 328 510 C 316 502, 312 474, 310 450 C 308 430, 316 414, 328 410 Z"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              fill="#FFFFFF"
              fillOpacity="0.1"
            />
            <path
              d="M 416 292 C 444 278, 494 282, 516 310 C 532 330, 524 360, 502 372 C 480 384, 460 372, 438 374 C 420 376, 404 360, 402 338 C 400 318, 402 302, 416 292 Z"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              fill="#FFFFFF"
              fillOpacity="0.1"
            />
            <path
              d="M 414 394 C 438 388, 466 400, 472 424 C 480 448, 464 482, 446 500 C 432 494, 422 470, 414 448 C 406 428, 402 400, 414 394 Z"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              fill="#FFFFFF"
              fillOpacity="0.1"
            />
            <path
              d="M 496 458 C 516 452, 534 464, 534 484 C 534 500, 516 508, 500 502 C 488 496, 484 464, 496 458 Z"
              stroke="#FFFFFF"
              strokeWidth="2"
              fill="#FFFFFF"
              fillOpacity="0.1"
            />
          </g>

          {/* ========== LAYER 2: WHITE DRAGON WITH BLACK OUTLINE ENCIRCLING THE GLOBE ========== */}
          <g className="ww-dragon-wrap" strokeLinejoin="round" strokeLinecap="round">
            {/* Outer Sweeping Dragon Wings (positioned outside r=225 so globe stays completely clear) */}
            {/* Left Majestic Wing */}
            <path
              d="M 164 432 C 110 402, 66 350, 54 278 C 86 294, 114 316, 134 344 C 110 310, 96 266, 98 220 C 128 248, 152 284, 166 322 C 154 282, 152 246, 162 212 C 180 248, 192 292, 192 344 L 182 418 Z"
              fill="#FFFFFF"
              stroke="#000000"
              strokeWidth="4.5"
            />
            {/* Wing membrane ribs left */}
            <path d="M 176 382 Q 124 344 74 294" stroke="#000000" strokeWidth="2.4" fill="none" />
            <path d="M 178 364 Q 140 310 108 240" stroke="#000000" strokeWidth="2.4" fill="none" />
            <path d="M 184 352 Q 170 296 164 234" stroke="#000000" strokeWidth="2.4" fill="none" />

            {/* Right Majestic Wing */}
            <path
              d="M 636 426 C 692 396, 734 344, 748 272 C 716 290, 688 312, 668 340 C 692 306, 706 262, 704 218 C 674 246, 650 282, 636 320 C 648 280, 650 244, 640 212 C 622 248, 610 292, 610 344 L 620 416 Z"
              fill="#FFFFFF"
              stroke="#000000"
              strokeWidth="4.5"
            />
            {/* Wing membrane ribs right */}
            <path d="M 624 378 Q 676 340 726 290" stroke="#000000" strokeWidth="2.4" fill="none" />
            <path d="M 622 360 Q 660 306 692 238" stroke="#000000" strokeWidth="2.4" fill="none" />
            <path d="M 616 348 Q 630 292 636 232" stroke="#000000" strokeWidth="2.4" fill="none" />

            {/* Dorsal Ridge Spines along the outer arc of the dragon's body */}
            {DRAGON_GEOMETRY.spines.map((d, i) => (
              <path
                key={`spine-${i}`}
                d={d}
                fill="#FFFFFF"
                stroke="#000000"
                strokeWidth="3.2"
              />
            ))}

            {/* Main Serpentine Coiled White Dragon Body with Bold Black Outline */}
            <path
              d={DRAGON_GEOMETRY.bodyPath}
              fill="#FFFFFF"
              stroke="#000000"
              strokeWidth="4.8"
            />

            {/* Belly Scale Segments (fine black ribs along the coils) */}
            {DRAGON_GEOMETRY.ribs.map((d, i) => (
              <path
                key={`rib-${i}`}
                d={d}
                stroke="#000000"
                strokeWidth="2"
                strokeOpacity="0.85"
                fill="none"
              />
            ))}

            {/* Barbed Dragon Tail Tip at Upper-Right */}
            <path
              d="M 564 236 C 584 218, 608 202, 632 198 C 618 214, 610 226, 622 244 C 600 240, 582 246, 566 254 Z"
              fill="#FFFFFF"
              stroke="#000000"
              strokeWidth="4"
            />
            <path d="M 578 242 L 622 206" stroke="#000000" strokeWidth="2.2" />

            {/* Clawed Foreleg near Lower-Left outside globe */}
            <path
              d="M 232 544 C 216 566, 200 584, 178 594 L 194 596 L 182 612 L 204 604 L 200 622 L 220 602 C 236 588, 248 572, 258 554 Z"
              fill="#FFFFFF"
              stroke="#000000"
              strokeWidth="4"
            />

            {/* Clawed Hindleg near Lower-Right outside globe */}
            <path
              d="M 568 544 C 584 566, 600 584, 622 594 L 606 596 L 618 612 L 596 604 L 600 622 L 580 602 C 564 588, 552 572, 542 554 Z"
              fill="#FFFFFF"
              stroke="#000000"
              strokeWidth="4"
            />

            {/* Fierce White Dragon Head with Black Outline (Upper-Left Arc, looking proudly across the top) */}
            <g transform="translate(216, 206) rotate(-26)">
              {/* Swept-back Horns */}
              <path
                d="M -18 -14 C -46 -32, -74 -36, -98 -22 C -74 -20, -52 -12, -32 0 Z"
                fill="#FFFFFF"
                stroke="#000000"
                strokeWidth="4"
              />
              <path
                d="M -10 -20 C -34 -48, -56 -64, -82 -60 C -60 -48, -42 -32, -24 -12 Z"
                fill="#FFFFFF"
                stroke="#000000"
                strokeWidth="4"
              />
              {/* Mane Crest Spikes */}
              <path
                d="M -30 4 L -62 12 L -36 22 L -66 36 L -28 36 Z"
                fill="#FFFFFF"
                stroke="#000000"
                strokeWidth="3.6"
              />
              {/* Upper Skull & Snout */}
              <path
                d="M -28 24 C -26 -8, -4 -26, 26 -24 C 48 -22, 70 -10, 88 -4 C 94 -2, 94 8, 84 12 C 66 16, 48 16, 30 14 L 18 22 Z"
                fill="#FFFFFF"
                stroke="#000000"
                strokeWidth="4.6"
              />
              {/* Open Lower Jaw */}
              <path
                d="M -14 26 C 14 26, 44 26, 72 22 C 78 22, 80 30, 72 34 C 48 42, 16 44, -18 36 Z"
                fill="#FFFFFF"
                stroke="#000000"
                strokeWidth="4.4"
              />
              {/* Sharp White Fangs outlined in Black */}
              <path
                d="M 38 14 L 44 24 L 50 14 M 58 13 L 65 23 L 71 12 M 46 26 L 51 18 L 56 25"
                fill="#FFFFFF"
                stroke="#000000"
                strokeWidth="2.8"
              />
              {/* Nostril & Snout Ridge */}
              <path d="M 74 0 C 78 -2, 82 0, 80 4" stroke="#000000" strokeWidth="2.6" fill="none" />
              <path d="M 22 -14 C 42 -12, 60 -6, 74 -2" stroke="#000000" strokeWidth="2.4" fill="none" />
              {/* Fierce Eye */}
              <path
                d="M 8 -6 C 18 -14, 30 -12, 34 -4 C 26 2, 14 2, 8 -6 Z"
                fill="#000000"
                stroke="#000000"
                strokeWidth="2"
              />
              <circle cx="22" cy="-6" r="3" fill="#FFFFFF" />
              {/* Flowing Dragon Whiskers */}
              <path
                d="M 68 8 C 92 22, 114 14, 134 26"
                stroke="#000000"
                strokeWidth="6.5"
                fill="none"
              />
              <path
                d="M 68 8 C 92 22, 114 14, 134 26"
                stroke="#FFFFFF"
                strokeWidth="3"
                fill="none"
              />
              <path
                d="M 62 12 C 82 32, 98 38, 122 44"
                stroke="#000000"
                strokeWidth="5.5"
                fill="none"
              />
              <path
                d="M 62 12 C 82 32, 98 38, 122 44"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                fill="none"
              />
            </g>
          </g>

          {/* Four-pointed neon stars orbiting right next to the dragon & globe */}
          <g filter="url(#neon-white-glow)">
            <path
              d="M 118 148 Q 118 166 136 166 Q 118 166 118 184 Q 118 166 100 166 Q 118 166 118 148 Z"
              fill="#FFFFFF"
            />
            <path
              d="M 684 142 Q 684 162 704 162 Q 684 162 684 182 Q 684 162 664 162 Q 684 162 684 142 Z"
              fill="#FFFFFF"
            />
            <path
              d="M 690 612 Q 690 628 706 628 Q 690 628 690 644 Q 690 628 674 628 Q 690 628 690 612 Z"
              fill="#FFFFFF"
            />
            <path
              d="M 114 606 Q 114 622 130 622 Q 114 622 114 638 Q 114 622 98 622 Q 114 622 114 606 Z"
              fill="#FFFFFF"
            />
          </g>
        </svg>
      </div>

      {/* Surrounding Four-Pointed White Neon Stars Field */}
      {NEON_STARS.map((star) => (
        <svg
          key={star.id}
          viewBox="0 0 64 64"
          className="absolute ww-neon-star"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            opacity: star.opacity,
            animationDelay: star.delay,
            animationDuration: star.duration,
          }}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M32 4 C33.5 22, 42 30.5, 60 32 C42 33.5, 33.5 42, 32 60 C30.5 42, 22 33.5, 4 32 C22 30.5, 30.5 22, 32 4 Z"
            fill="#FFFFFF"
            stroke="#FFFFFF"
            strokeWidth="1.2"
          />
        </svg>
      ))}
    </div>
  );
};
