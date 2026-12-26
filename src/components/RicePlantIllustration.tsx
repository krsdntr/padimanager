import React from 'react';

interface Props {
  progress: number; // 0-100
  isUpcoming?: boolean;
}

// Reusable paddy water + soil mound base with unique gradient IDs per stage
function FieldBase({ prefix }: { prefix: string }) {
  return (
    <g>
      <ellipse cx="70" cy="176" rx="54" ry="11" fill={`url(#${prefix}-water)`} opacity="0.55" />
      <path
        d="M32 175 Q52 171 70 175 T108 175"
        stroke="#a7f3d0"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.45"
        fill="none"
      />
      <path
        d="M28 172 Q70 160 112 172 Q120 176 110 181 Q70 190 30 181 Q20 176 28 172 Z"
        fill={`url(#${prefix}-soil)`}
      />
      <ellipse cx="70" cy="170" rx="28" ry="4.5" fill="#451a03" opacity="0.35" />
    </g>
  );
}

// Stage 0: Persiapan / Semai (upcoming cycle before HST 0)
function PreparationStage() {
  return (
    <svg viewBox="0 0 140 196" fill="none" xmlns="http://www.w3.org/2000/svg" className="rice-plant">
      <defs>
        <linearGradient id="prep-water" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#34d399" stopOpacity="0.2" />
          <stop offset="50%" stopColor="#a7f3d0" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#34d399" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id="prep-soil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>
        <linearGradient id="prep-seed" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id="prep-sprout" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="100%" stopColor="#dcfce7" />
        </linearGradient>
      </defs>
      <circle cx="70" cy="128" r="38" fill="#a7f3d0" opacity="0.1" />
      <FieldBase prefix="prep" />
      {/* Sprouting rice grains */}
      <g className="leaf-sway" style={{ transformOrigin: '58px 166px' }}>
        <path d="M58 166 C56 154 53 144 48 134 C54 140 58 150 61 164 Z" fill="url(#prep-sprout)" />
        <ellipse cx="58" cy="166" rx="5.5" ry="3.2" fill="url(#prep-seed)" transform="rotate(-18 58 166)" />
      </g>
      <g className="leaf-sway-alt" style={{ transformOrigin: '72px 166px' }}>
        <path d="M71 165 C70 148 73 134 79 122 C77 136 75 150 74 165 Z" fill="url(#prep-sprout)" />
        <path d="M71 154 C64 146 60 138 58 128 C64 136 68 144 72 150 Z" fill="#86efac" />
        <ellipse cx="72" cy="166" rx="6" ry="3.5" fill="url(#prep-seed)" transform="rotate(14 72 166)" />
      </g>
      <g className="leaf-sway" style={{ transformOrigin: '86px 167px' }}>
        <path d="M85 167 C88 156 93 148 99 140 C93 149 89 158 87 167 Z" fill="url(#prep-sprout)" />
        <ellipse cx="86" cy="167" rx="5" ry="3" fill="url(#prep-seed)" transform="rotate(24 86 167)" />
      </g>
    </svg>
  );
}

// Stage 1: Bibit (0-19%)
function SeedlingStage() {
  return (
    <svg viewBox="0 0 140 196" fill="none" xmlns="http://www.w3.org/2000/svg" className="rice-plant">
      <defs>
        <linearGradient id="s1-water" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#34d399" stopOpacity="0.15" />
          <stop offset="50%" stopColor="#a7f3d0" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#34d399" stopOpacity="0.15" />
        </linearGradient>
        <linearGradient id="s1-soil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>
        <linearGradient id="s1-stem" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#16a34a" />
          <stop offset="100%" stopColor="#86efac" />
        </linearGradient>
        <linearGradient id="s1-leaf" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#22c55e" />
          <stop offset="65%" stopColor="#86efac" />
          <stop offset="100%" stopColor="#dcfce7" />
        </linearGradient>
      </defs>
      <circle cx="70" cy="122" r="44" fill="#bbf7d0" opacity="0.1" />
      <FieldBase prefix="s1" />
      {/* 3 young stems */}
      <g className="leaf-sway" style={{ transformOrigin: '62px 170px' }}>
        <path d="M62 170 C59 152 57 132 54 114 C59 130 62 148 65 170 Z" fill="url(#s1-stem)" />
        <path d="M59 144 C46 135 36 122 28 104 C39 116 49 127 61 137 Z" fill="url(#s1-leaf)" />
        <path d="M59 140 C48 131 39 120 31 108" stroke="#dcfce7" strokeWidth="0.9" opacity="0.65" />
      </g>
      <g className="leaf-sway-alt" style={{ transformOrigin: '70px 170px' }}>
        <path d="M68 170 C69 144 68 118 70 86 C73 116 74 144 73 170 Z" fill="url(#s1-stem)" />
        <path d="M70 118 C64 100 62 84 64 68 C67 84 70 98 72 114 Z" fill="url(#s1-leaf)" />
        <path d="M72 132 C84 120 96 104 104 84 C93 98 83 112 71 124 Z" fill="url(#s1-leaf)" />
        <path d="M72 128 C83 117 93 103 101 88" stroke="#dcfce7" strokeWidth="0.9" opacity="0.65" />
      </g>
      <g className="leaf-sway" style={{ transformOrigin: '78px 170px' }}>
        <path d="M76 170 C79 154 82 136 86 118 C82 138 80 154 79 170 Z" fill="url(#s1-stem)" />
        <path d="M80 148 C94 138 106 126 114 110 C103 122 92 133 79 142 Z" fill="url(#s1-leaf)" />
      </g>
      {/* Dewdrop highlights */}
      <circle cx="96" cy="128" r="1.8" fill="#ecfdf5" opacity="0.9" />
      <circle cx="42" cy="124" r="1.5" fill="#ecfdf5" opacity="0.85" />
    </svg>
  );
}

// Stage 2: Vegetatif (20-39%)
function VegetativeStage() {
  return (
    <svg viewBox="0 0 140 196" fill="none" xmlns="http://www.w3.org/2000/svg" className="rice-plant">
      <defs>
        <linearGradient id="s2-water" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#34d399" stopOpacity="0.15" />
          <stop offset="50%" stopColor="#a7f3d0" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#34d399" stopOpacity="0.15" />
        </linearGradient>
        <linearGradient id="s2-soil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>
        <linearGradient id="s2-dark" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#14532d" />
          <stop offset="55%" stopColor="#16a34a" />
          <stop offset="100%" stopColor="#86efac" />
        </linearGradient>
        <linearGradient id="s2-bright" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#15803d" />
          <stop offset="60%" stopColor="#4ade80" />
          <stop offset="100%" stopColor="#dcfce7" />
        </linearGradient>
      </defs>
      <circle cx="70" cy="112" r="50" fill="#86efac" opacity="0.1" />
      <FieldBase prefix="s2" />
      {/* Base sheath cluster */}
      <path d="M58 171 C54 146 53 120 56 96 C59 118 61 144 63 171 Z" fill="url(#s2-dark)" />
      <path d="M67 171 C67 138 66 106 70 74 C73 106 74 138 73 171 Z" fill="url(#s2-dark)" />
      <path d="M77 171 C80 144 82 118 81 94 C78 118 76 144 74 171 Z" fill="url(#s2-dark)" />

      {/* Left graceful arching blades */}
      <g className="leaf-sway" style={{ transformOrigin: '60px 158px' }}>
        <path d="M60 150 C40 138 22 118 10 92 C26 110 43 126 62 140 Z" fill="url(#s2-bright)" />
        <path d="M58 128 C38 112 24 88 18 58 C30 82 44 104 60 118 Z" fill="url(#s2-bright)" />
        <path d="M62 108 C50 86 44 62 42 36 C49 58 55 82 65 102 Z" fill="url(#s2-dark)" />
        <path d="M57 125 C40 110 28 89 21 63" stroke="#dcfce7" strokeWidth="0.9" opacity="0.55" />
      </g>

      {/* Right graceful arching blades */}
      <g className="leaf-sway-alt" style={{ transformOrigin: '80px 158px' }}>
        <path d="M79 148 C100 134 118 114 130 88 C114 106 96 124 77 138 Z" fill="url(#s2-bright)" />
        <path d="M80 124 C100 108 114 84 122 54 C110 78 96 100 78 114 Z" fill="url(#s2-bright)" />
        <path d="M75 102 C86 80 92 56 95 30 C88 54 82 78 72 96 Z" fill="url(#s2-dark)" />
        <path d="M81 121 C98 106 110 85 119 59" stroke="#dcfce7" strokeWidth="0.9" opacity="0.55" />
      </g>

      {/* Center spear blade */}
      <g className="leaf-sway" style={{ transformOrigin: '70px 140px' }}>
        <path d="M70 108 C67 80 68 52 72 22 C74 52 74 80 72 108 Z" fill="url(#s2-bright)" />
      </g>
    </svg>
  );
}

// Stage 3: Anakan / Tillering (40-59%)
function TilleringStage() {
  return (
    <svg viewBox="0 0 140 196" fill="none" xmlns="http://www.w3.org/2000/svg" className="rice-plant">
      <defs>
        <linearGradient id="s3-water" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#34d399" stopOpacity="0.15" />
          <stop offset="50%" stopColor="#a7f3d0" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#34d399" stopOpacity="0.15" />
        </linearGradient>
        <linearGradient id="s3-soil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>
        <linearGradient id="s3-deep" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#052e16" />
          <stop offset="50%" stopColor="#15803d" />
          <stop offset="100%" stopColor="#4ade80" />
        </linearGradient>
        <linearGradient id="s3-lime" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#166534" />
          <stop offset="55%" stopColor="#4ade80" />
          <stop offset="100%" stopColor="#bef264" />
        </linearGradient>
      </defs>
      <circle cx="70" cy="108" r="54" fill="#bef264" opacity="0.1" />
      <FieldBase prefix="s3" />

      {/* Back dense tillers */}
      <g opacity="0.9">
        <path d="M52 171 C40 142 36 106 38 66 C44 102 48 138 56 171 Z" fill="url(#s3-deep)" />
        <path d="M88 171 C100 142 104 106 102 66 C96 102 92 138 84 171 Z" fill="url(#s3-deep)" />
        <path d="M64 171 C60 130 58 84 62 32 C66 80 68 128 68 171 Z" fill="url(#s3-deep)" />
        <path d="M76 171 C80 130 82 84 78 30 C74 80 72 128 72 171 Z" fill="url(#s3-deep)" />
      </g>

      {/* Outer left canopy */}
      <g className="leaf-sway" style={{ transformOrigin: '52px 152px' }}>
        <path d="M52 156 C28 144 10 120 4 86 C18 110 34 130 55 144 Z" fill="url(#s3-lime)" />
        <path d="M50 130 C26 112 14 82 10 48 C22 76 36 100 54 118 Z" fill="url(#s3-lime)" />
        <path d="M58 106 C42 78 34 50 32 22 C41 48 49 74 61 96 Z" fill="url(#s3-lime)" />
      </g>

      {/* Outer right canopy */}
      <g className="leaf-sway-alt" style={{ transformOrigin: '88px 152px' }}>
        <path d="M88 156 C112 144 130 120 136 86 C122 110 106 130 85 144 Z" fill="url(#s3-lime)" />
        <path d="M90 130 C114 112 126 82 130 48 C118 76 104 100 86 118 Z" fill="url(#s3-lime)" />
        <path d="M82 106 C98 78 106 50 108 22 C99 48 91 74 79 96 Z" fill="url(#s3-lime)" />
      </g>

      {/* Central erect leaves */}
      <g className="leaf-sway" style={{ transformOrigin: '70px 142px' }}>
        <path d="M68 171 C69 124 68 72 70 16 C73 72 74 124 72 171 Z" fill="url(#s3-lime)" />
        <path d="M67 116 C56 88 50 60 50 28 C57 56 62 84 69 108 Z" fill="#86efac" opacity="0.85" />
        <path d="M73 116 C84 88 90 60 90 28 C83 56 78 84 71 108 Z" fill="#86efac" opacity="0.85" />
      </g>
    </svg>
  );
}

// Stage 4: Bunting / Heading (60-79%)
function HeadingStage() {
  const renderGreenPanicle = (
    keyPrefix: string,
    x0: number,
    y0: number,
    cx: number,
    cy: number,
    x1: number,
    y1: number,
    count: number
  ) => {
    const grains = [];
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const gx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
      const gy = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;
      const side = i % 2 === 0 ? -3.4 : 3.4;
      grains.push(
        <g key={`${keyPrefix}-${i}`}>
          <ellipse
            cx={gx + side}
            cy={gy}
            rx="2.3"
            ry="4.2"
            fill="url(#s4-grain)"
            transform={`rotate(${side < 0 ? -24 : 24} ${gx + side} ${gy})`}
          />
          {i % 3 === 1 && (
            <circle cx={gx - side * 1.1} cy={gy + 1} r="1.1" fill="#fefce8" opacity="0.95" />
          )}
        </g>
      );
    }
    return (
      <g>
        <path d={`M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}`} stroke="#a3e635" strokeWidth="1.8" strokeLinecap="round" />
        {grains}
      </g>
    );
  };

  return (
    <svg viewBox="0 0 140 196" fill="none" xmlns="http://www.w3.org/2000/svg" className="rice-plant">
      <defs>
        <linearGradient id="s4-water" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#34d399" stopOpacity="0.15" />
          <stop offset="50%" stopColor="#a7f3d0" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#34d399" stopOpacity="0.15" />
        </linearGradient>
        <linearGradient id="s4-soil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>
        <linearGradient id="s4-stem" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#14532d" />
          <stop offset="65%" stopColor="#16a34a" />
          <stop offset="100%" stopColor="#a3e635" />
        </linearGradient>
        <linearGradient id="s4-leaf" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#166534" />
          <stop offset="65%" stopColor="#65a30d" />
          <stop offset="100%" stopColor="#bef264" />
        </linearGradient>
        <radialGradient id="s4-grain" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ecfccb" />
          <stop offset="55%" stopColor="#a3e635" />
          <stop offset="100%" stopColor="#4d7c0f" />
        </radialGradient>
      </defs>
      <circle cx="70" cy="84" r="52" fill="#d9f99d" opacity="0.14" />
      <FieldBase prefix="s4" />

      {/* Main culms */}
      <path d="M56 171 C50 132 48 92 48 56 C52 92 54 132 60 171 Z" fill="url(#s4-stem)" />
      <path d="M68 171 C69 124 68 78 70 36 C73 78 74 124 72 171 Z" fill="url(#s4-stem)" />
      <path d="M84 171 C90 132 92 92 92 56 C88 92 86 132 80 171 Z" fill="url(#s4-stem)" />

      {/* Emerging panicles with tiny white flowers */}
      <g className="leaf-sway-alt" style={{ transformOrigin: '48px 72px' }}>
        {renderGreenPanicle('l', 48, 62, 34, 34, 24, 52, 6)}
      </g>
      <g className="leaf-sway" style={{ transformOrigin: '70px 60px' }}>
        {renderGreenPanicle('c', 70, 48, 68, 18, 56, 22, 8)}
      </g>
      <g className="leaf-sway-alt" style={{ transformOrigin: '92px 72px' }}>
        {renderGreenPanicle('r', 92, 62, 108, 34, 118, 52, 6)}
      </g>

      {/* Lush flag leaves wrapping base */}
      <g className="leaf-sway" style={{ transformOrigin: '54px 148px' }}>
        <path d="M54 152 C28 136 10 104 6 66 C20 96 36 124 58 142 Z" fill="url(#s4-leaf)" />
        <path d="M56 122 C36 96 28 66 28 36 C36 62 46 88 60 112 Z" fill="#84cc16" opacity="0.9" />
      </g>
      <g className="leaf-sway-alt" style={{ transformOrigin: '86px 148px' }}>
        <path d="M86 152 C112 136 130 104 134 66 C120 96 104 124 82 142 Z" fill="url(#s4-leaf)" />
        <path d="M84 122 C104 96 112 66 112 36 C104 62 94 88 80 112 Z" fill="#84cc16" opacity="0.9" />
      </g>
    </svg>
  );
}

// Stage 5: Siap Panen / Ripening (80-100%)
function RipeningStage() {
  const renderGoldPanicle = (
    keyPrefix: string,
    x0: number,
    y0: number,
    cx: number,
    cy: number,
    x1: number,
    y1: number,
    count: number,
    scale = 1
  ) => {
    const grains = [];
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const gx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
      const gy = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;
      const dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx);
      const dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy);
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      const nx = -Math.sin((angle * Math.PI) / 180);
      const ny = Math.cos((angle * Math.PI) / 180);
      const spread = (i === 0 ? 1.5 : 4.2) * scale;
      grains.push(
        <g key={`${keyPrefix}-${i}`}>
          <ellipse
            cx={gx + nx * spread}
            cy={gy + ny * spread}
            rx={3.2 * scale}
            ry={5.6 * scale}
            fill="url(#s5-grain)"
            transform={`rotate(${angle + 58} ${gx + nx * spread} ${gy + ny * spread})`}
          />
          <ellipse
            cx={gx - nx * spread * 0.85}
            cy={gy - ny * spread * 0.85}
            rx={3.0 * scale}
            ry={5.3 * scale}
            fill="url(#s5-grain-dark)"
            transform={`rotate(${angle + 122} ${gx - nx * spread * 0.85} ${gy - ny * spread * 0.85})`}
          />
        </g>
      );
    }
    return (
      <g>
        <path
          d={`M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}`}
          stroke="#d97706"
          strokeWidth={2.4 * scale}
          strokeLinecap="round"
          fill="none"
        />
        {grains}
      </g>
    );
  };

  return (
    <svg viewBox="0 0 140 196" fill="none" xmlns="http://www.w3.org/2000/svg" className="rice-plant">
      <defs>
        <linearGradient id="s5-water" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.12" />
          <stop offset="50%" stopColor="#fef08a" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id="s5-soil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>
        <linearGradient id="s5-stem" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#365314" />
          <stop offset="55%" stopColor="#84cc16" />
          <stop offset="100%" stopColor="#eab308" />
        </linearGradient>
        <linearGradient id="s5-leaf" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#4d7c0f" />
          <stop offset="55%" stopColor="#a3e635" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>
        <radialGradient id="s5-grain" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="48%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#b45309" />
        </radialGradient>
        <radialGradient id="s5-grain-dark" cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="55%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#92400e" />
        </radialGradient>
      </defs>
      {/* Soft warm harvest glow */}
      <circle cx="70" cy="78" r="56" fill="#fef08a" opacity="0.18" />
      <FieldBase prefix="s5" />

      {/* Sturdy golden-green culms */}
      <path d="M56 171 C50 132 48 92 48 64 C52 92 54 132 60 171 Z" fill="url(#s5-stem)" />
      <path d="M68 171 C69 124 68 82 70 40 C73 82 74 124 72 171 Z" fill="url(#s5-stem)" />
      <path d="M84 171 C90 132 92 92 92 64 C88 92 86 132 80 171 Z" fill="url(#s5-stem)" />

      {/* 4 heavy drooping golden panicles */}
      <g className="leaf-sway" style={{ transformOrigin: '70px 54px' }}>
        {renderGoldPanicle('c1', 70, 46, 52, 8, 22, 56, 8, 1.0)}
        {renderGoldPanicle('c2', 70, 52, 96, 16, 118, 66, 7, 0.92)}
      </g>
      <g className="leaf-sway-alt" style={{ transformOrigin: '48px 72px' }}>
        {renderGoldPanicle('l1', 49, 68, 20, 46, 12, 102, 7, 0.88)}
      </g>
      <g className="leaf-sway-alt" style={{ transformOrigin: '92px 72px' }}>
        {renderGoldPanicle('r1', 91, 68, 120, 46, 128, 102, 7, 0.88)}
      </g>

      {/* Maturing leaves */}
      <g className="leaf-sway" style={{ transformOrigin: '56px 150px' }}>
        <path d="M55 156 C30 144 10 120 6 88 C20 112 36 132 58 146 Z" fill="url(#s5-leaf)" />
      </g>
      <g className="leaf-sway-alt" style={{ transformOrigin: '84px 150px' }}>
        <path d="M85 156 C110 144 130 120 134 88 C120 112 104 132 82 146 Z" fill="url(#s5-leaf)" />
      </g>
    </svg>
  );
}

export default function RicePlantIllustration({ progress, isUpcoming = false }: Props) {
  const getStage = () => {
    if (isUpcoming) {
      return {
        component: <PreparationStage />,
        label: 'Persiapan',
        pillClass: 'bg-white/15 border-white/30 text-white',
      };
    }
    if (progress < 20) {
      return {
        component: <SeedlingStage />,
        label: 'Bibit',
        pillClass: 'bg-white/15 border-white/30 text-white',
      };
    }
    if (progress < 40) {
      return {
        component: <VegetativeStage />,
        label: 'Vegetatif',
        pillClass: 'bg-white/15 border-white/30 text-white',
      };
    }
    if (progress < 60) {
      return {
        component: <TilleringStage />,
        label: 'Anakan',
        pillClass: 'bg-white/15 border-white/30 text-white',
      };
    }
    if (progress < 80) {
      return {
        component: <HeadingStage />,
        label: 'Bunting',
        pillClass: 'bg-lime-300/25 border-lime-200/45 text-lime-50',
      };
    }
    return {
      component: <RipeningStage />,
      label: 'Siap Panen',
      pillClass: 'bg-amber-300/30 border-amber-200/55 text-amber-50',
    };
  };

  const { component, label, pillClass } = getStage();

  return (
    <div className="flex flex-col items-center">
      <div className="w-28 h-36 sm:w-32 sm:h-40 flex items-end justify-center drop-shadow-xl">
        {component}
      </div>
      <span
        className={`mt-1 inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-black uppercase tracking-[0.16em] backdrop-blur-sm ${pillClass}`}
      >
        {label}
      </span>
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .rice-plant { overflow: visible; width: 100%; height: 100%; }
        .leaf-sway { animation: rice-sway 4.4s ease-in-out infinite; }
        .leaf-sway-alt { animation: rice-sway-alt 3.8s ease-in-out infinite; }
        @keyframes rice-sway {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(-2.2deg); }
        }
        @keyframes rice-sway-alt {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(2.2deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .leaf-sway, .leaf-sway-alt { animation: none; }
        }
      `,
        }}
      />
    </div>
  );
}
