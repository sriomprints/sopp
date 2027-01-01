import { useState } from 'react';

function buildFlutePath(yCenter: number, amplitude: number, xStart: number, xEnd: number, cycles: number) {
  const steps = cycles * 12;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = xStart + (xEnd - xStart) * t;
    const y = yCenter + Math.sin(t * Math.PI * 2 * cycles) * amplitude;
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

export function CorrugatedFluteVisual() {
  const [ply, setPly] = useState<3 | 5 | 7>(5);

  const layerConfig: Record<3 | 5 | 7, { liners: number[]; flutes: { y: number; amp: number; cycles: number }[]; note: string }> = {
    3: {
      liners: [108, 152],
      flutes: [{ y: 130, amp: 19, cycles: 9 }],
      note: 'Single wall · Light-to-medium transit',
    },
    5: {
      liners: [88, 128, 168],
      flutes: [
        { y: 108, amp: 17, cycles: 9 },
        { y: 148, amp: 17, cycles: 12 },
      ],
      note: 'Double wall · Heavy industrial export',
    },
    7: {
      liners: [68, 104, 140, 176],
      flutes: [
        { y: 86, amp: 15, cycles: 9 },
        { y: 122, amp: 15, cycles: 12 },
        { y: 158, amp: 15, cycles: 15 },
      ],
      note: 'Triple wall · Maximum stacking load',
    },
  };

  const cfg = layerConfig[ply];

  return (
    <div className="flex flex-col justify-between bg-[#101319] p-6 md:p-8 border border-[#F5F3EE]/10">
      <div className="flex items-center justify-between gap-4">
        <span className="font-mono text-[11px] tabular-nums tracking-[0.04em] text-[#9FA8B4]">
          Board cross-section · 180 GSM liner
        </span>
        <div className="flex items-center gap-1 rounded-md bg-[#0A0B0D] p-1 border border-[#F5F3EE]/8" role="tablist" aria-label="Corrugated ply grade">
          {([3, 5, 7] as const).map((grade) => (
            <button
              key={grade}
              type="button"
              role="tab"
              aria-selected={ply === grade}
              onClick={() => setPly(grade)}
              className={`rounded px-2.5 py-1 font-mono text-[11px] tabular-nums whitespace-nowrap shrink-0 transition-colors duration-200 ${
                ply === grade
                  ? 'bg-[#D8A96B] text-[#0A0B0D] font-medium'
                  : 'text-[#9FA8B4] hover:text-[#F5F3EE]'
              }`}
            >
              {grade}-Ply
            </button>
          ))}
        </div>
      </div>

      <div className="relative my-6 aspect-[16/9] w-full overflow-hidden">
        <svg viewBox="0 0 460 220" className="h-full w-full" aria-label={`${ply}-ply corrugated board cross-section diagram`}>
          <defs>
            <linearGradient id="kraftLine" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#9C784C" />
              <stop offset="50%" stopColor="#D8A96B" />
              <stop offset="100%" stopColor="#8F714A" />
            </linearGradient>
            <linearGradient id="slabFade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D8A96B" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#D8A96B" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Subtle background dimension rules */}
          <line x1="36" y1="40" x2="424" y2="40" stroke="rgba(245,243,238,0.06)" strokeDasharray="3 5" />
          <line x1="36" y1="196" x2="424" y2="196" stroke="rgba(245,243,238,0.06)" strokeDasharray="3 5" />

          {/* Depth perspective top face */}
          <polygon
            points={`56,${cfg.liners[0] - 28} 430,${cfg.liners[0] - 28} 404,${cfg.liners[0]} 30,${cfg.liners[0]}`}
            fill="url(#slabFade)"
            stroke="rgba(216,169,107,0.35)"
            strokeWidth="1"
          />

          {/* Side thickness face */}
          <polygon
            points={`404,${cfg.liners[0]} 430,${cfg.liners[0] - 28} 430,${cfg.liners[cfg.liners.length - 1] - 28} 404,${cfg.liners[cfg.liners.length - 1]}`}
            fill="rgba(20, 24, 30, 0.9)"
            stroke="rgba(245,243,238,0.14)"
            strokeWidth="1"
          />

          {/* Front cross-section fill */}
          <rect
            x="30"
            y={cfg.liners[0]}
            width="374"
            height={cfg.liners[cfg.liners.length - 1] - cfg.liners[0]}
            fill="#161412"
          />

          {/* Sinusoidal flute layers */}
          {cfg.flutes.map((flute, idx) => (
            <path
              key={`${ply}-${idx}`}
              d={buildFlutePath(flute.y, flute.amp, 32, 402, flute.cycles)}
              fill="none"
              stroke="url(#kraftLine)"
              strokeWidth="2.1"
              className="transition-all duration-300"
            />
          ))}

          {/* Flat kraft liner boards */}
          {cfg.liners.map((y, idx) => (
            <line
              key={`liner-${ply}-${idx}`}
              x1="30"
              y1={y}
              x2="404"
              y2={y}
              stroke={idx === 0 || idx === cfg.liners.length - 1 ? '#F5F3EE' : '#D8A96B'}
              strokeOpacity={idx === 0 || idx === cfg.liners.length - 1 ? 0.78 : 0.65}
              strokeWidth={idx === 0 || idx === cfg.liners.length - 1 ? 2.4 : 1.7}
            />
          ))}

          {/* Left wall caliper ticks */}
          <line x1="16" y1={cfg.liners[0]} x2="16" y2={cfg.liners[cfg.liners.length - 1]} stroke="#D8A96B" strokeOpacity="0.6" strokeWidth="1" />
          <line x1="11" y1={cfg.liners[0]} x2="21" y2={cfg.liners[0]} stroke="#D8A96B" strokeOpacity="0.6" strokeWidth="1" />
          <line x1="11" y1={cfg.liners[cfg.liners.length - 1]} x2="21" y2={cfg.liners[cfg.liners.length - 1]} stroke="#D8A96B" strokeOpacity="0.6" strokeWidth="1" />
        </svg>
      </div>

      <p className="font-mono text-[12px] text-[#9FA8B4]">{cfg.note}</p>
    </div>
  );
}

export function DuplexBoxVisual() {
  const [finish, setFinish] = useState<'matt' | 'gloss' | 'uv' | 'window'>('uv');

  const descriptions: Record<typeof finish, string> = {
    matt: 'Matt lamination · Low-glare velvety retail surface',
    gloss: 'Gloss lamination · High-vibrancy colour contrast',
    uv: 'Spot-UV coating · Raised specular highlight on key graphics',
    window: 'Window die-cut · Clear product reveal on the shelf',
  };

  return (
    <div className="flex flex-col justify-between bg-[#101319] p-6 md:p-8 border border-[#F5F3EE]/10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-[11px] tabular-nums tracking-[0.04em] text-[#9FA8B4]">
          300 GSM duplex finish
        </span>
        <div className="flex items-center gap-1 rounded-md bg-[#0A0B0D] p-1 border border-[#F5F3EE]/8" role="tablist" aria-label="Duplex box finish">
          {([
            ['matt', 'Matt'],
            ['gloss', 'Gloss'],
            ['uv', 'Spot-UV'],
            ['window', 'Window'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={finish === key}
              onClick={() => setFinish(key)}
              className={`rounded px-2.5 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
                finish === key
                  ? 'bg-[#D8A96B] text-[#0A0B0D]'
                  : 'text-[#9FA8B4] hover:text-[#F5F3EE]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative my-6 aspect-[16/9] w-full overflow-hidden">
        <svg viewBox="0 0 460 220" className="h-full w-full" aria-label={`Duplex box finish preview: ${finish}`}>
          <defs>
            <linearGradient id="glossSweep" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F5F3EE" stopOpacity="0.24" />
              <stop offset="35%" stopColor="#F5F3EE" stopOpacity="0.03" />
              <stop offset="60%" stopColor="#D8A96B" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#0A0B0D" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="boxTop" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={finish === 'gloss' ? '#2A303B' : '#20242C'} />
              <stop offset="100%" stopColor="#14181F" />
            </linearGradient>
          </defs>

          {/* Subtle shadow under box */}
          <polygon points="118,166 230,204 348,164 236,128" fill="rgba(0,0,0,0.45)" />

          {/* Isometric Box Top */}
          <polygon
            points="126,76 232,40 338,76 232,114"
            fill="url(#boxTop)"
            stroke="rgba(216,169,107,0.68)"
            strokeWidth="1.3"
          />

          {/* Isometric Box Left Face */}
          <polygon
            points="126,76 232,114 232,190 126,152"
            fill={finish === 'matt' ? '#17191E' : '#1B1F27'}
            stroke="rgba(245,243,238,0.22)"
            strokeWidth="1.1"
          />

          {/* Isometric Box Right Face */}
          <polygon
            points="232,114 338,76 338,152 232,190"
            fill={finish === 'gloss' ? '#161C25' : '#111419'}
            stroke="rgba(245,243,238,0.16)"
            strokeWidth="1.1"
          />

          {/* Gloss specular diagonal sweep */}
          {finish === 'gloss' && (
            <polygon points="126,76 232,114 232,190 126,152" fill="url(#glossSweep)" />
          )}

          {/* Spot-UV raised emblem highlight */}
          {finish === 'uv' && (
            <g>
              <polygon
                points="178,76 232,57 286,76 232,95"
                fill="rgba(216,169,107,0.24)"
                stroke="#E5BA82"
                strokeWidth="1.2"
              />
              <polygon
                points="154,114 206,132 206,152 154,134"
                fill="rgba(216,169,107,0.18)"
                stroke="#D8A96B"
                strokeWidth="1"
              />
              <line x1="166" y1="126" x2="196" y2="137" stroke="#F5F3EE" strokeOpacity="0.65" strokeWidth="1.4" />
            </g>
          )}

          {/* Die-cut window reveal */}
          {finish === 'window' && (
            <g>
              <polygon
                points="148,100 210,122 210,162 148,140"
                fill="#0A0B0D"
                stroke="#D8A96B"
                strokeWidth="1.5"
              />
              <polygon
                points="156,109 198,124 198,150 156,135"
                fill="rgba(142,162,184,0.18)"
                stroke="rgba(245,243,238,0.35)"
                strokeWidth="0.9"
              />
              <line x1="154" y1="138" x2="188" y2="112" stroke="#F5F3EE" strokeOpacity="0.22" strokeWidth="1.2" />
            </g>
          )}

          {/* Structural tuck-flap crease guide */}
          <line x1="126" y1="76" x2="338" y2="76" stroke="rgba(245,243,238,0.08)" strokeDasharray="3 4" />
          <line x1="232" y1="114" x2="232" y2="190" stroke="rgba(216,169,107,0.4)" strokeWidth="1" />
          <circle cx="232" cy="114" r="2.2" fill="#D8A96B" />

          {/* Crisp dimension callouts */}
          <line x1="354" y1="76" x2="354" y2="152" stroke="rgba(245,243,238,0.28)" strokeWidth="0.9" />
          <line x1="349" y1="76" x2="359" y2="76" stroke="rgba(245,243,238,0.28)" strokeWidth="0.9" />
          <line x1="349" y1="152" x2="359" y2="152" stroke="rgba(245,243,238,0.28)" strokeWidth="0.9" />
          <text x="366" y="118" fill="#9FA8B4" fontFamily="IBM Plex Mono, monospace" fontSize="10">H</text>
        </svg>
      </div>

      <p className="font-mono text-[12px] text-[#9FA8B4]">{descriptions[finish]}</p>
    </div>
  );
}

export function StickerLabelVisual() {
  const [format, setFormat] = useState<'roll' | 'sheet'>('roll');

  return (
    <div className="flex flex-col justify-between bg-[#101319] p-6 md:p-8 border border-[#F5F3EE]/10">
      <div className="flex items-center justify-between gap-4">
        <span className="font-mono text-[11px] tabular-nums tracking-[0.04em] text-[#9FA8B4]">
          Paper &amp; PP stock · Die-cut
        </span>
        <div className="flex items-center gap-1 rounded-md bg-[#0A0B0D] p-1 border border-[#F5F3EE]/8" role="tablist" aria-label="Sticker label supply format">
          <button
            type="button"
            role="tab"
            aria-selected={format === 'roll'}
            onClick={() => setFormat('roll')}
            className={`rounded px-2.5 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
              format === 'roll'
                ? 'bg-[#D8A96B] text-[#0A0B0D]'
                : 'text-[#9FA8B4] hover:text-[#F5F3EE]'
            }`}
          >
            Roll supply
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={format === 'sheet'}
            onClick={() => setFormat('sheet')}
            className={`rounded px-2.5 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
              format === 'sheet'
                ? 'bg-[#D8A96B] text-[#0A0B0D]'
                : 'text-[#9FA8B4] hover:text-[#F5F3EE]'
            }`}
          >
            Sheet supply
          </button>
        </div>
      </div>

      <div className="relative my-6 aspect-[16/9] w-full overflow-hidden">
        {format === 'roll' ? (
          <svg viewBox="0 0 460 220" className="h-full w-full" aria-label="Roll-fed die-cut sticker label diagram">
            {/* Release liner web unwinding */}
            <path d="M 122 152 L 420 152 L 420 74 L 122 74" fill="#171B22" stroke="rgba(245,243,238,0.16)" strokeWidth="1" />

            {/* Roll outer drum */}
            <circle cx="116" cy="112" r="56" fill="#14181F" stroke="rgba(216,169,107,0.72)" strokeWidth="1.4" />
            <circle cx="116" cy="112" r="44" fill="none" stroke="rgba(245,243,238,0.12)" strokeWidth="1" />
            <circle cx="116" cy="112" r="32" fill="none" stroke="rgba(245,243,238,0.10)" strokeWidth="1" />
            {/* Inner cardboard core */}
            <circle cx="116" cy="112" r="20" fill="#0A0B0D" stroke="rgba(216,169,107,0.6)" strokeWidth="1.6" />

            {/* Die-cut labels riding along the web */}
            {[190, 266, 342].map((x, i) => (
              <g key={x}>
                <rect
                  x={x}
                  y={85}
                  width="62"
                  height="56"
                  rx="8"
                  fill={i === 1 ? 'rgba(216,169,107,0.18)' : '#0F1217'}
                  stroke={i === 1 ? '#E5BA82' : 'rgba(216,169,107,0.48)'}
                  strokeWidth="1.2"
                />
                <line x1={x + 12} y1={103} x2={x + 48} y2={103} stroke="rgba(245,243,238,0.55)" strokeWidth="1.4" />
                <line x1={x + 12} y1={115} x2={x + 36} y2={115} stroke="rgba(245,243,238,0.24)" strokeWidth="1.1" />
                <line x1={x + 12} y1={126} x2={x + 28} y2={126} stroke="rgba(216,169,107,0.72)" strokeWidth="1.1" />
              </g>
            ))}

            {/* Colour registration mark */}
            <g transform="translate(408 60)">
              <circle cx="0" cy="0" r="6" fill="none" stroke="#D8A96B" strokeWidth="1" />
              <line x1="-10" y1="0" x2="10" y2="0" stroke="#D8A96B" strokeWidth="0.9" />
              <line x1="0" y1="-10" x2="0" y2="10" stroke="#D8A96B" strokeWidth="0.9" />
            </g>
          </svg>
        ) : (
          <svg viewBox="0 0 460 220" className="h-full w-full" aria-label="Sheet-fed die-cut sticker label diagram">
            {/* Master sheet outline */}
            <rect x="64" y="28" width="332" height="164" rx="3" fill="#171B22" stroke="rgba(245,243,238,0.2)" strokeWidth="1.1" />

            {/* 4x2 grid of die-cut labels */}
            {[0, 1].map((row) =>
              [0, 1, 2, 3].map((col) => {
                const x = 86 + col * 74;
                const y = 46 + row * 68;
                const highlight = row === 0 && col === 2;
                return (
                  <g key={`${row}-${col}`}>
                    <rect
                      x={x}
                      y={y}
                      width="62"
                      height="56"
                      rx="8"
                      fill={highlight ? 'rgba(216,169,107,0.18)' : '#0F1217'}
                      stroke={highlight ? '#E5BA82' : 'rgba(216,169,107,0.42)'}
                      strokeWidth="1.15"
                    />
                    <line x1={x + 12} y1={y + 20} x2={x + 48} y2={y + 20} stroke="rgba(245,243,238,0.5)" strokeWidth="1.3" />
                    <line x1={x + 12} y1={y + 32} x2={x + 34} y2={y + 32} stroke="rgba(245,243,238,0.24)" strokeWidth="1.1" />
                  </g>
                );
              }),
            )}

            {/* Corner crop marks */}
            <path d="M 52 28 L 58 28 M 64 16 L 64 22" stroke="#D8A96B" strokeWidth="1" />
            <path d="M 402 28 L 408 28 M 396 16 L 396 22" stroke="#D8A96B" strokeWidth="1" />
            <path d="M 52 192 L 58 192 M 64 198 L 64 204" stroke="#D8A96B" strokeWidth="1" />
            <path d="M 402 192 L 408 192 M 396 198 L 396 204" stroke="#D8A96B" strokeWidth="1" />
          </svg>
        )}
      </div>

      <p className="font-mono text-[12px] text-[#9FA8B4]">
        {format === 'roll'
          ? 'Wound on core ready for automated labelling lines'
          : 'Kiss-cut sheets for manual packing & batch distribution'}
      </p>
    </div>
  );
}
