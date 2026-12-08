export interface FreightRenderParams {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  progress: number;
  elapsed: number;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};
const subProgress = (p: number, start: number, end: number) =>
  clamp01((p - start) / (end - start));

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function lerpColor(hexA: string, hexB: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const k = clamp01(t);
  return `rgb(${Math.round(lerp(r1, r2, k))}, ${Math.round(lerp(g1, g2, k))}, ${Math.round(lerp(b1, b2, k))})`;
}

function drawCorrugatedContainer(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  bodyColor: string,
  accentColor: string,
  label = 'VELOX'
) {
  ctx.save();
  ctx.translate(x, y);

  // Main container shell
  ctx.fillStyle = bodyColor;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = Math.max(1.2, w * 0.01);
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, Math.max(2, h * 0.06));
  ctx.fill();
  ctx.stroke();

  // Corrugated vertical ribs
  const ribCount = 12;
  const padX = w * 0.05;
  const innerW = w - padX * 2;
  ctx.strokeStyle =
    bodyColor === '#FFFFFF' || bodyColor === '#F8FAFC'
      ? 'rgba(15, 23, 42, 0.14)'
      : 'rgba(255, 255, 255, 0.2)';
  ctx.lineWidth = Math.max(1, w * 0.008);
  for (let i = 1; i < ribCount; i++) {
    const rx = padX + (innerW * i) / ribCount;
    ctx.beginPath();
    ctx.moveTo(rx, h * 0.1);
    ctx.lineTo(rx, h * 0.9);
    ctx.stroke();
  }

  // Top & bottom structural rails
  ctx.fillStyle = accentColor;
  ctx.fillRect(0, 0, w, Math.max(2, h * 0.08));
  ctx.fillRect(0, h - Math.max(2, h * 0.08), w, Math.max(2, h * 0.08));

  // Corner castings
  const cw = Math.max(4, w * 0.038);
  const ch = Math.max(4, h * 0.14);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, cw, ch);
  ctx.fillRect(w - cw, 0, cw, ch);
  ctx.fillRect(0, h - ch, cw, ch);
  ctx.fillRect(w - cw, h - ch, cw, ch);

  // Stencil brand plate
  if (w > 60) {
    ctx.fillStyle = accentColor;
    ctx.font = `700 ${Math.max(8, Math.round(h * 0.22))}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, w - padX * 1.4, h * 0.5);
  }

  ctx.restore();
}

function drawWheel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number
) {
  ctx.save();
  ctx.fillStyle = '#0B0E14';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#94A3B8';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.52, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawReachStacker(
  ctx: CanvasRenderingContext2D,
  baseX: number,
  groundY: number,
  scale: number,
  liftT: number,
  targetContainerCenterX: number,
  targetContainerTopY: number
) {
  ctx.save();
  ctx.translate(baseX, groundY);
  ctx.scale(scale, scale);

  // Ground shadow
  ctx.fillStyle = 'rgba(6, 10, 20, 0.14)';
  ctx.beginPath();
  ctx.ellipse(-60, 4, 130, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rear counterweight + main chassis
  ctx.fillStyle = '#0284C7';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-175, -86, 210, 56, 8);
  ctx.fill();
  ctx.stroke();

  // Dark counterweight stripe
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(-175, -72, 42, 32);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(-175, -52, 42, 6);

  // Elevated glass operator cab
  ctx.fillStyle = '#E0F2FE';
  ctx.strokeStyle = '#0F172A';
  ctx.beginPath();
  ctx.roundRect(-78, -138, 62, 52, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0284C7';
  ctx.fillRect(-78, -138, 62, 10);

  // Heavy tires
  drawWheel(ctx, -135, -24, 24);
  drawWheel(ctx, -5, -26, 26);

  // Boom pivot on chassis
  const pivotX = -98;
  const pivotY = -88;

  // Convert target spreader position into local crane coordinates
  const localTipX = (targetContainerCenterX - baseX) / scale;
  const localTipY = (targetContainerTopY - groundY) / scale;

  // Telescopic boom arm
  ctx.strokeStyle = '#0369A1';
  ctx.lineWidth = 20;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(pivotX, pivotY);
  ctx.lineTo(localTipX, localTipY - 14);
  ctx.stroke();

  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(pivotX + 18, pivotY - 4);
  ctx.lineTo(lerp(pivotX + 90, localTipX - 6, 0.85), lerp(pivotY - 20, localTipY - 14, 0.85));
  ctx.stroke();

  // Hydraulic cylinder piston
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-45, -76);
  ctx.lineTo(lerp(pivotX, localTipX, 0.48), lerp(pivotY, localTipY - 14, 0.48));
  ctx.stroke();

  // Top-lift spreader bar locked onto container
  const spreadW = 148;
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.roundRect(localTipX - spreadW / 2, localTipY - 18, spreadW, 16, 4);
  ctx.fill();

  // Spreader hydraulic lock indicators
  ctx.fillStyle = liftT > 0.12 ? '#22C55E' : '#FACC15';
  ctx.fillRect(localTipX - spreadW / 2 + 8, localTipY - 13, 10, 6);
  ctx.fillRect(localTipX + spreadW / 2 - 18, localTipY - 13, 10, 6);

  ctx.restore();
}

function drawSideSemiTruck(
  ctx: CanvasRenderingContext2D,
  cx: number,
  groundY: number,
  scale: number,
  drawContainer: boolean,
  couplePulse: number
) {
  ctx.save();
  ctx.translate(cx, groundY);
  ctx.scale(scale, scale);

  // Ground shadow
  ctx.fillStyle = 'rgba(6, 10, 20, 0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 5, 220, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Trailer flatbed chassis
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(-195, -36, 290, 12);

  // Tractor cab (right-facing)
  ctx.fillStyle = '#0284C7';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(96, -24);
  ctx.lineTo(192, -24);
  ctx.lineTo(192, -62);
  ctx.lineTo(166, -104);
  ctx.lineTo(96, -104);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Windshield
  ctx.fillStyle = '#E0F2FE';
  ctx.beginPath();
  ctx.moveTo(142, -96);
  ctx.lineTo(162, -96);
  ctx.lineTo(182, -64);
  ctx.lineTo(142, -64);
  ctx.closePath();
  ctx.fill();

  // Chrome grille & headlight
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(184, -56, 8, 24);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(184, -34, 8, 6);

  // 5 axles / wheels
  drawWheel(ctx, -162, -16, 16);
  drawWheel(ctx, -124, -16, 16);
  drawWheel(ctx, 56, -16, 16);
  drawWheel(ctx, 94, -16, 16);
  drawWheel(ctx, 162, -16, 16);

  // Coupled white corrugated container on flatbed
  if (drawContainer) {
    drawCorrugatedContainer(
      ctx,
      -192,
      -116,
      278,
      80,
      '#FFFFFF',
      '#0284C7',
      'VELOX'
    );
  }

  // Coupling lock glow
  if (couplePulse > 0) {
    ctx.strokeStyle = `rgba(34, 197, 94, ${couplePulse * 0.85})`;
    ctx.lineWidth = 3;
    ctx.strokeRect(-192, -116, 278, 80);
  }

  ctx.restore();
}

function drawTopDownTruck(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  angle: number,
  scale: number,
  elapsed: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // Drop shadow on asphalt
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.roundRect(-24, -76, 52, 160, 8);
  ctx.fill();

  // Tractor cab (pointing down +Y)
  ctx.fillStyle = '#0284C7';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-20, 36, 40, 46, 8);
  ctx.fill();
  ctx.stroke();

  // Cab windshield
  ctx.fillStyle = '#BAE6FD';
  ctx.beginPath();
  ctx.roundRect(-16, 60, 32, 12, 3);
  ctx.fill();

  // Side mirrors
  ctx.fillStyle = '#334155';
  ctx.fillRect(-25, 58, 5, 10);
  ctx.fillRect(20, 58, 5, 10);

  // Headlight beams
  const beamGrad = ctx.createLinearGradient(0, 82, 0, 145);
  beamGrad.addColorStop(0, 'rgba(250, 204, 21, 0.45)');
  beamGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(-16, 82);
  ctx.lineTo(-28, 145);
  ctx.lineTo(-4, 145);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(16, 82);
  ctx.lineTo(4, 145);
  ctx.lineTo(28, 145);
  ctx.closePath();
  ctx.fill();

  // 40ft top-down white corrugated container
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-22, -78, 44, 118, 4);
  ctx.fill();
  ctx.stroke();

  // Roof ribs
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.lineWidth = 1.2;
  for (let ry = -66; ry <= 28; ry += 10) {
    ctx.beginPath();
    ctx.moveTo(-18, ry);
    ctx.lineTo(18, ry);
    ctx.stroke();
  }

  // Live GPS telemetry pulse ring
  const pulse = (elapsed * 0.9) % 1;
  ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - pulse) * 0.55})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 28 + pulse * 36, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawTopDownShip(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  elapsed: number,
  wakeAlpha: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Layered animated white foam bow & stern wakes
  if (wakeAlpha > 0.02) {
    // Soft wide outer V-wake
    const outerWakeGrad = ctx.createLinearGradient(0, -140, 0, 340);
    outerWakeGrad.addColorStop(0, `rgba(224, 242, 254, ${0.18 * wakeAlpha})`);
    outerWakeGrad.addColorStop(0.5, `rgba(186, 230, 253, ${0.14 * wakeAlpha})`);
    outerWakeGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
    ctx.fillStyle = outerWakeGrad;
    ctx.beginPath();
    ctx.moveTo(-48, 120);
    ctx.quadraticCurveTo(-110, 220, -165, 340);
    ctx.lineTo(165, 340);
    ctx.quadraticCurveTo(110, 220, 48, 120);
    ctx.closePath();
    ctx.fill();

    // Animated feathered foam crests along V-wake
    for (let i = 0; i < 5; i++) {
      const wavePhase = (elapsed * 0.55 + i * 0.2) % 1;
      const alpha = (1 - wavePhase) * 0.42 * wakeAlpha;
      ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.lineWidth = 4 - i * 0.4;
      ctx.lineCap = 'round';
      const spread = wavePhase * 42;
      ctx.beginPath();
      ctx.moveTo(-46 - spread * 0.2, 118 + wavePhase * 28);
      ctx.quadraticCurveTo(-86 - spread, 210 + wavePhase * 55, -130 - spread * 1.4, 325);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(46 + spread * 0.2, 118 + wavePhase * 28);
      ctx.quadraticCurveTo(86 + spread, 210 + wavePhase * 55, 130 + spread * 1.4, 325);
      ctx.stroke();
    }

    // Frothy center propeller wash
    const washGrad = ctx.createLinearGradient(0, 152, 0, 340);
    washGrad.addColorStop(0, `rgba(255, 255, 255, ${0.58 * wakeAlpha})`);
    washGrad.addColorStop(0.45, `rgba(224, 242, 254, ${0.26 * wakeAlpha})`);
    washGrad.addColorStop(1, 'rgba(224, 242, 254, 0)');
    ctx.fillStyle = washGrad;
    ctx.beginPath();
    ctx.moveTo(-22, 152);
    ctx.lineTo(22, 152);
    ctx.quadraticCurveTo(44, 245, 52, 340);
    ctx.lineTo(-52, 340);
    ctx.quadraticCurveTo(-44, 245, -22, 152);
    ctx.closePath();
    ctx.fill();
  }

  // Hull shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
  ctx.beginPath();
  ctx.moveTo(0, -196);
  ctx.quadraticCurveTo(64, -140, 62, 148);
  ctx.lineTo(44, 174);
  ctx.lineTo(-44, 174);
  ctx.lineTo(-62, 148);
  ctx.quadraticCurveTo(-64, -140, 0, -196);
  ctx.fill();

  // Outer hull (waterline red trim + dark slate deck)
  ctx.fillStyle = '#DC2626';
  ctx.beginPath();
  ctx.moveTo(0, -192);
  ctx.quadraticCurveTo(60, -138, 58, 142);
  ctx.lineTo(40, 166);
  ctx.lineTo(-40, 166);
  ctx.lineTo(-58, 142);
  ctx.quadraticCurveTo(-60, -138, 0, -192);
  ctx.fill();

  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -184);
  ctx.quadraticCurveTo(54, -134, 52, 138);
  ctx.lineTo(36, 160);
  ctx.lineTo(-36, 160);
  ctx.lineTo(-52, 138);
  ctx.quadraticCurveTo(-54, -134, 0, -184);
  ctx.fill();
  ctx.stroke();

  // Bow deck ribs
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -180);
  ctx.lineTo(0, -130);
  ctx.stroke();

  // Multi-bay colorful container stacks on cargo deck
  const containerPalette = [
    '#FFFFFF',
    '#0284C7',
    '#DC2626',
    '#059669',
    '#F59E0B',
    '#1D4ED8',
    '#F8FAFC',
    '#0EA5E9',
  ];
  const cols = 4;
  const rows = 6;
  const cW = 20;
  const cH = 34;
  const startX = -((cols * cW + (cols - 1) * 3) / 2);
  const startY = -126;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cxPos = startX + c * (cW + 3);
      const cyPos = startY + r * (cH + 4);
      const color = containerPalette[(r * 3 + c * 5) % containerPalette.length];
      ctx.fillStyle = color;
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1;
      ctx.fillRect(cxPos, cyPos, cW, cH);
      ctx.strokeRect(cxPos, cyPos, cW, cH);

      // Corrugation line
      ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
      ctx.fillRect(cxPos + 3, cyPos + 4, cW - 6, 2);
      ctx.fillRect(cxPos + 3, cyPos + cH - 6, cW - 6, 2);
    }
  }

  // Stern white bridge superstructure / wheelhouse
  ctx.fillStyle = '#F8FAFC';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-42, 108, 84, 28, 4);
  ctx.fill();
  ctx.stroke();

  // Bridge wings + radar mast
  ctx.fillStyle = '#0284C7';
  ctx.fillRect(-38, 113, 76, 6);
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(0, 125, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Bow foam spray
  if (wakeAlpha > 0.05) {
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.75 * wakeAlpha})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -194);
    ctx.quadraticCurveTo(-24, -172, -40, -132);
    ctx.moveTo(0, -194);
    ctx.quadraticCurveTo(24, -172, 40, -132);
    ctx.stroke();
  }

  ctx.restore();
}

export function renderFreightFrame({
  ctx,
  width,
  height,
  progress,
  elapsed,
}: FreightRenderParams) {
  const p = clamp01(progress);
  const isMobile = width < 640;
  const baseScale = Math.min(width / (isMobile ? 440 : 1180), height / 760);

  // 1. Background color choreography across all 5 acts
  let bgColor = '#F5F3EE';
  if (p >= 0.62) {
    const oceanT = smoothstep(0.62, 0.72, p);
    bgColor = lerpColor('#F5F3EE', '#031842', oceanT);
  }
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  // Subtle editorial blueprint grid on light acts (Acts 1-3)
  if (p < 0.7) {
    const gridAlpha = (1 - smoothstep(0.58, 0.7, p)) * 0.06;
    if (gridAlpha > 0.005) {
      ctx.strokeStyle = `rgba(15, 23, 42, ${gridAlpha})`;
      ctx.lineWidth = 1;
      const step = isMobile ? 48 : 72;
      for (let gx = 0; gx < width; gx += step) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
    }
  }

  // Shared Act 1->2 geometry so crane hands off container pixel-for-pixel onto truck bed
  const truckScale = baseScale * (isMobile ? 0.72 : 0.88);
  const wipeT = smoothstep(0.16, 0.26, p);
  const wipeTopY = lerp(height, height * (isMobile ? 0.38 : 0.42), wipeT);
  const settleT = subProgress(p, 0.22, 0.25);
  const suspensionBounce =
    p >= 0.22 && p < 0.26
      ? Math.sin(settleT * Math.PI * 2) * 3.5 * (1 - settleT)
      : 0;
  const truckGroundY = wipeTopY - 12 * baseScale + suspensionBounce;
  const truckArriveT = smoothstep(0.14, 0.21, p);
  const truckDriveT = subProgress(p, 0.24, 0.42);
  const truckX =
    p < 0.24
      ? lerp(-260 * truckScale, width * 0.46, truckArriveT)
      : lerp(width * 0.46, width * 1.18, truckDriveT);

  // ---------------------------------------------------------------------------
  // ACT 2 DARK WIPE (#060A14) (0.16 – 0.43)
  // ---------------------------------------------------------------------------
  if (p >= 0.16 && p < 0.43) {
    const wipeOut = 1 - smoothstep(0.39, 0.43, p);
    ctx.save();
    ctx.globalAlpha = wipeOut;
    ctx.fillStyle = '#060A14';
    ctx.fillRect(0, wipeTopY, width, height - wipeTopY);
    ctx.fillStyle = `rgba(56, 189, 248, ${0.45 * wipeT})`;
    ctx.fillRect(0, wipeTopY, width, 2);
    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // ACT 1 -> ACT 2 PHYSICAL CRANE-TO-TRUCK COUPLING (0.00 – 0.26)
  // ---------------------------------------------------------------------------
  if (p < 0.26) {
    const liftT = smoothstep(0.02, 0.13, p);
    const handoffT = smoothstep(0.13, 0.22, p);
    const craneRetractT = smoothstep(0.22, 0.26, p);
    const groundY = height * (isMobile ? 0.68 : 0.72);
    const stackX = width * (isMobile ? 0.48 : 0.56);
    const stackCW = (isMobile ? 142 : 190) * baseScale;
    const stackCH = (isMobile ? 44 : 56) * baseScale;

    // Fade out port apron & red/blue stack as dark wipe rises
    const stackFade = 1 - smoothstep(0.14, 0.21, p);
    if (stackFade > 0.01) {
      ctx.save();
      ctx.globalAlpha = stackFade;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.2)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(width * 0.08, groundY);
      ctx.lineTo(width * 0.92, groundY);
      ctx.stroke();

      drawCorrugatedContainer(
        ctx,
        stackX,
        groundY - stackCH,
        stackCW,
        stackCH,
        '#DC2626',
        '#7F1D1D',
        'PORT-01'
      );
      drawCorrugatedContainer(
        ctx,
        stackX,
        groundY - stackCH * 2 - 2,
        stackCW,
        stackCH,
        '#1D4ED8',
        '#0F172A',
        'OCEAN-02'
      );
      ctx.restore();
    }

    // Exact target container box on the semi-truck trailer bed
    const targetW = 278 * truckScale;
    const targetH = 80 * truckScale;
    const targetX = truckX - 192 * truckScale;
    const targetY = truckGroundY - 116 * truckScale;

    const peakW = lerp(stackCW, targetW, 0.5);
    const peakH = lerp(stackCH, targetH, 0.5);
    const peakX = width * 0.44 - peakW * 0.5;
    const peakY = height * 0.16;

    let cX: number;
    let cY: number;
    let cW: number;
    let cH: number;
    if (p < 0.13) {
      cX = lerp(stackX, peakX, liftT);
      cY = lerp(groundY - stackCH * 3 - 4, peakY, liftT);
      cW = lerp(stackCW, peakW, liftT);
      cH = lerp(stackCH, peakH, liftT);
    } else {
      cX = lerp(peakX, targetX, handoffT);
      cY = lerp(peakY, targetY, handoffT);
      cW = lerp(peakW, targetW, handoffT);
      cH = lerp(peakH, targetH, handoffT);
    }

    // Draw Reach-Stacker crane retracting cleanly off-screen left after 0.22
    const craneX = lerp(
      stackX - 40 * baseScale,
      -340 * baseScale,
      craneRetractT
    );
    const spreaderTargetY = p < 0.22 ? cY : lerp(targetY, targetY - 70 * baseScale, craneRetractT);
    const spreaderTargetX = p < 0.22 ? cX + cW * 0.5 : lerp(targetX + targetW * 0.5, targetX, craneRetractT);

    ctx.save();
    ctx.globalAlpha = 1 - craneRetractT;
    drawReachStacker(
      ctx,
      craneX,
      groundY,
      baseScale * 0.92,
      liftT,
      spreaderTargetX,
      spreaderTargetY
    );
    ctx.restore();

    // Draw the SAME white VELOX container on the crane spreader until coupled at 0.22
    if (p < 0.22) {
      drawCorrugatedContainer(
        ctx,
        cX,
        cY,
        cW,
        cH,
        '#FFFFFF',
        '#0284C7',
        'VELOX'
      );
    }
  }

  // ---------------------------------------------------------------------------
  // ACT 2 SEMI-TRUCK (0.14 – 0.43): Rolls in empty, receives container at 0.22, drives off
  // ---------------------------------------------------------------------------
  if (p >= 0.14 && p < 0.43) {
    const truckAlpha = smoothstep(0.14, 0.17, p) * (1 - smoothstep(0.39, 0.43, p));
    const couplePulse =
      p >= 0.215 && p < 0.25 ? Math.sin(((p - 0.215) / 0.035) * Math.PI) : 0;

    ctx.save();
    ctx.globalAlpha = truckAlpha;
    drawSideSemiTruck(
      ctx,
      truckX,
      truckGroundY,
      truckScale,
      p >= 0.22,
      Math.max(0, couplePulse)
    );
    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // ACT 3 (0.42 – 0.67): Curved Highway T-Junction Below Navbar + Bézier Truck
  // ---------------------------------------------------------------------------
  if (p >= 0.42 && p < 0.68) {
    const highwayIn = smoothstep(0.42, 0.46, p);
    const morphToOcean = smoothstep(0.60, 0.70, p);
    const hAlpha = highwayIn * (1 - smoothstep(0.65, 0.68, p));

    // Road widens smoothly into ocean during Act 3->4 morph
    const baseRoadW = isMobile ? Math.min(126, width * 0.33) : Math.min(220, width * 0.19);
    const roadW = lerp(baseRoadW, width * 1.1, morphToOcean * morphToOcean);
    const roadX = width * 0.5 - roadW * 0.5;
    const entryCenterY = height * 0.28; // Well below top navbar
    const entryH = baseRoadW * 0.78;
    const entryTop = entryCenterY - entryH * 0.5;
    const entryBottom = entryCenterY + entryH * 0.5;
    const curveR = isMobile ? 36 : 58;

    ctx.save();
    ctx.globalAlpha = hAlpha;

    // Continuous asphalt T-junction: horizontal entry arm + full-height vertical stem to height
    ctx.fillStyle = morphToOcean > 0.02 ? lerpColor('#0B0E14', '#031842', morphToOcean) : '#0B0E14';
    ctx.beginPath();
    ctx.moveTo(0, entryTop);
    ctx.lineTo(roadX - curveR, entryTop);
    ctx.quadraticCurveTo(roadX, entryTop, roadX, entryTop - curveR);
    ctx.lineTo(roadX, 0);
    ctx.lineTo(roadX + roadW, 0);
    ctx.lineTo(roadX + roadW, height);
    ctx.lineTo(roadX, height);
    ctx.lineTo(roadX, entryBottom + curveR);
    ctx.quadraticCurveTo(roadX, entryBottom, roadX - curveR, entryBottom);
    ctx.lineTo(0, entryBottom);
    ctx.closePath();
    ctx.fill();

    // Shoulder lines & yellow dashed center line (fade out cleanly as ocean expands)
    const roadMarkAlpha = 1 - smoothstep(0.60, 0.65, p);
    if (roadMarkAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = hAlpha * roadMarkAlpha;

      ctx.strokeStyle = 'rgba(248, 250, 252, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, entryTop + 6);
      ctx.lineTo(roadX - curveR, entryTop + 6);
      ctx.quadraticCurveTo(roadX + 6, entryTop + 6, roadX + 6, entryTop - curveR);
      ctx.moveTo(0, entryBottom - 6);
      ctx.lineTo(roadX - curveR, entryBottom - 6);
      ctx.quadraticCurveTo(roadX + 6, entryBottom - 6, roadX + 6, entryBottom + curveR);
      ctx.lineTo(roadX + 6, height);
      ctx.moveTo(roadX + roadW - 6, 0);
      ctx.lineTo(roadX + roadW - 6, height);
      ctx.stroke();

      // Continuous yellow dashed center line along Bézier curve -> vertical highway
      const dashOffset = ((p - 0.42) * 1800) % 48;
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3;
      ctx.setLineDash([24, 24]);
      ctx.lineDashOffset = -dashOffset;
      ctx.beginPath();
      ctx.moveTo(0, entryCenterY);
      ctx.lineTo(width * 0.5 - curveR * 1.4, entryCenterY);
      ctx.quadraticCurveTo(width * 0.5, entryCenterY, width * 0.5, entryCenterY + curveR * 1.4);
      ctx.lineTo(width * 0.5, height);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Top-down truck follows exact quadratic Bézier from left entry -> center lane
    const routeT = subProgress(p, 0.42, 0.60);
    let truckTopX: number;
    let truckTopY: number;
    let truckAngle: number;

    const p0x = -60;
    const p0y = entryCenterY;
    const p1x = width * 0.5;
    const p1y = entryCenterY;
    const p2x = width * 0.5;
    const p2y = entryCenterY + (isMobile ? 120 : 170);

    if (routeT < 0.52) {
      const u = routeT / 0.52;
      const iu = 1 - u;
      truckTopX = iu * iu * p0x + 2 * iu * u * p1x + u * u * p2x;
      truckTopY = iu * iu * p0y + 2 * iu * u * p1y + u * u * p2y;
      const dx = 2 * iu * (p1x - p0x) + 2 * u * (p2x - p1x);
      const dy = 2 * iu * (p1y - p0y) + 2 * u * (p2y - p1y);
      truckAngle = Math.atan2(dy, dx) - Math.PI / 2;
    } else {
      const u = (routeT - 0.52) / 0.48;
      truckTopX = width * 0.5;
      truckTopY = lerp(p2y, height * 0.48, u);
      truckAngle = 0;
    }

    // Act 3->4 morph: zoom into the centered white container as ship deck expands
    const expandT = smoothstep(0.60, 0.70, p);
    const topTruckScale =
      baseScale * (isMobile ? 0.95 : 1.15) * lerp(1, 2.35, expandT);
    const truckMorphFade = 1 - smoothstep(0.63, 0.69, p);

    ctx.globalAlpha = hAlpha * truckMorphFade;
    drawTopDownTruck(
      ctx,
      truckTopX,
      truckTopY,
      truckAngle,
      topTruckScale,
      elapsed
    );

    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // ACT 4 & 5 (0.60 – 1.00): Ocean Expansion + Container Ship + Horizon Zoom-Out
  // ---------------------------------------------------------------------------
  if (p >= 0.60) {
    const oceanAlpha = smoothstep(0.60, 0.71, p);

    ctx.save();
    ctx.globalAlpha = oceanAlpha;

    // Rich royal-blue ocean gradient (#031842 -> #0a2e6e)
    const seaGrad = ctx.createLinearGradient(0, 0, 0, height);
    seaGrad.addColorStop(0, '#031842');
    seaGrad.addColorStop(0.55, '#0a2e6e');
    seaGrad.addColorStop(1, '#060A14');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, 0, width, height);

    // Animated sinusoidal ocean wave crests
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.16)';
    ctx.lineWidth = 1.6;
    const waveRows = isMobile ? 10 : 14;
    for (let r = 0; r < waveRows; r++) {
      const baseY = ((r / waveRows) * height + elapsed * 24) % height;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 28) {
        const wy =
          baseY +
          Math.sin(x * 0.015 + elapsed * 1.4 + r) * 6 +
          Math.cos(x * 0.008 - elapsed * 0.9) * 4;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }

    // Ship expands from centered cargo bay (0.62 -> 0.73) & zooms out to horizon (0.86 -> 1.00)
    const shipIn = smoothstep(0.62, 0.73, p);
    const zoomOut = smoothstep(0.86, 1.0, p);
    const shipScale =
      baseScale *
      (isMobile ? 0.82 : 1.02) *
      lerp(0.45, 1.0, shipIn) *
      lerp(1.0, 0.38, zoomOut);

    const shipY = lerp(
      lerp(height * 0.48, height * 0.44, shipIn),
      height * (isMobile ? 0.26 : 0.27),
      zoomOut
    );
    const shipSwayX = Math.sin(elapsed * 0.8) * 5 * (1 - zoomOut * 0.6);

    ctx.globalAlpha = oceanAlpha * shipIn;
    drawTopDownShip(
      ctx,
      width * 0.5 + shipSwayX,
      shipY,
      shipScale,
      elapsed,
      lerp(1, 0.7, zoomOut) * shipIn
    );

    ctx.restore();
  }
}
