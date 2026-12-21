"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";

// 홈 전체 화면 눈 내림 + 표시된 UI 윗면에 눈 쌓기 (캔버스).
// 카페24 스킨(deartintsanta skin15)의 snowfall.js를 옮긴 것이고, 원 참고는 norybrand.com의 nory-christmas.js.
// 눈송이 수십 개를 매 프레임 물리 계산해야 해서 요소 단위 motion 애니메이션 대신 캔버스 한 장에 그린다.
// motion은 캔버스 전체의 등장 페이드에만 쓴다.
//
// 눈이 쌓일 표면은 선택자 나열 대신 컴포넌트가 직접 표시한다.
// - data-snow-surface: 표면 루트. 다른 요소에 가려졌는지 판정하는 기준이다
// - data-snow-shape(선택): 루트 안에서 실제 윗면 모양을 가진 요소. 없으면 루트 자체를 쓴다
//   (예: 플로팅 바는 주황 알약 배경만 따로 커지므로 그 배경의 위치·크기를 따라가야 한다)
// - data-snow-glyphs: 박스 윗변 대신 안쪽 글자들의 윗 윤곽에 쌓는다(마감 CTA 워드마크).
//   글자마다 윗면 모양(둥근 G·O·S, 평평한 E·P, 가는 I·F, 갈라진 X)이 달라 박스나 모양 힌트로는 흉내 낼 수
//   없어서, 같은 폰트로 오프스크린 캔버스에 글자를 그려 열마다 가장 위 잉크 위치를 잰다. 위에서 처음 닿는
//   잉크만 보므로 글자 안 구멍(G·O·P)은 자연히 빠지고, 요소가 잘라낸(overflow) 아래쪽은 재지 않는다

const SPRITE_SIZE = 40;
const CRYSTAL_SIZE = 80;
// 고해상도 화면에서 캔버스 픽셀 수가 지나치게 커지지 않도록 제한
const MAX_DPR = 1.65;
// 탭 복귀·끊김 뒤 한 프레임에 눈송이가 크게 순간이동하지 않게 막는다
const MAX_FRAME_DT = 0.05;

const SURFACE_SELECTOR = "[data-snow-surface]";
const SHAPE_SELECTOR = "[data-snow-shape]";
const SURFACE_MIN_WIDTH = 24;
const SURFACE_MIN_HEIGHT = 14;
// 플로팅 바가 마감 CTA 크기로 커지는 동안에도 따라가도록 넉넉히 둔다
const SURFACE_MAX_WIDTH = 1280;
const SURFACE_MAX_COUNT = 20;
// 표면 목록(등장·퇴장·가림 여부)은 이 간격으로 다시 모으고, 위치는 매 프레임 갱신한다
const SURFACE_SCAN_MS = 250;
const BIN_WIDTH = 6;
// 눈 더미가 처음부터 가진 높이 (최대 높이 대비)
const INITIAL_DEPTH = 0.75;
// 표면이 이보다 투명하면(퇴장 중) 눈이 내려앉지 않고 지나간다
const LAND_MIN_ALPHA = 0.5;

// 글자 윤곽 표면은 개수·너비 제한이 있는 박스 표면과 따로 모은다(화면 폭 전체를 쓰는 워드마크라
// SURFACE_MAX_WIDTH에 걸리고, 열 수가 많아 bins 상한 110도 맞지 않는다)
const GLYPH_SELECTOR = "[data-snow-glyphs]";
// 눈 더미 최대 높이(글자 크기 대비). 365px 글자에서 약 12px — 박스 표면 최대(12px)와 비슷한 실제 두께
const GLYPH_DEPTH_RATIO = 0.032;
// 이웃 열과 이 기울기(약 63°)보다 가파르게 끊기면 다른 면으로 보고 눈 더미를 나눈다
const GLYPH_MAX_SLOPE = 2;
// 가림 판정을 열마다 하면 비싸서 이 간격(px)마다 한 번 보고 그 구간에 같은 결과를 쓴다
const GLYPH_OCCLUSION_STEP = 24;
// 쌓일 수 있는 양이 이보다 적은 가파른 곳에서는 눈송이가 내려앉지 않고 글자 앞을 지나간다
const GLYPH_LAND_MIN = 0.12;

// 스크롤이 이 시간 동안 없으면 멈춘 것으로 보고, 숨겼던 눈 더미를 이 시간(초)에 걸쳐 되돌린다
const SCROLL_SETTLE_MS = 140;
const CAP_FADE_IN_SEC = 0.25;

const MOBILE_QUERY = "(max-width: 768px)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

// 첫 프레임에 눈송이가 한꺼번에 나타나는 느낌을 줄이려고 캔버스를 짧게 페이드인한다
const CANVAS_FADE_TRANSITION = { duration: 0.4, ease: "easeOut" } as const;

interface Flake {
  x: number;
  y: number;
  radius: number;
  near: boolean;
  crystal: boolean;
  vy: number;
  sway: number;
  phase: number;
  freq: number;
  opacity: number;
  angle: number;
  spin: number;
}

interface Bank {
  bins: Float32Array;
  drift: Float32Array;
  maximum: number;
  // 열마다 다른 최대 높이(글자 윤곽 표면). 없으면 모든 열이 maximum까지 쌓인다
  limits?: Float32Array;
}

// 워드마크 윗 윤곽. tops는 요소 기준 열별 최상단 잉크 y(px), 보이는 잉크가 없는 열(글자 사이 틈,
// 잘려서 안 보이는 부분)은 NaN
interface GlyphProfile {
  width: number;
  height: number;
  column: number;
  fontSize: number;
  tops: Float32Array;
  version: number;
}

interface GlyphSurface {
  root: Element;
  profile: GlyphProfile;
  bank: Bank;
  // 다른 요소(플로팅 버튼 등)에 가려지지 않은 열이면 1
  open: Uint8Array;
  left: number;
  top: number;
  alpha: number;
}

interface Surface {
  root: Element;
  shape: Element;
  bank: Bank;
  left: number;
  top: number;
  width: number;
  height: number;
  radius: number;
  alpha: number;
}

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(value, high));
const random = (min: number, max: number) => min + Math.random() * (max - min);

function createSpriteCanvas(size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

// 흰 배경에서도 보이도록 흰 코어 + 청회색 헤일로
function createFlakeSprite(near: boolean) {
  const canvas = createSpriteCanvas(SPRITE_SIZE);
  const ink = canvas.getContext("2d");
  if (!ink) return canvas;
  const half = SPRITE_SIZE / 2;
  const halo = ink.createRadialGradient(half, half, 1, half, half, half - 1);
  halo.addColorStop(0, "#fff");
  halo.addColorStop(near ? 0.28 : 0.42, "rgba(243, 251, 255, 0.94)");
  halo.addColorStop(0.66, "rgba(160, 196, 218, 0.45)");
  halo.addColorStop(1, "rgba(130, 170, 195, 0)");
  ink.fillStyle = halo;
  ink.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  return canvas;
}

// 6방향 결정 모양 눈송이
function createCrystalSprite() {
  const canvas = createSpriteCanvas(CRYSTAL_SIZE);
  const ink = canvas.getContext("2d");
  if (!ink) return canvas;
  ink.translate(CRYSTAL_SIZE / 2, CRYSTAL_SIZE / 2);
  ink.lineCap = "round";
  ink.lineJoin = "round";
  ink.beginPath();
  for (let spoke = 0; spoke < 6; spoke += 1) {
    ink.rotate(Math.PI / 3);
    ink.moveTo(0, 0);
    ink.lineTo(0, -30);
    ink.moveTo(-9, -24);
    ink.lineTo(0, -16);
    ink.lineTo(9, -24);
    ink.moveTo(-6, -13);
    ink.lineTo(0, -8);
    ink.lineTo(6, -13);
  }
  ink.lineWidth = 5;
  ink.strokeStyle = "rgba(114, 155, 185, 0.47)";
  ink.stroke();
  ink.lineWidth = 2.6;
  ink.strokeStyle = "#fafdff";
  ink.stroke();
  return canvas;
}

// 화면에 보이는 윗변 모서리 반지름. computed 값은 transform 전 크기 기준이고 가로/세로 반지름이 다를 수
// 있어(플로팅 바가 비균일 스케일로 커지며 borderRadius도 매 프레임 바뀜), 각 축 스케일을 곱해 작은 쪽을 쓴다
function readRadius(element: Element, rect: DOMRect) {
  const [rawX = "0", rawY = rawX] = window.getComputedStyle(element).borderTopLeftRadius.split(" ");
  const baseWidth = element instanceof HTMLElement ? element.offsetWidth || rect.width : rect.width;
  const baseHeight =
    element instanceof HTMLElement ? element.offsetHeight || rect.height : rect.height;
  const toPx = (value: string, base: number) => {
    const radius = parseFloat(value) || 0;
    return value.includes("%") ? (base * radius) / 100 : radius;
  };
  const radiusX = Math.min(toPx(rawX, baseWidth), baseWidth / 2) * (rect.width / baseWidth);
  const radiusY = Math.min(toPx(rawY, baseHeight), baseHeight / 2) * (rect.height / baseHeight);
  return clamp(Math.min(radiusX, radiusY), 0, Math.min(rect.width, rect.height) / 2);
}

// 퇴장 모션(조상 요소의 opacity 페이드)을 따라 눈 더미도 함께 옅어지게 조상까지 곱한 실제 불투명도
function readEffectiveAlpha(element: Element) {
  let alpha = 1;
  let node: Element | null = element;
  while (node && node !== document.body && alpha > 0) {
    const style = window.getComputedStyle(node);
    if (style.visibility === "hidden" || style.display === "none") return 0;
    alpha *= parseFloat(style.opacity) || 0;
    node = node.parentElement;
  }
  return alpha;
}

// 둥근 모서리를 따라 내려가는 윗면 곡선: x 위치에서 윗면이 top보다 얼마나 아래인가
function lipAt(surface: Surface, x: number) {
  const { radius, width } = surface;
  if (!radius) return 0;
  const distance = Math.max(0, radius - Math.min(x, width - x));
  return radius - Math.sqrt(Math.max(0, radius * radius - distance * distance));
}

function createBank(width: number, height: number): Bank {
  const count = clamp(Math.ceil(width / BIN_WIDTH), 5, 110);
  const drift = new Float32Array(count);
  for (let i = 0; i < count; i += 1) drift[i] = 0.65 + 0.35 * Math.pow(Math.sin(i * 1.35), 2);
  const maximum = clamp(height * 0.22, 4, 12);
  // 처음부터 어느 정도 쌓인 상태로 시작한다 (이후 내리는 눈이 최대 높이까지 더 쌓는다)
  const bins = new Float32Array(count);
  for (let i = 0; i < count; i += 1) bins[i] = maximum * INITIAL_DEPTH * drift[i];
  return { bins, drift, maximum };
}

function addSnow(bank: Bank, fraction: number, mass: number) {
  const { bins, maximum, drift } = bank;
  const center = clamp(Math.floor(fraction * bins.length), 0, bins.length - 1);
  for (let offset = -2; offset <= 2; offset += 1) {
    const index = center + offset;
    if (index >= 0 && index < bins.length) {
      const limit = bank.limits ? bank.limits[index] : maximum;
      bins[index] = Math.min(limit, bins[index] + (mass * drift[index]) / (1 + offset * offset));
    }
  }
}

// 두 열이 같은 윗면으로 이어지는가 (사이가 가파르게 끊기면 다른 면)
function glyphConnected(profile: GlyphProfile, a: number, b: number) {
  const { tops, column } = profile;
  if (a < 0 || b >= tops.length) return false;
  const from = tops[a];
  const to = tops[b];
  return (
    Number.isFinite(from) && Number.isFinite(to) && Math.abs(to - from) <= column * GLYPH_MAX_SLOPE
  );
}

// 같은 폰트·같은 글자 위치로 오프스크린 캔버스에 그려 열별 최상단 잉크를 잰다.
// 글자 위치는 Range로 한 글자씩 실제 DOM 좌표를 받아 커닝·자간이 그대로 반영된다.
// 캔버스 크기를 요소의 보이는 박스로 잡아 overflow로 잘린 아래쪽은 처음부터 재지 않는다
function sampleGlyphProfile(root: Element, version: number): GlyphProfile | null {
  const box = root.getBoundingClientRect();
  const width = Math.round(box.width);
  const height = Math.round(box.height);
  if (width < 1 || height < 2) return null;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ink = canvas.getContext("2d", { willReadFrequently: true });
  if (!ink) return null;
  ink.fillStyle = "#000";
  ink.textBaseline = "alphabetic";

  let fontSize = 0;
  const range = document.createRange();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent ?? "";
    const parent = node.parentElement;
    if (!parent) continue;
    const style = window.getComputedStyle(parent);
    ink.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    fontSize = Math.max(fontSize, parseFloat(style.fontSize) || 0);
    for (let i = 0; i < text.length; i += 1) {
      const char = text[i];
      if (!char.trim()) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const rect = range.getBoundingClientRect();
      // 인라인 글자 박스의 윗변 = 기준선 - 폰트 ascent 이므로 같은 값으로 기준선을 되찾는다
      const ascent = ink.measureText(char).fontBoundingBoxAscent;
      ink.fillText(char, rect.left - box.left, rect.top - box.top + ascent);
    }
  }
  if (!fontSize) return null;

  const pixels = ink.getImageData(0, 0, width, height).data;
  // 글자 크기에 비례한 열 폭: 데스크톱 4px, 모바일(글자 약 74px) 2px
  const column = clamp(Math.round(fontSize / 90), 2, 4);
  const count = Math.ceil(width / column);
  const tops = new Float32Array(count).fill(NaN);
  for (let c = 0; c < count; c += 1) {
    const x = Math.min(width - 1, Math.floor((c + 0.5) * column));
    // 맨 아랫줄에서야 처음 닿는 잉크는 잘린 경계라 윗면으로 보지 않는다
    for (let y = 0; y < height - 1; y += 1) {
      if (pixels[(y * width + x) * 4 + 3] > 127) {
        tops[c] = y;
        break;
      }
    }
  }
  return { width, height, column, fontSize, tops, version };
}

// 열마다 쌓일 수 있는 최대 높이를 정한다. 기울기가 가파를수록 적게(둥근 윗면은 꼭대기에만 두껍고
// 가장자리로 갈수록 얇아진다), 윗면이 끝나는 모서리 쪽은 둔덕처럼 줄어들게 한다
function createGlyphBank(profile: GlyphProfile): Bank {
  const { tops, column, fontSize } = profile;
  const count = tops.length;
  const maximum = clamp(fontSize * GLYPH_DEPTH_RATIO, 3, 13);

  const flatness = new Float32Array(count);
  for (let i = 0; i < count; i += 1) {
    const linkLeft = glyphConnected(profile, i - 1, i);
    const linkRight = glyphConnected(profile, i, i + 1);
    // 양옆이 모두 끊긴 한 열짜리 면은 가파른 옆면의 한 조각이라 쌓지 않는다
    if (!linkLeft && !linkRight) continue;
    const leftTop = linkLeft ? tops[i - 1] : tops[i];
    const rightTop = linkRight ? tops[i + 1] : tops[i];
    const slope = Math.abs(rightTop - leftTop) / (column * (Number(linkLeft) + Number(linkRight)));
    // cos(경사각): 수평 1, 60° 이상이면 0
    flatness[i] = clamp((1 / Math.sqrt(1 + slope * slope) - 0.5) / 0.5, 0, 1);
  }

  const limits = new Float32Array(count);
  const taperSpan = maximum * 1.5;
  let start = 0;
  while (start < count) {
    if (!Number.isFinite(tops[start])) {
      start += 1;
      continue;
    }
    let end = start;
    while (glyphConnected(profile, end, end + 1)) end += 1;
    for (let i = start; i <= end; i += 1) {
      // 계단처럼 튀지 않게 같은 면 안에서 이웃과 평균
      const near = [i - 1, i, i + 1].filter((j) => j >= start && j <= end);
      const smooth = near.reduce((sum, j) => sum + flatness[j], 0) / near.length;
      const edge = (Math.min(i - start, end - i) + 0.5) * column;
      limits[i] = maximum * smooth * Math.sqrt(clamp(edge / taperSpan, 0, 1));
    }
    start = end + 1;
  }

  const drift = new Float32Array(count);
  // 열 폭이 좁아(2~4px) 박스 표면과 같은 주기를 쓰면 톱니처럼 보여서, 완만한 굴곡만 준다
  for (let i = 0; i < count; i += 1) drift[i] = 0.78 + 0.22 * Math.pow(Math.sin(i * 0.17), 2);
  const bins = new Float32Array(count);
  for (let i = 0; i < count; i += 1) bins[i] = limits[i] * INITIAL_DEPTH * drift[i];
  return { bins, drift, maximum, limits };
}

// 글자 윗면마다 눈 더미를 그린다. 가려진 열·쌓일 수 없는 열에서 끊고, 아랫변은 글자 윤곽을 따른다.
// 윤곽선은 윗변(눈 표면)에만 그어 눈이 없는 글자 윗면에 선이 남지 않게 한다
function paintGlyphCaps(ink: CanvasRenderingContext2D, surface: GlyphSurface) {
  const { bank, profile, open, left, top, alpha } = surface;
  const { bins, maximum } = bank;
  const limits = bank.limits;
  const { tops, column } = profile;
  if (alpha <= 0.01 || !limits) return;

  const count = tops.length;
  // 쌓일 양이 아주 적은 가파른 옆면까지 그리면 윤곽선이 글자 테두리처럼 흘러내려 보여서 뺀다
  const isCap = (i: number) => open[i] === 1 && limits[i] >= maximum * GLYPH_LAND_MIN;
  const fill = new Path2D();
  const crest = new Path2D();
  let highest = Infinity;
  let painted = false;

  let start = 0;
  while (start < count) {
    if (!isCap(start)) {
      start += 1;
      continue;
    }
    let end = start;
    while (end + 1 < count && isCap(end + 1) && glyphConnected(profile, end, end + 1)) end += 1;
    let deepest = 0;
    for (let i = start; i <= end; i += 1) deepest = Math.max(deepest, bins[i]);
    if (deepest > 0.2) {
      painted = true;
      const startX = left + start * column;
      let priorX = startX;
      let priorY = top + tops[start];
      fill.moveTo(priorX, priorY);
      crest.moveTo(priorX, priorY);
      for (let i = start; i <= end; i += 1) {
        // 눈송이 하나가 좁은 열 몇 개에만 더해져 생기는 오돌토돌함을 그릴 때만 고르게 편다
        let sum = 0;
        let taps = 0;
        for (let j = Math.max(start, i - 2); j <= Math.min(end, i + 2); j += 1) {
          sum += bins[j];
          taps += 1;
        }
        const x = left + (i + 0.5) * column;
        const y = top + tops[i] - Math.min(sum / taps, limits[i]);
        highest = Math.min(highest, y);
        const midX = (priorX + x) / 2;
        const midY = (priorY + y) / 2;
        fill.quadraticCurveTo(priorX, priorY, midX, midY);
        crest.quadraticCurveTo(priorX, priorY, midX, midY);
        priorX = x;
        priorY = y;
      }
      const endX = left + (end + 1) * column;
      const endY = top + tops[end];
      fill.quadraticCurveTo(priorX, priorY, endX, endY);
      crest.quadraticCurveTo(priorX, priorY, endX, endY);
      for (let i = end; i >= start; i -= 1) {
        fill.lineTo(left + (i + 0.5) * column, top + tops[i] + 0.8);
      }
      fill.lineTo(startX, top + tops[start] + 0.8);
      fill.closePath();
    }
    start = end + 1;
  }
  if (!painted) return;

  ink.globalAlpha = alpha;
  const tint = ink.createLinearGradient(0, highest, 0, highest + maximum + 4);
  tint.addColorStop(0, "#fff");
  tint.addColorStop(0.7, "rgba(249, 253, 255, 0.94)");
  tint.addColorStop(1, "rgba(214, 233, 245, 0.66)");
  ink.fillStyle = tint;
  ink.shadowColor = "rgba(92, 129, 152, 0.35)";
  ink.shadowBlur = 3;
  ink.fill(fill);
  ink.shadowBlur = 0;
  ink.lineWidth = 0.8;
  ink.strokeStyle = "rgba(120, 155, 180, 0.5)";
  ink.stroke(crest);
  ink.globalAlpha = 1;
}

// 윗면 전체의 눈 더미를 하나의 덩어리로 그린다
function paintSnowCap(ink: CanvasRenderingContext2D, surface: Surface) {
  const { bank, left, top, width, alpha } = surface;
  const { bins, maximum } = bank;
  if (alpha <= 0.01 || !bins.some((depth) => depth > 0.2)) return;

  const last = bins.length - 1;
  const stepX = width / last;
  const localX = (index: number) => index * stepX;
  const edgeY = (index: number) => top + lipAt(surface, localX(index));
  // 양 끝은 표면 모서리에서 0으로 줄어들어 눈이 바깥으로 삐져나오지 않는다
  const crestY = (index: number) =>
    edgeY(index) - bins[index] * Math.pow(Math.sin((Math.PI * index) / last), 0.85);

  ink.globalAlpha = alpha;
  ink.beginPath();
  let prior = crestY(0);
  ink.moveTo(left, prior);
  for (let i = 1; i <= last; i += 1) {
    const y = crestY(i);
    ink.quadraticCurveTo(
      left + localX(i - 1),
      prior,
      left + (localX(i - 1) + localX(i)) / 2,
      (prior + y) / 2,
    );
    prior = y;
  }
  ink.lineTo(left + width, edgeY(last));
  for (let i = last - 1; i >= 0; i -= 1) ink.lineTo(left + localX(i), edgeY(i) + 0.8);
  ink.closePath();

  const tint = ink.createLinearGradient(0, top - maximum, 0, top + 4);
  tint.addColorStop(0, "#fff");
  tint.addColorStop(0.7, "rgba(249, 253, 255, 0.94)");
  tint.addColorStop(1, "rgba(214, 233, 245, 0.66)");
  ink.fillStyle = tint;
  ink.shadowColor = "rgba(92, 129, 152, 0.35)";
  ink.shadowBlur = 3;
  ink.fill();
  ink.shadowBlur = 0;
  // 흰 배경에서도 눈의 윤곽이 보이도록 얇은 청회색 선
  ink.lineWidth = 0.8;
  ink.strokeStyle = "rgba(120, 155, 180, 0.5)";
  ink.stroke();
  ink.globalAlpha = 1;
}

export function SnowEffect() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ink = canvas?.getContext("2d");
    if (!canvas || !ink) return;

    const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);
    const mobile = window.matchMedia(MOBILE_QUERY);
    const sprites = [createFlakeSprite(false), createFlakeSprite(true)];
    const crystalSprite = createCrystalSprite();

    const flakes: Flake[] = [];
    // 표면 요소가 잠시 화면 밖에 나갔다 돌아와도 쌓인 눈을 유지한다
    const banks = new WeakMap<Element, Bank>();
    let surfaces: Surface[] = [];
    const glyphBanks = new WeakMap<Element, { profile: GlyphProfile; bank: Bank }>();
    let glyphSurfaces: GlyphSurface[] = [];
    // 웹폰트가 늦게 오면 대체 폰트 모양으로 잰 윤곽이 남으므로, 폰트 로드 전에는 재지 않고
    // 로드가 끝날 때마다 버전을 올려 다시 잰다
    let fontsReady = false;
    let glyphVersion = 0;
    let disposed = false;
    let snowing = !reducedMotion.matches;
    let width = 0;
    let height = 0;
    let ratio = 1;
    let frameId = 0;
    let resizeFrame = 0;
    let lastFrame = 0;
    let lastScan = -SURFACE_SCAN_MS;
    // 스크롤 중에는 눈 더미를 숨기고(capFade 0), 멈추면 서서히 되돌린다
    let lastScrollAt = -SCROLL_SETTLE_MS;
    let capFade = 1;
    let time = 0;

    const addFlake = (crystal: boolean) => {
      const near = !crystal && Math.random() < 0.28;
      const radius = crystal ? random(7, 11) : near ? random(2.6, 4.4) : random(1.1, 2.4);
      flakes.push({
        x: random(0, width),
        y: random(0, height),
        radius,
        near,
        crystal,
        vy: crystal ? random(28, 44) : near ? random(60, 95) : random(28, 55),
        sway: random(8, 26) * (near ? 1.2 : 0.8),
        phase: random(0, Math.PI * 2),
        freq: random(0.5, 1.3),
        opacity: near || crystal ? random(0.75, 1) : random(0.4, 0.8),
        angle: random(0, Math.PI * 2),
        spin: random(-0.6, 0.6),
      });
    };

    // 모바일은 화면당 눈송이를 줄여 프레임 부담을 낮춘다
    const targetCount = () => clamp(Math.round(width / (mobile.matches ? 14 : 10)), 36, 110);
    const targetCrystals = () => (mobile.matches ? 2 : 4);

    // 화면 크기 변화에 맞춰 눈송이 수를 보정
    const fillFlakes = () => {
      const crystals = flakes.filter((flake) => flake.crystal).length;
      for (let i = crystals; i < targetCrystals(); i += 1) addFlake(true);
      const plain = flakes.length - flakes.filter((flake) => flake.crystal).length;
      for (let i = plain; i < targetCount(); i += 1) addFlake(false);
      let excess = plain - targetCount();
      for (let i = flakes.length - 1; i >= 0 && excess > 0; i -= 1) {
        if (!flakes[i].crystal) {
          flakes.splice(i, 1);
          excess -= 1;
        }
      }
    };

    const clearCanvas = () => {
      ink.setTransform(1, 0, 0, 1, 0, 0);
      ink.clearRect(0, 0, canvas.width, canvas.height);
    };

    const resize = () => {
      resizeFrame = 0;
      ratio = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      width = document.documentElement.clientWidth || window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      fillFlakes();
    };

    const scheduleResize = () => {
      if (!resizeFrame) resizeFrame = window.requestAnimationFrame(resize);
    };

    // 표면이 다른 요소(모달·카드 등)에 가려져 있으면 눈을 쌓지 않는다.
    // 캔버스는 pointer-events-none이라 elementFromPoint에 잡히지 않는다
    // 눈이 쌓이는 건 윗변뿐이라 윗변(둥근 모서리 곡선 안쪽) 세 점만 본다. 아래쪽 일부만 가려진 표면
    // (모바일에서 상담 카드가 마감 CTA 카드의 아래 절반을 덮는 경우)도 보이는 윗변에는 눈이 쌓인다.
    // 모달·딤처럼 화면 전체를 덮는 요소는 윗변도 덮으므로 그대로 걸러진다
    const isTopmost = (surface: Surface) => {
      const points: Array<[number, number]> = [0.25, 0.5, 0.75].map((ratio) => {
        const local = surface.width * ratio;
        return [surface.left + local, surface.top + lipAt(surface, local) + 3];
      });
      return points.every(([x, y]) => {
        const hit = document.elementFromPoint(x, y);
        return hit !== null && surface.root.contains(hit);
      });
    };

    // 화면에 보이는 표면을 다시 모은다 (SURFACE_SCAN_MS마다)
    const scanSurfaces = () => {
      const found: Surface[] = [];
      const roots = document.querySelectorAll(SURFACE_SELECTOR);
      for (let i = 0; i < roots.length && found.length < SURFACE_MAX_COUNT; i += 1) {
        const root = roots[i];
        const shape = root.querySelector(SHAPE_SELECTOR) ?? root;
        const rect = shape.getBoundingClientRect();
        if (
          rect.width < SURFACE_MIN_WIDTH ||
          rect.height < SURFACE_MIN_HEIGHT ||
          rect.width > SURFACE_MAX_WIDTH
        ) {
          continue;
        }
        if (rect.top < 2 || rect.top > height - 4 || rect.left < 0 || rect.right > width) continue;
        const alpha = readEffectiveAlpha(shape);
        if (alpha <= 0.01) continue;

        let bank = banks.get(shape);
        if (!bank) {
          bank = createBank(rect.width, rect.height);
          banks.set(shape, bank);
        }
        const surface: Surface = {
          root,
          shape,
          bank,
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
          radius: readRadius(shape, rect),
          alpha,
        };
        if (isTopmost(surface)) found.push(surface);
      }
      surfaces = found;
      scanGlyphs();
    };

    // 화면에 걸친 글자 윤곽 표면을 다시 모으고, 열별 가림 여부를 갱신한다.
    // 윤곽은 요소 크기·폰트가 바뀔 때만 다시 잰다(쌓인 눈은 그때만 초기화)
    const scanGlyphs = () => {
      const found: GlyphSurface[] = [];
      if (fontsReady) {
        document.querySelectorAll(GLYPH_SELECTOR).forEach((root) => {
          const rect = root.getBoundingClientRect();
          if (rect.bottom <= 0 || rect.top >= height || rect.width < 1) return;
          const alpha = readEffectiveAlpha(root);
          if (alpha <= 0.01) return;

          let entry = glyphBanks.get(root);
          if (
            !entry ||
            entry.profile.version !== glyphVersion ||
            entry.profile.width !== Math.round(rect.width) ||
            entry.profile.height !== Math.round(rect.height)
          ) {
            const profile = sampleGlyphProfile(root, glyphVersion);
            if (!profile) return;
            entry = { profile, bank: createGlyphBank(profile) };
            glyphBanks.set(root, entry);
          }

          const { tops, column } = entry.profile;
          const open = new Uint8Array(tops.length);
          const stride = Math.max(1, Math.round(GLYPH_OCCLUSION_STEP / column));
          for (let c = 0; c < tops.length; c += stride) {
            const stop = Math.min(tops.length, c + stride);
            let probe = -1;
            for (let k = c; k < stop && probe < 0; k += 1) if (Number.isFinite(tops[k])) probe = k;
            if (probe < 0) continue;
            // 글자 윗면 바로 안쪽 점이 이 워드마크면 그 구간은 보인다
            const x = rect.left + (probe + 0.5) * column;
            const y = rect.top + Math.min(tops[probe] + 3, entry.profile.height - 1);
            if (x < 0 || x >= width || y < 0 || y >= height) continue;
            const hit = document.elementFromPoint(x, y);
            if (hit && root.contains(hit)) open.fill(1, c, stop);
          }

          found.push({
            root,
            profile: entry.profile,
            bank: entry.bank,
            open,
            left: rect.left,
            top: rect.top,
            alpha,
          });
        });
      }
      glyphSurfaces = found;
    };

    // 스크롤을 따라 위치·불투명도만 매 프레임 갱신한다. 크기가 바뀌었거나 사라졌으면 다시 스캔한다
    const syncGlyphs = () => {
      let lost = false;
      glyphSurfaces = glyphSurfaces.filter((surface) => {
        if (!surface.root.isConnected) {
          lost = true;
          return false;
        }
        const rect = surface.root.getBoundingClientRect();
        surface.left = rect.left;
        surface.top = rect.top;
        surface.alpha = readEffectiveAlpha(surface.root);
        if (
          Math.round(rect.width) !== surface.profile.width ||
          Math.round(rect.height) !== surface.profile.height
        ) {
          lost = true;
        }
        return true;
      });
      return lost;
    };

    // 스크롤·등장/퇴장 모션을 따라가도록 위치와 불투명도만 매 프레임 갱신한다.
    // 언마운트된 표면(팝업 닫힘 등)은 다음 스캔을 기다리지 않고 바로 뺀다.
    // 표면이 사라지거나 순간 투명해지면 true를 돌려 즉시 다시 스캔하게 한다. 플로팅 바가 마감 CTA 바와
    // 한 프레임에 교대할 때 다음 스캔(최대 250ms)까지 눈 더미가 비는 깜빡임을 막는다(측정: 약 75~150ms 공백)
    const syncSurfaces = () => {
      const before = surfaces.length;
      surfaces = surfaces.filter((surface) => surface.shape.isConnected);
      let lost = surfaces.length !== before;
      surfaces.forEach((surface) => {
        const rect = surface.shape.getBoundingClientRect();
        surface.left = rect.left;
        surface.top = rect.top;
        surface.width = rect.width;
        surface.height = rect.height;
        surface.radius = readRadius(surface.shape, rect);
        const alpha = readEffectiveAlpha(surface.shape);
        if (alpha <= 0.01 && surface.alpha > 0.01) lost = true;
        surface.alpha = alpha;
      });
      return lost;
    };

    // 눈송이가 표면(쌓인 눈 포함) 윗면에 닿으면 흡수하고 눈을 더한다
    const landOnSurface = (flake: Flake, previousY: number) => {
      for (const surface of surfaces) {
        const local = flake.x - surface.left;
        if (surface.alpha < LAND_MIN_ALPHA || surface.width < 1) continue;
        if (local <= 0 || local >= surface.width) continue;
        const { bins } = surface.bank;
        const index = clamp(Math.floor((local / surface.width) * bins.length), 0, bins.length - 1);
        const surfaceY = surface.top + lipAt(surface, local) - bins[index];
        if (previousY < surfaceY && flake.y >= surfaceY) {
          addSnow(surface.bank, local / surface.width, 0.7 + flake.radius * 0.3);
          return true;
        }
      }
      return false;
    };

    // 글자 윗면에 닿으면 흡수한다. 글자 사이 틈·잘린 부분(NaN)·가파른 옆면은 그대로 지나간다
    const landOnGlyphs = (flake: Flake, previousY: number) => {
      for (const surface of glyphSurfaces) {
        if (surface.alpha < LAND_MIN_ALPHA) continue;
        const { tops, column } = surface.profile;
        const { bins, limits, maximum } = surface.bank;
        const index = Math.floor((flake.x - surface.left) / column);
        if (index < 0 || index >= tops.length || !surface.open[index] || !limits) continue;
        if (limits[index] < maximum * GLYPH_LAND_MIN) continue;
        const surfaceY = surface.top + tops[index] - bins[index];
        if (previousY < surfaceY && flake.y >= surfaceY) {
          addSnow(surface.bank, (index + 0.5) / tops.length, 0.7 + flake.radius * 0.3);
          return true;
        }
      }
      return false;
    };

    const draw = () => {
      ink.setTransform(ratio, 0, 0, ratio, 0, 0);
      ink.clearRect(0, 0, width, height);
      if (capFade > 0.01) {
        surfaces.forEach((surface) =>
          paintSnowCap(ink, { ...surface, alpha: surface.alpha * capFade }),
        );
        glyphSurfaces.forEach((surface) =>
          paintGlyphCaps(ink, { ...surface, alpha: surface.alpha * capFade }),
        );
      }
      flakes.forEach((flake) => {
        ink.globalAlpha = flake.opacity;
        const size = flake.radius * 2;
        if (flake.crystal) {
          ink.save();
          ink.translate(flake.x, flake.y);
          ink.rotate(flake.angle);
          ink.drawImage(crystalSprite, -flake.radius, -flake.radius, size, size);
          ink.restore();
        } else {
          const sprite = sprites[Number(flake.near)];
          ink.drawImage(sprite, flake.x - flake.radius, flake.y - flake.radius, size, size);
        }
      });
      ink.globalAlpha = 1;
    };

    const step = (now: number) => {
      frameId = 0;
      const dt = Math.min((now - lastFrame) / 1000, MAX_FRAME_DT);
      lastFrame = now;
      time += dt;

      // 스크롤이 멈춘 지 SCROLL_SETTLE_MS가 지나면 눈 더미를 서서히 되돌린다
      if (now - lastScrollAt > SCROLL_SETTLE_MS)
        capFade = Math.min(1, capFade + dt / CAP_FADE_IN_SEC);

      // 천천히 바뀌는 바람
      const wind = Math.sin(time * 0.15) * 14 + Math.sin(time * 0.37) * 6;

      // 둘 다 매 프레임 위치를 갱신해야 하므로 단락 평가 없이 각각 호출한다
      const surfaceLost = syncSurfaces();
      const glyphLost = syncGlyphs();
      if (now - lastScan >= SURFACE_SCAN_MS || surfaceLost || glyphLost) {
        lastScan = now;
        scanSurfaces();
      }

      flakes.forEach((flake) => {
        const previousY = flake.y;
        flake.phase += flake.freq * dt;
        flake.x += (Math.sin(flake.phase) * flake.sway + wind) * dt;
        flake.y += flake.vy * dt;
        flake.angle += flake.spin * dt;
        if (flake.x < -20) flake.x = width + 20;
        if (flake.x > width + 20) flake.x = -20;
        if (
          landOnSurface(flake, previousY) ||
          landOnGlyphs(flake, previousY) ||
          flake.y > height + flake.radius * 2
        ) {
          flake.y = -flake.radius * 2;
          flake.x = random(0, width);
        }
      });

      draw();
      queueFrame();
    };

    function queueFrame() {
      if (frameId || !snowing || document.hidden) return;
      frameId = window.requestAnimationFrame(step);
    }

    const stopFrame = () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      frameId = 0;
    };

    // 숨은 탭에서는 루프를 멈추고, 돌아오면 경과 시간을 버리고 이어 간다
    const handleVisibility = () => {
      if (document.hidden) {
        stopFrame();
      } else {
        lastFrame = performance.now();
        queueFrame();
      }
    };

    // 사용 중 "동작 줄이기"를 켜면 즉시 멈추고 지운다(정적 눈 더미도 남기지 않는다)
    const handleReducedMotion = () => {
      snowing = !reducedMotion.matches;
      if (snowing) {
        lastFrame = performance.now();
        lastScan = -SURFACE_SCAN_MS;
        queueFrame();
      } else {
        stopFrame();
        surfaces = [];
        glyphSurfaces = [];
        clearCanvas();
      }
    };

    // 모바일 ↔ 데스크톱 폭이 바뀌면 눈송이 수 기준도 바뀐다
    const handleMobileChange = () => fillFlakes();

    // 폰트 로드가 끝나면 글자 윤곽을 다시 재고 곧바로 스캔한다
    const handleFontsLoaded = () => {
      if (disposed) return;
      fontsReady = true;
      glyphVersion += 1;
      lastScan = -SURFACE_SCAN_MS;
    };
    void document.fonts.ready.then(handleFontsLoaded);
    document.fonts.addEventListener("loadingdone", handleFontsLoaded);

    // 모바일 터치 스크롤은 컴포지터가 알약을 먼저 옮기고 캔버스는 메인 스레드에서 한두 프레임 늦게
    // 따라와서, 눈 더미가 표면에서 순간적으로 어긋나 보인다. 위치를 맞추는 대신 스크롤 중에는 눈 더미를
    // 바로 숨기고(눈송이는 계속 내린다) 멈춘 뒤 제자리에서 다시 나타나게 한다
    const handleScroll = () => {
      lastScrollAt = performance.now();
      // 어긋남은 모바일 컴포지터 스크롤에서만 생기므로 데스크톱은 눈 더미를 그대로 둔다
      if (!mobile.matches || !snowing || document.hidden || capFade === 0) return;
      capFade = 0;
      draw();
    };

    window.addEventListener("resize", scheduleResize);
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);
    reducedMotion.addEventListener("change", handleReducedMotion);
    mobile.addEventListener("change", handleMobileChange);

    resize();
    lastFrame = performance.now();
    queueFrame();

    return () => {
      disposed = true;
      document.fonts.removeEventListener("loadingdone", handleFontsLoaded);
      stopFrame();
      if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
      window.removeEventListener("resize", scheduleResize);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("visibilitychange", handleVisibility);
      reducedMotion.removeEventListener("change", handleReducedMotion);
      mobile.removeEventListener("change", handleMobileChange);
    };
  }, []);

  // z-[35]: 플로팅 바·상담 카드(z-30) 위에 쌓인 눈이 보이고, 쿠키 배너(z-40)·다이얼로그(z-50) 아래에 둔다.
  // pointer-events-none이라 클릭과 표면 가림 판정(elementFromPoint)에 끼어들지 않는다
  return (
    <motion.canvas
      ref={canvasRef}
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={CANVAS_FADE_TRANSITION}
      className="pointer-events-none fixed inset-0 z-[35] h-full w-full"
    />
  );
}
