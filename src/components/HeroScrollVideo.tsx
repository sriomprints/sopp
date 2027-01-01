import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Pause, Play } from 'lucide-react';
import { HERO_BEATS } from '../data/content';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Vec2 {
  x: number;
  y: number;
  scale: number;
  z: number;
}

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function rotX(v: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: v.x, y: v.y * c - v.z * s, z: v.y * s + v.z * c };
}

function rotY(v: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: v.x * c + v.z * s, y: v.y, z: -v.x * s + v.z * c };
}

function rotZ(v: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: v.x * c - v.y * s, y: v.x * s + v.y * c, z: v.z };
}

function project(v: Vec3, cx: number, cy: number, fov = 920): Vec2 {
  const dist = fov / (fov + v.z + 420);
  return {
    x: cx + v.x * dist,
    y: cy + v.y * dist,
    scale: dist,
    z: v.z,
  };
}

function drawPoly(
  ctx: CanvasRenderingContext2D,
  pts: Vec2[],
  fill: string | CanvasGradient,
  stroke?: string,
  lineWidth = 1,
) {
  if (pts.length < 3) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

export function HeroScrollVideo() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetPRef = useRef(0);
  const currentPRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const autoPlayRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const lastFrameTimeRef = useRef(0);

  const [activeBeat, setActiveBeat] = useState(0);
  const [scrollP, setScrollP] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Sync ref with state
  useEffect(() => {
    autoPlayRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;

    let width = 0;
    let height = 0;
    let dpr = 1;

    const dust = Array.from({ length: 56 }, (_, i) => ({
      x: ((i * 73.13) % 100) / 100,
      y: ((i * 41.77) % 100) / 100,
      r: 0.7 + (i % 4) * 0.45,
      speed: 0.15 + (i % 5) * 0.08,
      depth: 0.35 + (i % 7) * 0.11,
      warm: i % 3 === 0,
    }));

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawStageBackground = (p: number, mx: number, my: number, t: number) => {
      // Base obsidian canvas
      ctx.fillStyle = '#0A0B0D';
      ctx.fillRect(0, 0, width, height);

      // Sweeping warm brass key light
      const keyX = lerp(width * 0.78, width * 0.56, Math.sin(p * Math.PI)) + mx * 45;
      const keyY = lerp(height * 0.24, height * 0.42, p) + my * 35;
      const keyRadius = Math.max(width, height) * 0.68;
      const keyGrad = ctx.createRadialGradient(keyX, keyY, 10, keyX, keyY, keyRadius);
      keyGrad.addColorStop(0, 'rgba(216, 169, 107, 0.20)');
      keyGrad.addColorStop(0.32, 'rgba(182, 134, 76, 0.08)');
      keyGrad.addColorStop(0.68, 'rgba(20, 26, 36, 0.03)');
      keyGrad.addColorStop(1, 'rgba(10, 11, 13, 0)');
      ctx.fillStyle = keyGrad;
      ctx.fillRect(0, 0, width, height);

      // Cool slate architectural rim light
      const rimX = lerp(width * 0.36, width * 0.88, p) - mx * 30;
      const rimY = lerp(height * 0.76, height * 0.22, p) - my * 24;
      const rimRadius = Math.max(width, height) * 0.55;
      const rimGrad = ctx.createRadialGradient(rimX, rimY, 0, rimX, rimY, rimRadius);
      rimGrad.addColorStop(0, 'rgba(122, 146, 174, 0.14)');
      rimGrad.addColorStop(0.45, 'rgba(54, 68, 86, 0.05)');
      rimGrad.addColorStop(1, 'rgba(10, 11, 13, 0)');
      ctx.fillStyle = rimGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle architectural perspective grid on the studio floor
      ctx.save();
      ctx.strokeStyle = 'rgba(245, 243, 238, 0.04)';
      ctx.lineWidth = 1;
      const horizonY = height * 0.54 + my * 12;
      const vanishX = width * 0.65 + mx * 18;
      const lines = 12;
      for (let i = -lines; i <= lines; i++) {
        ctx.beginPath();
        ctx.moveTo(vanishX + i * 28, horizonY);
        ctx.lineTo(vanishX + i * 195, height + 80);
        ctx.stroke();
      }
      for (let j = 1; j <= 8; j++) {
        const yNorm = Math.pow(j / 8, 1.85);
        const yPos = horizonY + yNorm * (height - horizonY + 30);
        const alpha = (0.015 + yNorm * 0.045) * (1 - smoothstep(0.75, 1, p) * 0.45);
        ctx.strokeStyle = `rgba(245, 243, 238, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, yPos);
        ctx.lineTo(width, yPos);
        ctx.stroke();
      }
      ctx.restore();

      // Atmospheric subtle floating dust lit by studio key
      for (const d of dust) {
        const px = ((d.x + Math.sin(t * 0.18 + d.y * 8) * 0.012 + mx * 0.025 * d.depth + 1) % 1) * width;
        const py = ((d.y - p * 0.18 * d.depth - t * 0.008 * d.speed + my * 0.02 * d.depth + 2) % 1) * height;
        const alpha = (0.14 + 0.16 * Math.sin(t * 1.1 + d.x * 16)) * (0.45 + 0.55 * smoothstep(0.15, 0.85, px / width));
        ctx.beginPath();
        ctx.arc(px, py, d.r, 0, Math.PI * 2);
        ctx.fillStyle = d.warm
          ? `rgba(216, 169, 107, ${alpha.toFixed(3)})`
          : `rgba(245, 243, 238, ${(alpha * 0.65).toFixed(3)})`;
        ctx.fill();
      }
    };

    // ACT 01: Layered Corrugated Board Stack & Sinusoidal Flutes
    const drawActBoard = (alpha: number, localP: number, cx: number, cy: number, unit: number, mx: number, my: number, t: number) => {
      if (alpha <= 0.005) return;
      ctx.save();
      ctx.globalAlpha = alpha;

      const sheetCount = 6;
      const yaw = -0.58 + localP * 0.42 + mx * 0.16;
      const pitch = 0.56 - localP * 0.14 + my * 0.1;
      const sheetW = unit * 1.55;
      const sheetD = unit * 1.1;
      const slabH = unit * 0.075;

      const transform = (v: Vec3) => {
        const r = rotX(rotY(v, yaw), pitch);
        return project(r, cx, cy);
      };

      for (let i = sheetCount - 1; i >= 0; i--) {
        const idx = i - (sheetCount - 1) * 0.5;
        const spread = lerp(unit * 0.24, unit * 0.46, smoothstep(0, 0.85, localP));
        const wave = Math.sin(t * 0.65 + i * 0.55) * 4;
        const yOff = idx * spread + wave;
        const xShift = idx * unit * 0.06 * (1 - localP * 0.3);
        const zShift = idx * unit * 0.04;

        const hw = sheetW * 0.5;
        const hd = sheetD * 0.5;
        const topY = yOff - slabH * 0.5;
        const botY = yOff + slabH * 0.5;

        const t0 = transform({ x: -hw + xShift, y: topY, z: -hd + zShift });
        const t1 = transform({ x: hw + xShift, y: topY, z: -hd + zShift });
        const t2 = transform({ x: hw + xShift, y: topY, z: hd + zShift });
        const t3 = transform({ x: -hw + xShift, y: topY, z: hd + zShift });

        const b2 = transform({ x: hw + xShift, y: botY, z: hd + zShift });
        const b3 = transform({ x: -hw + xShift, y: botY, z: hd + zShift });
        const b1 = transform({ x: hw + xShift, y: botY, z: -hd + zShift });

        // Top surface with subtle tonal gradient
        const topGrad = ctx.createLinearGradient(t0.x, t0.y, t2.x, t2.y);
        if (i === 0) {
          topGrad.addColorStop(0, '#23201B');
          topGrad.addColorStop(0.55, '#191A1F');
          topGrad.addColorStop(1, '#111419');
        } else {
          const lum = 18 + (sheetCount - i) * 3;
          topGrad.addColorStop(0, `rgb(${lum + 10}, ${lum + 7}, ${lum + 3})`);
          topGrad.addColorStop(1, `rgb(${lum - 2}, ${lum}, ${lum + 4})`);
        }
        drawPoly(
          ctx,
          [t0, t1, t2, t3],
          topGrad,
          i === 0 ? 'rgba(216, 169, 107, 0.72)' : 'rgba(245, 243, 238, 0.16)',
          i === 0 ? 1.35 : 0.85,
        );

        // Front extruded edge
        drawPoly(ctx, [t3, t2, b2, b3], '#1A140F', 'rgba(216, 169, 107, 0.28)', 0.7);
        // Right extruded edge
        drawPoly(ctx, [t2, t1, b1, b2], '#12151B', 'rgba(245, 243, 238, 0.12)', 0.7);

        // Draw crisp corrugated sinusoidal flute wave along the front edge
        ctx.beginPath();
        const fluteSteps = 34;
        for (let s = 0; s <= fluteSteps; s++) {
          const u = s / fluteSteps;
          const fx = lerp(-hw + xShift, hw + xShift, u);
          const waveY = yOff + Math.sin(u * Math.PI * 16) * (slabH * 0.42);
          const fp = transform({ x: fx, y: waveY, z: hd + zShift + 0.5 });
          if (s === 0) ctx.moveTo(fp.x, fp.y);
          else ctx.lineTo(fp.x, fp.y);
        }
        ctx.strokeStyle = i === 0 ? 'rgba(229, 186, 130, 0.85)' : 'rgba(216, 169, 107, 0.45)';
        ctx.lineWidth = i === 0 ? 1.4 : 0.95;
        ctx.stroke();

        // Top sheet architectural dieline score markings
        if (i === 0) {
          ctx.save();
          ctx.setLineDash([5, 5]);
          ctx.strokeStyle = 'rgba(245, 243, 238, 0.26)';
          ctx.lineWidth = 0.9;
          const cA = transform({ x: -hw * 0.52 + xShift, y: topY - 0.5, z: -hd + zShift });
          const cB = transform({ x: -hw * 0.52 + xShift, y: topY - 0.5, z: hd + zShift });
          ctx.beginPath();
          ctx.moveTo(cA.x, cA.y);
          ctx.lineTo(cB.x, cB.y);
          ctx.stroke();

          const cC = transform({ x: hw * 0.52 + xShift, y: topY - 0.5, z: -hd + zShift });
          const cD = transform({ x: hw * 0.52 + xShift, y: topY - 0.5, z: hd + zShift });
          ctx.beginPath();
          ctx.moveTo(cC.x, cC.y);
          ctx.lineTo(cD.x, cD.y);
          ctx.stroke();

          ctx.setLineDash([]);
          ctx.strokeStyle = 'rgba(216, 169, 107, 0.45)';
          const r0 = transform({ x: -hw * 0.34 + xShift, y: topY - 0.6, z: -hd * 0.36 + zShift });
          const r1 = transform({ x: hw * 0.34 + xShift, y: topY - 0.6, z: -hd * 0.36 + zShift });
          const r2 = transform({ x: hw * 0.34 + xShift, y: topY - 0.6, z: hd * 0.36 + zShift });
          const r3 = transform({ x: -hw * 0.34 + xShift, y: topY - 0.6, z: hd * 0.36 + zShift });
          drawPoly(ctx, [r0, r1, r2, r3], 'rgba(216, 169, 107, 0.06)', 'rgba(216, 169, 107, 0.55)', 1);
          ctx.restore();
        }
      }

      ctx.restore();
    };

    // ACT 02: Kinematic Folding 3D Duplex Carton
    const drawActFold = (alpha: number, localP: number, cx: number, cy: number, unit: number, mx: number, my: number) => {
      if (alpha <= 0.005) return;
      ctx.save();
      ctx.globalAlpha = alpha;

      const bw = unit * 0.96;
      const bd = unit * 0.72;
      const bh = unit * 0.72;

      // Folding progress: walls close first, then interlocking top flaps
      const wallFold = smoothstep(0.0, 0.58, localP) * (Math.PI / 2);
      const sideFlapFold = smoothstep(0.42, 0.80, localP) * (Math.PI / 2);
      const lidFold = smoothstep(0.56, 0.94, localP) * (Math.PI * 0.52);

      const yaw = -0.64 + localP * 0.92 + mx * 0.22;
      const pitch = 0.44 + Math.sin(localP * Math.PI) * 0.14 + my * 0.12;

      const xform = (v: Vec3) => project(rotX(rotY(v, yaw), pitch), cx, cy + unit * 0.12);

      // Base panel (flat in XZ at y=0)
      const hw = bw * 0.5;
      const hd = bd * 0.5;

      const faces: { pts: Vec2[]; depth: number; fill: string; stroke: string; lw?: number }[] = [];

      const pushFace = (verts: Vec3[], fill: string, stroke: string, lw = 1.05) => {
        const pts = verts.map(xform);
        const depth = pts.reduce((acc, p) => acc + p.z, 0) / pts.length;
        faces.push({ pts, depth, fill, stroke, lw });
      };

      // Base
      pushFace(
        [
          { x: -hw, y: 0, z: -hd },
          { x: hw, y: 0, z: -hd },
          { x: hw, y: 0, z: hd },
          { x: -hw, y: 0, z: hd },
        ],
        'rgba(22, 24, 30, 0.94)',
        'rgba(245, 243, 238, 0.24)',
      );

      // Front wall hinged at z = +hd
      const rotateHingeX = (pt: Vec3, hingeZ: number, angle: number): Vec3 => {
        const dy = pt.y;
        const dz = pt.z - hingeZ;
        const r = rotX({ x: pt.x, y: dy, z: dz }, angle);
        return { x: r.x, y: r.y, z: r.z + hingeZ };
      };

      // Front wall (folds upward from flat +Z toward -Y)
      const fVerts = [
        { x: -hw, y: 0, z: hd },
        { x: hw, y: 0, z: hd },
        { x: hw, y: 0, z: hd + bh },
        { x: -hw, y: 0, z: hd + bh },
      ].map((v) => rotateHingeX(v, hd, wallFold));
      pushFace(fVerts, 'rgba(34, 30, 26, 0.90)', 'rgba(216, 169, 107, 0.55)');

      // Back wall hinged at z = -hd
      const backVerts = [
        { x: -hw, y: 0, z: -hd },
        { x: hw, y: 0, z: -hd },
        { x: hw, y: 0, z: -hd - bh },
        { x: -hw, y: 0, z: -hd - bh },
      ].map((v) => rotateHingeX(v, -hd, -wallFold));
      pushFace(backVerts, 'rgba(20, 23, 29, 0.92)', 'rgba(245, 243, 238, 0.22)');

      // Side wall hinged at x = ±hw
      const rotateHingeZ = (pt: Vec3, hingeX: number, angle: number): Vec3 => {
        const r = rotZ({ x: pt.x - hingeX, y: pt.y, z: pt.z }, angle);
        return { x: r.x + hingeX, y: r.y, z: r.z };
      };

      const leftVerts = [
        { x: -hw, y: 0, z: -hd },
        { x: -hw, y: 0, z: hd },
        { x: -hw - bh, y: 0, z: hd },
        { x: -hw - bh, y: 0, z: -hd },
      ].map((v) => rotateHingeZ(v, -hw, wallFold));
      pushFace(leftVerts, 'rgba(24, 27, 34, 0.9)', 'rgba(245, 243, 238, 0.28)');

      const rightVerts = [
        { x: hw, y: 0, z: -hd },
        { x: hw, y: 0, z: hd },
        { x: hw + bh, y: 0, z: hd },
        { x: hw + bh, y: 0, z: -hd },
      ].map((v) => rotateHingeZ(v, hw, -wallFold));
      pushFace(rightVerts, 'rgba(38, 33, 27, 0.88)', 'rgba(216, 169, 107, 0.42)');

      // Left & Right dust flaps attached to top edge of side walls (fold inward to close)
      const flapLen = hd * 0.88;
      if (sideFlapFold > 0.01) {
        const lFlap = [
          { x: -hw - bh, y: 0, z: -hd + 2 },
          { x: -hw - bh, y: 0, z: hd - 2 },
          { x: -hw - bh - flapLen, y: 0, z: hd * 0.86 },
          { x: -hw - bh - flapLen, y: 0, z: -hd * 0.86 },
        ]
          .map((v) => rotateHingeZ(v, -hw - bh, sideFlapFold))
          .map((v) => rotateHingeZ(v, -hw, wallFold));
        pushFace(lFlap, 'rgba(44, 37, 29, 0.72)', 'rgba(216, 169, 107, 0.36)', 0.85);

        const rFlap = [
          { x: hw + bh, y: 0, z: -hd + 2 },
          { x: hw + bh, y: 0, z: hd - 2 },
          { x: hw + bh + flapLen, y: 0, z: hd * 0.86 },
          { x: hw + bh + flapLen, y: 0, z: -hd * 0.86 },
        ]
          .map((v) => rotateHingeZ(v, hw + bh, -sideFlapFold))
          .map((v) => rotateHingeZ(v, hw, -wallFold));
        pushFace(rFlap, 'rgba(44, 37, 29, 0.72)', 'rgba(216, 169, 107, 0.36)', 0.85);
      }

      // Main Top Lid attached to back wall
      if (lidFold > 0.01) {
        const lid = [
          { x: -hw, y: 0, z: -hd - bh },
          { x: hw, y: 0, z: -hd - bh },
          { x: hw, y: 0, z: -hd - bh - bd },
          { x: -hw, y: 0, z: -hd - bh - bd },
        ]
          .map((v) => rotateHingeX(v, -hd - bh, -lidFold))
          .map((v) => rotateHingeX(v, -hd, -wallFold));
        pushFace(lid, 'rgba(28, 30, 36, 0.88)', 'rgba(216, 169, 107, 0.78)', 1.3);
      }

      // Back-to-front painter's sort
      faces.sort((a, b) => b.depth - a.depth);
      for (const f of faces) {
        drawPoly(ctx, f.pts, f.fill, f.stroke, f.lw);
      }

      // Subtle architectural CAD callout ticks when folded
      const cadAlpha = smoothstep(0.35, 0.72, localP);
      if (cadAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = alpha * cadAlpha * 0.65;
        ctx.strokeStyle = 'rgba(216, 169, 107, 0.6)';
        ctx.lineWidth = 0.85;
        const pA = xform({ x: -hw, y: 24, z: hd + 28 });
        const pB = xform({ x: hw, y: 24, z: hd + 28 });
        ctx.beginPath();
        ctx.moveTo(pA.x, pA.y);
        ctx.lineTo(pB.x, pB.y);
        ctx.stroke();

        // End ticks
        ctx.beginPath();
        ctx.moveTo(pA.x, pA.y - 5);
        ctx.lineTo(pA.x, pA.y + 5);
        ctx.moveTo(pB.x, pB.y - 5);
        ctx.lineTo(pB.x, pB.y + 5);
        ctx.stroke();

        ctx.fillStyle = 'rgba(245, 243, 238, 0.72)';
        ctx.font = '500 10px "IBM Plex Mono", monospace';
        ctx.fillText('300 GSM · DIE-CUT', (pA.x + pB.x) * 0.5 - 48, (pA.y + pB.y) * 0.5 + 16);
        ctx.restore();
      }

      ctx.restore();
    };

    // ACT 03: Precision Offset Halftone Drum & Roll-Fed Label Ribbon
    const drawActPrint = (alpha: number, localP: number, cx: number, cy: number, unit: number, mx: number, my: number, t: number) => {
      if (alpha <= 0.005) return;
      ctx.save();
      ctx.globalAlpha = alpha;

      const cylR = unit * 0.72;
      const cylLen = unit * 1.48;
      const yaw = -0.45 + localP * 0.28 + mx * 0.14;
      const pitch = 0.24 + my * 0.08;
      const spin = localP * Math.PI * 1.5 + t * 0.12;

      const xform = (v: Vec3) => project(rotX(rotY(v, yaw), pitch), cx, cy);

      // Halftone dot wave on rotating cylinder surface
      const rows = 14;
      const cols = 22;
      for (let r = 0; r < rows; r++) {
        const theta = (r / rows) * Math.PI * 2 + spin;
        const y = Math.sin(theta) * cylR;
        const z = Math.cos(theta) * cylR;
        if (z > cylR * 0.25) continue; // cull back half softly

        for (let c = 0; c < cols; c++) {
          const u = c / (cols - 1) - 0.5;
          const x = u * cylLen;
          const pt = xform({ x, y, z });
          const facing = clamp((-z) / cylR);
          const pulse = 0.5 + 0.5 * Math.sin(u * 9 + theta * 2 + localP * 5);
          const dotR = lerp(0.8, 3.2, facing * pulse) * pt.scale * 1.3;

          let color = `rgba(245, 243, 238, ${(facing * 0.42).toFixed(3)})`;
          if (c % 5 === 0) color = `rgba(216, 169, 107, ${(facing * 0.85).toFixed(3)})`;
          else if (c % 5 === 2) color = `rgba(142, 162, 184, ${(facing * 0.65).toFixed(3)})`;

          ctx.beginPath();
          ctx.arc(pt.x, pt.y, Math.max(0.5, dotR), 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        }
      }

      // Draw crisp structural cylinder end rings
      for (const side of [-0.5, 0.5]) {
        ctx.beginPath();
        const segs = 48;
        for (let s = 0; s <= segs; s++) {
          const a = (s / segs) * Math.PI * 2;
          const pt = xform({
            x: side * cylLen,
            y: Math.sin(a) * cylR,
            z: Math.cos(a) * cylR,
          });
          if (s === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = 'rgba(216, 169, 107, 0.42)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // Flowing ribbon of die-cut sticker labels leaving the roller
      const labelCount = 5;
      for (let i = 0; i < labelCount; i++) {
        const flow = (i / labelCount + localP * 0.55) % 1;
        const lx = lerp(-unit * 0.58, unit * 0.58, (i % 2) * 0.5 + 0.15);
        const ly = cylR * 0.48 + flow * unit * 0.55;
        const lz = -cylR * 0.85 + flow * unit * 0.65;
        const lw = unit * 0.42;
        const lh = unit * 0.22;

        const p0 = xform({ x: lx - lw * 0.5, y: ly, z: lz });
        const p1 = xform({ x: lx + lw * 0.5, y: ly, z: lz });
        const p2 = xform({ x: lx + lw * 0.5, y: ly + lh * 0.25, z: lz + lh * 0.95 });
        const p3 = xform({ x: lx - lw * 0.5, y: ly + lh * 0.25, z: lz + lh * 0.95 });

        const fade = Math.sin(flow * Math.PI);
        drawPoly(
          ctx,
          [p0, p1, p2, p3],
          `rgba(24, 27, 34, ${(0.82 * fade).toFixed(3)})`,
          `rgba(216, 169, 107, ${(0.72 * fade).toFixed(3)})`,
          1.1,
        );

        // Mini registration crosshair
        const midX = (p0.x + p2.x) * 0.5;
        const midY = (p0.y + p2.y) * 0.5;
        ctx.strokeStyle = `rgba(245, 243, 238, ${(0.45 * fade).toFixed(3)})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(midX - 5, midY);
        ctx.lineTo(midX + 5, midY);
        ctx.moveTo(midX, midY - 5);
        ctx.lineTo(midX, midY + 5);
        ctx.stroke();
      }

      // Precision registration target ring on right edge
      const rx = cx + unit * 0.92;
      const ry = cy - unit * 0.52;
      ctx.strokeStyle = 'rgba(216, 169, 107, 0.52)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(rx, ry, 11, 0, Math.PI * 2);
      ctx.moveTo(rx - 17, ry);
      ctx.lineTo(rx + 17, ry);
      ctx.moveTo(rx, ry - 17);
      ctx.lineTo(rx, ry + 17);
      ctx.stroke();

      ctx.restore();
    };

    // ACT 04: Composed Isometric Pallet Dispatch Grid (true 6-face solid cartons with back-face culling)
    const drawActDispatch = (alpha: number, localP: number, cx: number, cy: number, unit: number, mx: number, my: number) => {
      if (alpha <= 0.005) return;
      ctx.save();
      ctx.globalAlpha = alpha;

      const yaw = -0.62 + localP * 0.24 + mx * 0.14;
      const pitch = 0.56 + my * 0.08;

      const toCam = (v: Vec3): Vec3 => rotX(rotY(v, yaw), pitch);
      const xformCam = (v: Vec3): Vec2 => project(v, cx, cy + unit * 0.14);

      const grid = [-1, 0, 1];
      const spacing = unit * 0.56;
      const s = unit * 0.22;

      interface Carton {
        gx: number;
        gz: number;
        x: number;
        z: number;
        h: number;
        depth: number;
      }

      const boxes: Carton[] = [];
      for (const gx of grid) {
        for (const gz of grid) {
          const dist = Math.hypot(gx, gz);
          const stagger = smoothstep(dist * 0.16, 0.68 + dist * 0.14, localP);
          const h = unit * lerp(0.26, 0.44 + ((gx + 2 + gz + 2) % 2) * 0.16, stagger);
          const x = gx * spacing;
          const z = gz * spacing;
          const centerCam = toCam({ x, y: -h * 0.5, z });
          boxes.push({ gx, gz, x, z, h, depth: centerCam.z });
        }
      }

      // Draw subtle pallet base shadow beneath the 3x3 carton array
      const pad = spacing + s + unit * 0.08;
      const palletPts = [
        xformCam(toCam({ x: -pad, y: 6, z: -pad })),
        xformCam(toCam({ x: pad, y: 6, z: -pad })),
        xformCam(toCam({ x: pad, y: 6, z: pad })),
        xformCam(toCam({ x: -pad, y: 6, z: pad })),
      ];
      drawPoly(ctx, palletPts, 'rgba(18, 21, 27, 0.65)', 'rgba(216, 169, 107, 0.24)', 1);

      // Sort cartons strictly back-to-front (larger camera z = farther from viewer)
      boxes.sort((a, b) => b.depth - a.depth);

      for (const b of boxes) {
        const isCenter = b.gx === 0 && b.gz === 0;
        const x0 = b.x - s;
        const x1 = b.x + s;
        const y0 = -b.h;
        const y1 = 0;
        const z0 = b.z - s;
        const z1 = b.z + s;

        const c = [
          { x: x0, y: y0, z: z0 }, // 0 top-near-left
          { x: x1, y: y0, z: z0 }, // 1 top-near-right
          { x: x1, y: y0, z: z1 }, // 2 top-far-right
          { x: x0, y: y0, z: z1 }, // 3 top-far-left
          { x: x0, y: y1, z: z0 }, // 4 bot-near-left
          { x: x1, y: y1, z: z0 }, // 5 bot-near-right
          { x: x1, y: y1, z: z1 }, // 6 bot-far-right
          { x: x0, y: y1, z: z1 }, // 7 bot-far-left
        ];
        const camPts = c.map(toCam);
        const screenPts = camPts.map(xformCam);

        const faceDefs: {
          idx: number[];
          normal: Vec3;
          fill: string;
          stroke: string;
          lw: number;
          kind: 'top' | 'bottom' | 'front' | 'back' | 'left' | 'right';
        }[] = [
          {
            idx: [0, 1, 2, 3],
            normal: { x: 0, y: -1, z: 0 },
            fill: isCenter ? '#3D3122' : '#2A2724',
            stroke: isCenter ? 'rgba(229, 186, 130, 0.95)' : 'rgba(216, 169, 107, 0.56)',
            lw: isCenter ? 1.45 : 1.0,
            kind: 'top',
          },
          {
            idx: [4, 5, 6, 7],
            normal: { x: 0, y: 1, z: 0 },
            fill: '#101216',
            stroke: 'rgba(245, 243, 238, 0.12)',
            lw: 0.7,
            kind: 'bottom',
          },
          {
            idx: [0, 1, 5, 4],
            normal: { x: 0, y: 0, z: -1 },
            fill: isCenter ? '#2C241B' : '#1D1E23',
            stroke: isCenter ? 'rgba(216, 169, 107, 0.72)' : 'rgba(245, 243, 238, 0.20)',
            lw: isCenter ? 1.2 : 0.85,
            kind: 'front',
          },
          {
            idx: [3, 2, 6, 7],
            normal: { x: 0, y: 0, z: 1 },
            fill: '#16181D',
            stroke: 'rgba(245, 243, 238, 0.16)',
            lw: 0.8,
            kind: 'back',
          },
          {
            idx: [3, 0, 4, 7],
            normal: { x: -1, y: 0, z: 0 },
            fill: isCenter ? '#201B16' : '#14171D',
            stroke: isCenter ? 'rgba(216, 169, 107, 0.58)' : 'rgba(245, 243, 238, 0.16)',
            lw: isCenter ? 1.15 : 0.8,
            kind: 'left',
          },
          {
            idx: [1, 2, 6, 5],
            normal: { x: 1, y: 0, z: 0 },
            fill: isCenter ? '#201B16' : '#14171D',
            stroke: isCenter ? 'rgba(216, 169, 107, 0.58)' : 'rgba(245, 243, 238, 0.16)',
            lw: isCenter ? 1.15 : 0.8,
            kind: 'right',
          },
        ];

        // Cull back faces (camera looks toward +Z, so visible faces have rotated normal.z < 0)
        // and sort remaining faces strictly back-to-front by average camera z
        const visibleFaces = faceDefs
          .map((f) => ({
            ...f,
            camNormal: toCam(f.normal),
            depth: f.idx.reduce((sum, i) => sum + camPts[i].z, 0) / f.idx.length,
          }))
          .filter((f) => f.camNormal.z < 0.02)
          .sort((a, b) => b.depth - a.depth);

        for (const f of visibleFaces) {
          const pts = f.idx.map((i) => screenPts[i]);
          drawPoly(ctx, pts, f.fill, f.stroke, f.lw);

          // Sealed carton packing tape strip across top lid
          if (f.kind === 'top') {
            const tw = s * 0.22;
            const tape = [
              xformCam(toCam({ x: b.x - tw, y: y0 - 0.4, z: z0 })),
              xformCam(toCam({ x: b.x + tw, y: y0 - 0.4, z: z0 })),
              xformCam(toCam({ x: b.x + tw, y: y0 - 0.4, z: z1 })),
              xformCam(toCam({ x: b.x - tw, y: y0 - 0.4, z: z1 })),
            ];
            drawPoly(
              ctx,
              tape,
              isCenter ? 'rgba(229, 186, 130, 0.55)' : 'rgba(216, 169, 107, 0.24)',
              undefined,
              0,
            );
          }

          // Subtle dispatch sticker label on front face
          if (f.kind === 'front') {
            const lx0 = b.x - s * 0.62;
            const lx1 = b.x - s * 0.14;
            const ly0 = y0 + b.h * 0.22;
            const ly1 = y0 + b.h * 0.44;
            const label = [
              xformCam(toCam({ x: lx0, y: ly0, z: z0 - 0.3 })),
              xformCam(toCam({ x: lx1, y: ly0, z: z0 - 0.3 })),
              xformCam(toCam({ x: lx1, y: ly1, z: z0 - 0.3 })),
              xformCam(toCam({ x: lx0, y: ly1, z: z0 - 0.3 })),
            ];
            drawPoly(
              ctx,
              label,
              isCenter ? 'rgba(245, 243, 238, 0.72)' : 'rgba(245, 243, 238, 0.28)',
              undefined,
              0,
            );
          }
        }
      }

      ctx.restore();
    };

    const renderFrame = (p: number, timeSec: number) => {
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      drawStageBackground(p, mx, my, timeSec);

      const isMobile = width < 768;
      const cx = isMobile ? width * 0.5 : width * 0.67;
      const cy = isMobile ? height * 0.34 : height * 0.48;
      const unit = Math.min(width * (isMobile ? 0.48 : 0.27), height * 0.38, 300);

      // Smooth overlapping crossfades across all 4 acts
      const a1 = 1 - smoothstep(0.20, 0.34, p);
      const a2 = smoothstep(0.18, 0.32, p) * (1 - smoothstep(0.48, 0.62, p));
      const a3 = smoothstep(0.46, 0.60, p) * (1 - smoothstep(0.75, 0.88, p));
      const a4 = smoothstep(0.72, 0.86, p);

      drawActBoard(a1, clamp(p / 0.34), cx, cy, unit, mx, my, timeSec);
      drawActFold(a2, clamp((p - 0.18) / 0.44), cx, cy, unit, mx, my);
      drawActPrint(a3, clamp((p - 0.46) / 0.42), cx, cy, unit, mx, my, timeSec);
      drawActDispatch(a4, clamp((p - 0.72) / 0.28), cx, cy, unit, mx, my);
    };

    const onScroll = () => {
      if (reducedMotionRef.current || autoPlayRef.current) return;
      const rect = section.getBoundingClientRect();
      const maxScroll = Math.max(1, section.offsetHeight - window.innerHeight);
      targetPRef.current = clamp(-rect.top / maxScroll);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotionRef.current) return;
      mouseRef.current.tx = (e.clientX / Math.max(1, width) - 0.5) * 2;
      mouseRef.current.ty = (e.clientY / Math.max(1, height) - 0.5) * 2;
    };

    let rafId = 0;
    let lastReportedBeat = 0;
    let lastReportedP = -1;

    const tick = (now: number) => {
      const dt = lastFrameTimeRef.current ? Math.min(0.05, (now - lastFrameTimeRef.current) / 1000) : 0.016;
      lastFrameTimeRef.current = now;

      if (autoPlayRef.current && !reducedMotionRef.current) {
        targetPRef.current = (targetPRef.current + dt / 12) % 1;
      }

      // Smooth inertia interpolation for cinema-grade scrubbing feel
      currentPRef.current = lerp(currentPRef.current, targetPRef.current, 0.105);
      mouseRef.current.x = lerp(mouseRef.current.x, mouseRef.current.tx, 0.08);
      mouseRef.current.y = lerp(mouseRef.current.y, mouseRef.current.ty, 0.08);

      const p = reducedMotionRef.current ? 0.12 : currentPRef.current;
      renderFrame(p, now * 0.001);

      const beatIdx = HERO_BEATS.findIndex((b, idx) =>
        idx === HERO_BEATS.length - 1 ? p >= b.range[0] : p >= b.range[0] && p < b.range[1],
      );
      const nextBeat = beatIdx === -1 ? 0 : beatIdx;
      if (nextBeat !== lastReportedBeat) {
        lastReportedBeat = nextBeat;
        setActiveBeat(nextBeat);
      }

      if (Math.abs(p - lastReportedP) > 0.004) {
        lastReportedP = p;
        setScrollP(p);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    resize();
    onScroll();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  const jumpToBeat = (index: number) => {
    setIsPlaying(false);
    const section = sectionRef.current;
    if (!section) return;
    const beat = HERO_BEATS[index];
    const targetP = (beat.range[0] + beat.range[1]) * 0.5 - 0.04;
    if (reducedMotionRef.current) {
      setActiveBeat(index);
      return;
    }
    const maxScroll = Math.max(0, section.offsetHeight - window.innerHeight);
    const y = section.offsetTop + Math.max(0, targetP) * maxScroll;
    targetPRef.current = clamp(targetP);
    window.scrollTo({ top: y, behavior: 'smooth' });
  };

  const togglePlay = () => {
    setIsPlaying((prev) => {
      const next = !prev;
      if (next) {
        // Ensure user is positioned cleanly inside the hero viewport when playing
        if (window.scrollY > window.innerHeight * 0.5) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
      return next;
    });
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative h-[320vh] bg-[#0A0B0D] motion-reduce:h-screen"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Scroll-scrubbed cinema background canvas */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 block h-full w-full"
        />

        {/* Measured readability scrims */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0A0B0D]/92 via-[#0A0B0D]/45 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0A0B0D] via-[#0A0B0D]/55 to-transparent"
        />

        {/* Main editorial stage content */}
        <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-end px-6 pb-16 pt-24 md:justify-center md:px-10 md:pb-20">
          <div className="relative min-h-[260px] max-w-[660px] md:min-h-[300px]">
            {HERO_BEATS.map((beat, idx) => {
              const isCurrent = idx === activeBeat;
              return (
                <div
                  key={beat.id}
                  aria-hidden={!isCurrent}
                  className={`absolute inset-x-0 bottom-0 transition-all duration-700 ease-expo md:top-1/2 md:bottom-auto md:-translate-y-1/2 ${
                    isCurrent
                      ? 'pointer-events-auto translate-y-0 opacity-100 md:-translate-y-1/2'
                      : 'pointer-events-none translate-y-5 opacity-0 md:translate-y-[calc(-50%+18px)]'
                  }`}
                >
                  <p className="mb-4 text-[13px] font-medium tracking-[0.02em] text-[#D8A96B]">
                    {beat.kicker}
                  </p>
                  {idx === 0 ? (
                    <h1 className="font-display text-[clamp(2.5rem,5.8vw,5.15rem)] font-normal leading-[1.03] tracking-[-0.03em] text-[#F5F3EE]">
                      {beat.headline.split('\n').map((line, i) => (
                        <span key={i} className="block">
                          {line}
                        </span>
                      ))}
                    </h1>
                  ) : (
                    <h2 className="font-display text-[clamp(2.35rem,5.3vw,4.75rem)] font-normal leading-[1.04] tracking-[-0.03em] text-[#F5F3EE]">
                      {beat.headline.split('\n').map((line, i) => (
                        <span key={i} className="block">
                          {line}
                        </span>
                      ))}
                    </h2>
                  )}
                  <p className="mt-6 max-w-[490px] text-[16px] leading-[1.65] text-[#B6BEC9] md:text-[17px]">
                    {beat.body}
                  </p>

                  {idx === 0 && (
                    <div className="mt-8 flex flex-wrap items-center gap-6">
                      <a
                        href="#contact"
                        className="inline-flex items-center gap-2.5 rounded-md bg-[#D8A96B] px-6 py-3 text-[14px] font-semibold text-[#0A0B0D] whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#E5BA82]"
                      >
                        Request quote
                        <ArrowRight className="h-4 w-4" />
                      </a>
                      <a
                        href="#products"
                        className="group inline-flex items-center gap-2 border-b border-[#F5F3EE]/35 pb-1 text-[14px] font-medium text-[#F5F3EE] whitespace-nowrap shrink-0 transition-colors duration-200 hover:border-[#D8A96B] hover:text-[#D8A96B]"
                      >
                        Explore packaging range
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom cinema control bar: clickable chapter scrub + reel playback toggle + scroll cue */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 mx-auto flex max-w-[1440px] items-end justify-between gap-4 px-6 pb-6 md:px-10 md:pb-8">
          {/* Chapter timeline controls */}
          <div className="pointer-events-auto flex items-center gap-4 md:gap-6">
            {HERO_BEATS.map((beat, idx) => {
              const active = idx === activeBeat;
              return (
                <button
                  key={beat.id}
                  type="button"
                  onClick={() => jumpToBeat(idx)}
                  className={`group flex flex-col gap-1.5 text-left transition-opacity duration-200 ${
                    active ? 'opacity-100' : 'opacity-45 hover:opacity-85'
                  }`}
                >
                  <span className="flex items-center gap-2 whitespace-nowrap font-mono text-[11px] tabular-nums tracking-[0.04em] text-[#F5F3EE]">
                    <span className={active ? 'text-[#D8A96B]' : ''}>{beat.chapter}</span>
                    <span className="hidden sm:inline">{beat.label}</span>
                  </span>
                  <span
                    className={`h-[1.5px] w-10 origin-left transition-all duration-300 ease-expo sm:w-14 ${
                      active ? 'bg-[#D8A96B]' : 'bg-[#F5F3EE]/30 group-hover:bg-[#F5F3EE]/60'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right controls: auto-play reel toggle + subtle scroll cue */}
          <div className="pointer-events-auto flex items-center gap-5">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause background reel' : 'Play background reel'}
              className="inline-flex h-9 items-center gap-2 rounded-md border border-[#F5F3EE]/20 bg-[#0A0B0D]/60 px-3.5 text-[12px] font-medium text-[#F5F3EE] whitespace-nowrap shrink-0 backdrop-blur-sm transition-colors duration-200 hover:border-[#D8A96B]/70 hover:text-[#D8A96B]"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlaying ? 'Pause reel' : 'Play reel'}</span>
            </button>

            <a
              href="#products"
              aria-label="Scroll to products"
              className={`hidden items-center gap-1.5 text-[12px] text-[#9FA8B4] whitespace-nowrap transition-opacity duration-500 hover:text-[#F5F3EE] md:inline-flex ${
                scrollP > 0.08 ? 'pointer-events-none opacity-0' : 'opacity-100'
              }`}
            >
              <span>Scroll</span>
              <ArrowDown className="h-3.5 w-3.5 animate-cue text-[#D8A96B]" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
