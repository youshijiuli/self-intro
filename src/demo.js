/* ============================================================
   Live Demo — text-rhythm tool (no deps, pure front-end)
   Three Canvas views of a fixed sample passage in content.js.
   Lazy-loaded by main.js.
   ============================================================ */

import { content } from '../content.js';

const C = {
  ink: '#1A1A1A',
  muted: '#6B6B6B',
  rule: '#E3E1DC',
  accent: '#8A5A3B',
};
const INK_SOFT = 'rgba(26,26,26,0.30)';
const INK_FILL = 'rgba(26,26,26,0.13)';
const ACCENT_FILL = 'rgba(138,90,59,0.12)';
const FONT = '12px "JetBrains Mono", ui-monospace, monospace';

/* ---------- data ---------- */
function currentLang() {
  return document.documentElement.lang === 'zh-CN' ? 'zh' : 'en';
}

function splitSentences(text) {
  return text
    .split(/[。！？!?.;；\n]+/)
    .map((s) => s.replace(/\s+/g, ''))
    .filter(Boolean)
    .map((s) => s.length);
}

function lengthsFor(lang) {
  return splitSentences(content[lang].demo.sampleText);
}

function compute(lengths, N, maxLen, bins) {
  let all = lengths.filter((v) => v <= maxLen && v >= 1);
  if (all.length === 0) all = [lengths[0] || 1];
  const seq = all.slice(0, N);
  const n = seq.length;
  const maxVal = Math.max(...all, 1);

  const hist = new Uint32Array(bins);
  const bw = maxVal / bins || 1;
  seq.forEach((v) => {
    let i = Math.floor(v / bw);
    i = i < 0 ? 0 : i >= bins ? bins - 1 : i;
    hist[i] += 1;
  });

  let sum = 0;
  let sumSq = 0;
  const conv = [];
  seq.forEach((v, i) => {
    sum += v;
    sumSq += v * v;
    const mean = sum / (i + 1);
    const variance = Math.max(0, sumSq / (i + 1) - mean * mean);
    conv.push({ n: i + 1, est: mean, se: Math.sqrt(variance / (i + 1)) });
  });

  const mean = n ? sum / n : 0;
  const se = n ? Math.sqrt(Math.max(0, sumSq / n - mean * mean) / n) : 0;
  return { seq, hist, conv, n, mean, se, total: sum, maxVal };
}

/* ---------- canvas helpers ---------- */
function setup(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.round(rect.width));
  const h = Math.max(1, Math.round(rect.height));
  const pw = Math.round(w * dpr);
  const ph = Math.round(h * dpr);
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw;
    canvas.height = ph;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const box = { x: 48, y: 8, w: Math.max(10, w - 60), h: Math.max(10, h - 36) };
  return { ctx, box };
}

function axes(ctx, box, opts) {
  ctx.save();
  ctx.strokeStyle = C.rule;
  ctx.lineWidth = 1;
  ctx.fillStyle = C.muted;
  ctx.font = FONT;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'right';

  for (let i = 0; i <= 3; i += 1) {
    const y = box.y + (box.h * i) / 3 + 0.5;
    ctx.beginPath();
    ctx.moveTo(box.x, y);
    ctx.lineTo(box.x + box.w, y);
    ctx.stroke();
    const value = opts.yMin + (opts.yMax - opts.yMin) * (1 - i / 3);
    ctx.fillText(opts.yFmt(value), box.x - 8, box.y + (box.h * i) / 3);
  }

  ctx.textBaseline = 'top';
  ctx.textAlign = 'center';
  for (let i = 0; i <= 2; i += 1) {
    const value = opts.xMin + (opts.xMax - opts.xMin) * (i / 2);
    ctx.fillText(opts.xFmt(value), box.x + (box.w * i) / 2, box.y + box.h + 8);
  }
  ctx.restore();
}

const scaleY = (v, min, max, box) =>
  box.y + box.h * (1 - (v - min) / (max - min || 1));
const scaleX = (t, box) => box.x + box.w * t;

/* ---------- chart 1: sentence length in reading order ---------- */
function drawSequence(canvas, seq, mean) {
  const { ctx, box } = setup(canvas);
  const max = Math.max(mean, ...seq, 1) * 1.1;
  axes(ctx, box, {
    xMin: 1,
    xMax: Math.max(seq.length, 1),
    yMin: 0,
    yMax: max,
    xFmt: (v) => Math.round(v).toString(),
    yFmt: (v) => v.toFixed(0),
  });

  const yMean = scaleY(mean, 0, max, box);
  ctx.save();
  ctx.setLineDash([3, 4]);
  ctx.strokeStyle = C.rule;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(box.x, yMean);
  ctx.lineTo(box.x + box.w, yMean);
  ctx.stroke();
  ctx.restore();

  if (seq.length === 0) return;
  ctx.beginPath();
  seq.forEach((v, i) => {
    const x = seq.length === 1 ? box.x : scaleX(i / (seq.length - 1), box);
    const y = scaleY(v, 0, max, box);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = INK_SOFT;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = C.ink;
  seq.forEach((v, i) => {
    const x = seq.length === 1 ? box.x : scaleX(i / (seq.length - 1), box);
    const y = scaleY(v, 0, max, box);
    ctx.fillRect(x - 1, y - 1, 2, 2);
  });
}

/* ---------- chart 2: sentence length distribution ---------- */
function drawHistogram(canvas, hist, maxVal, mean) {
  const { ctx, box } = setup(canvas);
  let maxCount = 1;
  for (let i = 0; i < hist.length; i += 1) if (hist[i] > maxCount) maxCount = hist[i];

  axes(ctx, box, {
    xMin: 0,
    xMax: maxVal,
    yMin: 0,
    yMax: maxCount,
    xFmt: (v) => v.toFixed(0),
    yFmt: (v) => Math.round(v).toString(),
  });

  const bw = box.w / hist.length;
  ctx.fillStyle = INK_FILL;
  for (let i = 0; i < hist.length; i += 1) {
    const h = (hist[i] / maxCount) * box.h;
    ctx.fillRect(box.x + i * bw, box.y + box.h - h, Math.max(1, bw - 1), h);
  }

  if (mean > 0 && mean < maxVal) {
    const x = scaleX(mean / maxVal, box);
    ctx.save();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = C.accent;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, box.y);
    ctx.lineTo(x, box.y + box.h);
    ctx.stroke();
    ctx.restore();
  }
}

/* ---------- chart 3: running mean + 1.96 SE band ---------- */
function drawConvergence(canvas, conv, finalMean, n) {
  const { ctx, box } = setup(canvas);
  let min = finalMean;
  let max = finalMean;
  conv.forEach((p) => {
    min = Math.min(min, p.est - 1.96 * p.se);
    max = Math.max(max, p.est + 1.96 * p.se);
  });
  const pad = (max - min) * 0.12 || 1;
  min -= pad;
  max += pad;

  axes(ctx, box, {
    xMin: 0,
    xMax: Math.max(n, 1),
    yMin: min,
    yMax: max,
    xFmt: (v) => Math.round(v).toString(),
    yFmt: (v) => v.toFixed(1),
  });

  if (conv.length === 0) return;
  const px = (k) => scaleX(k / n, box);

  ctx.beginPath();
  conv.forEach((p, i) => {
    const x = px(p.n);
    const y = scaleY(p.est + 1.96 * p.se, min, max, box);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  for (let i = conv.length - 1; i >= 0; i -= 1) {
    ctx.lineTo(px(conv[i].n), scaleY(conv[i].est - 1.96 * conv[i].se, min, max, box));
  }
  ctx.closePath();
  ctx.fillStyle = ACCENT_FILL;
  ctx.fill();

  ctx.beginPath();
  conv.forEach((p, i) => {
    const x = px(p.n);
    const y = scaleY(p.est, min, max, box);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  const yFinal = scaleY(finalMean, min, max, box);
  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = C.accent;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(box.x, yFinal);
  ctx.lineTo(box.x + box.w, yFinal);
  ctx.stroke();
  ctx.restore();
}

/* ---------- wiring ---------- */
let api = null;

export function setDemoLanguage() {
  if (api) api.refresh();
}

export function initDemo() {
  const sentencesInput = document.getElementById('sentences');
  const maxLenInput = document.getElementById('maxLen');
  const binsInput = document.getElementById('bins');
  const canvases = [
    document.getElementById('chart-sequence'),
    document.getElementById('chart-hist'),
    document.getElementById('chart-conv'),
  ];
  if (!sentencesInput || !maxLenInput || !binsInput || canvases.some((c) => !c)) return;

  const outputs = {
    sentences: document.getElementById('sentences-out'),
    maxLen: document.getElementById('maxLen-out'),
    bins: document.getElementById('bins-out'),
  };
  const results = {
    mean: document.getElementById('res-mean'),
    se: document.getElementById('res-se'),
    ci: document.getElementById('res-ci'),
    total: document.getElementById('res-total'),
  };

  let state = null;
  let timer = null;
  let lastRun = 0;

  function syncRange() {
    const lengths = lengthsFor(currentLang());
    maxLenInput.min = String(Math.min(...lengths));
    maxLenInput.max = String(Math.max(...lengths));
    maxLenInput.value = maxLenInput.max;
  }

  function readParams() {
    return {
      N: Number(sentencesInput.value),
      maxLen: Number(maxLenInput.value),
      bins: Number(binsInput.value),
    };
  }

  function updateOutputs(p) {
    if (outputs.sentences) outputs.sentences.textContent = String(p.N);
    if (outputs.maxLen) outputs.maxLen.textContent = String(p.maxLen);
    if (outputs.bins) outputs.bins.textContent = String(p.bins);
  }

  function drawAll() {
    if (!state) return;
    drawSequence(canvases[0], state.seq, state.mean);
    drawHistogram(canvases[1], state.hist, state.maxVal, state.mean);
    drawConvergence(canvases[2], state.conv, state.mean, state.n);
  }

  function recompute() {
    const p = readParams();
    state = compute(lengthsFor(currentLang()), p.N, p.maxLen, p.bins);

    if (results.mean) results.mean.textContent = state.mean.toFixed(1);
    if (results.se) results.se.textContent = state.se.toFixed(2);
    if (results.ci) {
      results.ci.textContent = `[${(state.mean - 1.96 * state.se).toFixed(1)}, ${(
        state.mean +
        1.96 * state.se
      ).toFixed(1)}]`;
    }
    if (results.total) results.total.textContent = state.total.toLocaleString('en-US');
    drawAll();
  }

  /* throttle: at most one recompute every 60ms, trailing call always fires */
  function schedule() {
    updateOutputs(readParams());
    const wait = Math.max(0, 60 - (performance.now() - lastRun));
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      lastRun = performance.now();
      recompute();
    }, wait);
  }

  function refresh() {
    syncRange();
    updateOutputs(readParams());
    recompute();
  }

  [sentencesInput, maxLenInput, binsInput].forEach((input) =>
    input.addEventListener('input', schedule)
  );

  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(() => window.requestAnimationFrame(drawAll));
    canvases.forEach((canvas) => observer.observe(canvas));
  } else {
    window.addEventListener('resize', drawAll);
  }

  api = { refresh };
  syncRange();
  updateOutputs(readParams());
  recompute();
}
