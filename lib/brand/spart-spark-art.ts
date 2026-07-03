/**
 * Spart 品牌吉祥物 — Hermes 橙 · 堆友式弹跳（GIF 导出同源）
 */
export type SpartSparkMotion = {
  hopY?: number;
  bodyScaleX?: number;
  bodyScaleY?: number;
  shadowScaleX?: number;
  shadowOpacity?: number;
  dustOpacity?: number;
  sunRotate?: number;
  sunScale?: number;
  eyeScaleY?: number;
  auraScale?: number;
  auraOpacity?: number;
};

const SUN = "#ffe566";
const ORANGE = "#f37021";
const ORANGE_DEEP = "#d9550a";
const ORANGE_LIGHT = "#ffb347";
const YELLOW = "#fff1a8";

const HOP = [
  { p: 0, y: 0, sx: 1.04, sy: 0.94, sh: 1, dust: 0 },
  { p: 0.12, y: -2, sx: 1.06, sy: 0.9, sh: 0.92, dust: 0 },
  { p: 0.28, y: -14, sx: 0.94, sy: 1.08, sh: 0.72, dust: 0 },
  { p: 0.42, y: -18, sx: 0.9, sy: 1.1, sh: 0.65, dust: 0 },
  { p: 0.58, y: -8, sx: 0.96, sy: 1.04, sh: 0.82, dust: 0 },
  { p: 0.74, y: 0, sx: 1.08, sy: 0.88, sh: 1.15, dust: 0.9 },
  { p: 0.88, y: -3, sx: 0.98, sy: 1.02, sh: 0.95, dust: 0.2 },
  { p: 1, y: 0, sx: 1.04, sy: 0.94, sh: 1, dust: 0 },
];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function sampleHop(phase: number) {
  let i = 0;
  while (i < HOP.length - 1 && HOP[i + 1].p < phase) i++;
  const a = HOP[i];
  const b = HOP[Math.min(i + 1, HOP.length - 1)];
  const t = b.p === a.p ? 0 : (phase - a.p) / (b.p - a.p);
  const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  return {
    hopY: lerp(a.y, b.y, ease),
    bodyScaleX: lerp(a.sx, b.sx, ease),
    bodyScaleY: lerp(a.sy, b.sy, ease),
    shadowScaleX: lerp(a.sh, b.sh, ease),
    shadowOpacity: lerp(a.sh > 1 ? 0.28 : 0.18, b.sh > 1 ? 0.28 : 0.18, ease),
    dustOpacity: lerp(a.dust, b.dust, ease),
  };
}

export function sparkMotionAt(timeSec: number): SpartSparkMotion {
  const hopPeriod = 0.72;
  const phase = (timeSec % hopPeriod) / hopPeriod;
  const hop = sampleHop(phase);

  const blinkP = (timeSec % 4.8) / 4.8;
  let eyeScaleY = 1;
  if (blinkP > 0.88 && blinkP < 0.92) {
    eyeScaleY =
      blinkP < 0.9
        ? 1 - ((blinkP - 0.88) / 0.02) * 0.85
        : 0.15 + ((blinkP - 0.9) / 0.02) * 0.85;
  }

  const apex = phase > 0.25 && phase < 0.55 ? 1 : 0;
  return {
    ...hop,
    sunRotate: apex * Math.sin(phase * Math.PI * 4) * 8,
    sunScale: 1 + apex * 0.08,
    eyeScaleY,
    auraScale: 0.94 + Math.sin(phase * Math.PI * 2) * 0.06,
    auraOpacity: 0.32 + Math.sin(phase * Math.PI * 2) * 0.12,
  };
}

export function buildSpartSparkSvg(
  motion: SpartSparkMotion = {},
  opts: { size?: number; title?: string; animated?: boolean; uid?: string } = {}
) {
  const size = opts.size ?? 100;
  const title = opts.title;
  const animated = opts.animated ?? false;
  const uid = opts.uid ?? "spark";

  const hopY = motion.hopY ?? 0;
  const sx = motion.bodyScaleX ?? 1;
  const sy = motion.bodyScaleY ?? 1;
  const shX = motion.shadowScaleX ?? 1;
  const shOp = motion.shadowOpacity ?? 0.22;
  const dustOp = motion.dustOpacity ?? 0;
  const sunRot = motion.sunRotate ?? 0;
  const sunScale = motion.sunScale ?? 1;
  const auraScale = motion.auraScale ?? 1;
  const auraOpacity = motion.auraOpacity ?? 0.4;

  const auraR = animated ? 37 : 37 * auraScale;
  const rootAttrs = animated ? "" : ` transform="translate(0 ${hopY.toFixed(2)})"`;
  const bodyAttrs = animated
    ? ` class="spart-spark-body"`
    : ` transform="translate(50 50) scale(${(sx * 1).toFixed(4)} ${sy.toFixed(4)}) translate(-50 -50)"`;
  const eyesAttrs = animated
    ? ` class="spart-spark-eyes"`
    : ` transform="translate(50 52) scale(1 ${(motion.eyeScaleY ?? 1).toFixed(3)}) translate(-50 -52)"`;
  const sunAttrs = animated
    ? ` class="spart-spark-sun"`
    : ` transform="translate(50 18) rotate(${sunRot.toFixed(2)}) scale(${sunScale.toFixed(3)}) translate(-50 -18)"`;
  const shadowAttrs = animated
    ? ` class="spart-spark-shadow"`
    : ` transform="translate(50 79) scale(${shX.toFixed(3)} 1) translate(-50 -79)" opacity="${shOp.toFixed(3)}"`;
  const dustAttrs = animated ? ` class="spart-spark-dust"` : ` opacity="${dustOp.toFixed(3)}"`;
  const auraOp = animated ? 0.4 : auraOpacity;

  const a11yAttrs = title
    ? `role="img" aria-label="${title}"`
    : `role="presentation" aria-hidden="true"`;
  const titleEl = title ? `\n  <title>${title}</title>` : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" ${a11yAttrs} class="spart-spark-svg h-full w-full overflow-visible">${titleEl}
  <defs>
    <radialGradient id="${uid}-body" cx="40%" cy="35%" r="68%">
      <stop offset="0%" stop-color="${YELLOW}"/>
      <stop offset="30%" stop-color="${ORANGE_LIGHT}"/>
      <stop offset="65%" stop-color="${ORANGE}"/>
      <stop offset="100%" stop-color="${ORANGE_DEEP}"/>
    </radialGradient>
    <radialGradient id="${uid}-halo" cx="50%" cy="50%" r="52%">
      <stop offset="0%" stop-color="#ffc94a" stop-opacity="0.45"/>
      <stop offset="55%" stop-color="${ORANGE}" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="${ORANGE}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${uid}-cheek" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffe0b8" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="${ORANGE}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="50" cy="50" r="${auraR.toFixed(2)}" fill="url(#${uid}-halo)" opacity="${auraOp.toFixed(3)}" class="spart-spark-aura-inner"/>
  <ellipse cx="50" cy="79" rx="16" ry="3" fill="${ORANGE}"${shadowAttrs}/>
  <g${dustAttrs}>
    <circle cx="42" cy="78" r="1.6" fill="#ffc94a"/>
    <circle cx="58" cy="78" r="1.4" fill="#ffb347"/>
    <circle cx="50" cy="80" r="1.2" fill="${ORANGE}"/>
  </g>
  <g${rootAttrs}>
    <g${bodyAttrs}>
      <circle cx="50" cy="50" r="24" fill="url(#${uid}-body)"/>
      <circle cx="50" cy="50" r="24" fill="none" stroke="#ffcc66" stroke-width="0.8" opacity="0.7"/>
      <ellipse cx="39" cy="39" rx="9" ry="5.5" fill="#fff8dc" opacity="0.65"/>
      <ellipse cx="37" cy="37" rx="3.5" ry="2" fill="#ffffff" opacity="0.9"/>
      <circle cx="50" cy="53" r="13" fill="url(#${uid}-cheek)"/>
      <g${eyesAttrs} fill="#2d1a08">
        <ellipse cx="44" cy="52" rx="2.4" ry="3"/>
        <ellipse cx="56" cy="52" rx="2.4" ry="3"/>
        <circle cx="45" cy="51" r="1" fill="#ffffff"/>
        <circle cx="57" cy="51" r="1" fill="#ffffff"/>
      </g>
      <path d="M43.5 57.5 Q50 61 56.5 57.5" fill="none" stroke="#2d1a08" stroke-width="1.7" stroke-linecap="round"/>
      <circle cx="39" cy="55" r="2.2" fill="#ff9a6b" opacity="0.5"/>
      <circle cx="61" cy="55" r="2.2" fill="#ff9a6b" opacity="0.5"/>
      <g stroke="#ffc94a" stroke-width="1.1" stroke-linecap="round" opacity="0.85">
        <line x1="50" y1="6" x2="50" y2="11"/>
        <line x1="50" y1="6" x2="46" y2="9" opacity="0.7"/>
        <line x1="50" y1="6" x2="54" y2="9" opacity="0.7"/>
      </g>
      <g${sunAttrs}>
        <circle cx="50" cy="18" r="6.5" fill="${SUN}" stroke="${ORANGE}" stroke-width="0.7"/>
        <circle cx="50" cy="18" r="3.5" fill="#fff8dc" opacity="0.85"/>
      </g>
    </g>
  </g>
</svg>`;
}
