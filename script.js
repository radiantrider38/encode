/* ═══════════════════════════════════════════════════
   script.js — Encoding Interactive Site
═══════════════════════════════════════════════════ */

/* ─── UTILS ─── */
const $ = id => document.getElementById(id);
const qs = sel => document.querySelector(sel);
const qsa = sel => document.querySelectorAll(sel);

/* ═══════════════════════════════════════════════════
   1. HERO BINARY RAIN
═══════════════════════════════════════════════════ */
(function initBinaryRain() {
  const canvas = $('binaryCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const cols = Math.floor(window.innerWidth / 20);
  const drops = Array.from({ length: cols }, () => Math.random() * -80);

  function draw() {
    ctx.fillStyle = 'rgba(8,12,22,0.05)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.font = '13px "DM Mono", monospace';

    for (let i = 0; i < drops.length; i++) {
      const val = Math.random() > 0.5 ? '1' : '0';
      const progress = drops[i] / (canvas.height / 16);
      const alpha = Math.max(0.05, Math.min(0.8, progress));

      // gradient along column
      const g = Math.floor(progress * 80 + 30);
      ctx.fillStyle = `rgba(${Math.floor(30 + progress * 20)}, ${Math.floor(100 + progress * 50)}, ${Math.floor(180 + progress * 60)}, ${alpha})`;
      ctx.fillText(val, i * 20, drops[i] * 16);

      if (drops[i] * 16 > canvas.height && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i] += 0.4 + Math.random() * 0.3;
    }
  }

  let raf;
  function loop() { draw(); raf = requestAnimationFrame(loop); }
  loop();
})();


/* ═══════════════════════════════════════════════════
   2. BYTE SLIDER
═══════════════════════════════════════════════════ */
(function initByteSlider() {
  const slider = $('byteSlider');
  if (!slider) return;

  const bitsEl    = $('byteBits');
  const decimalEl = $('byteDecimal');
  const hexEl     = $('byteHex');
  const charEl    = $('byteChar');

  // Build 8 bit cells
  bitsEl.innerHTML = Array.from({ length: 8 }, (_, i) =>
    `<div class="bit-cell" id="bitCell${i}">0</div>`
  ).join('');

  function update(val) {
    const bin = val.toString(2).padStart(8, '0');
    for (let i = 0; i < 8; i++) {
      const cell = $(`bitCell${i}`);
      const isOne = bin[i] === '1';
      cell.textContent = bin[i];
      cell.classList.toggle('active', isOne);
    }
    decimalEl.textContent = val;
    hexEl.textContent = '0x' + val.toString(16).toUpperCase().padStart(2, '0');

    // Show printable ASCII or symbol
    if (val >= 32 && val <= 126) {
      charEl.textContent = String.fromCharCode(val);
    } else if (val === 0) {
      charEl.textContent = 'NUL';
    } else if (val === 10) {
      charEl.textContent = '\\n';
    } else if (val === 13) {
      charEl.textContent = '\\r';
    } else if (val === 32) {
      charEl.textContent = 'SP';
    } else if (val === 127) {
      charEl.textContent = 'DEL';
    } else {
      charEl.textContent = '—';
    }
  }

  slider.addEventListener('input', () => update(parseInt(slider.value)));
  update(65); // initial: 'A'
})();


/* ═══════════════════════════════════════════════════
   3. TEXT ENCODING — KEYBOARD
═══════════════════════════════════════════════════ */
(function initTextEncoding() {
  const keys = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%'.split('');
  const kbRow = $('kbRow');
  if (!kbRow) return;

  kbRow.innerHTML = keys.map(k =>
    `<button class="kb-key" data-char="${k}">${k}</button>`
  ).join('');

  function selectChar(char) {
    // Update pipeline
    const code = char.codePointAt(0);
    $('charDisplay').textContent    = char;
    $('unicodeDisplay').textContent = 'U+' + code.toString(16).toUpperCase().padStart(4,'0');
    $('decimalDisplay').textContent = code;

    // UTF-8 binary (for basic ASCII just 8 bits; for > 127 show multi-byte)
    if (code < 128) {
      $('binaryDisplay').textContent = code.toString(2).padStart(8,'0');
    } else if (code < 2048) {
      const b1 = ((code >> 6) | 0b11000000).toString(2);
      const b2 = ((code & 0b111111) | 0b10000000).toString(2);
      $('binaryDisplay').textContent = b1 + ' ' + b2;
    } else {
      $('binaryDisplay').textContent = '…multi-byte…';
    }

    // Highlight key
    qsa('.kb-key').forEach(k => k.classList.remove('active'));
    const activeKey = kbRow.querySelector(`[data-char="${char}"]`);
    if (activeKey) activeKey.classList.add('active');
  }

  kbRow.addEventListener('click', e => {
    if (e.target.classList.contains('kb-key')) {
      selectChar(e.target.dataset.char);
    }
  });

  selectChar('A');
})();


/* ═══════════════════════════════════════════════════
   4. PIXEL CANVAS (IMAGE SECTION)
═══════════════════════════════════════════════════ */
(function initPixelCanvas() {
  const canvas = $('pixelCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const CELL = 20; // px per pixel-cell
  const COLS = Math.floor(W / CELL);
  const ROWS = Math.floor(H / CELL);

  // Generate a scenic gradient-based "pixel art"
  const pixels = [];
  for (let r = 0; r < ROWS; r++) {
    pixels[r] = [];
    for (let c = 0; c < COLS; c++) {
      // Create a gradient scene: sky → horizon → ground
      const ny = r / ROWS;
      const nx = c / COLS;

      let red, green, blue;
      if (ny < 0.45) {
        // Sky: deep blue to lighter
        red   = Math.round(10  + ny * 80  + Math.random() * 8);
        green = Math.round(20  + ny * 100 + Math.random() * 8);
        blue  = Math.round(80  + ny * 140 + Math.random() * 10);
      } else if (ny < 0.55) {
        // Horizon glow
        red   = Math.round(60  + nx * 40  + Math.random() * 12);
        green = Math.round(100 + ny * 40  + Math.random() * 12);
        blue  = Math.round(140 + Math.random() * 20);
      } else {
        // Ground: dark with slight variation
        red   = Math.round(15 + ny * 20  + Math.random() * 10);
        green = Math.round(30 + ny * 15  + Math.random() * 10);
        blue  = Math.round(25 + ny * 10  + Math.random() * 8);
      }
      pixels[r][c] = [
        Math.min(255, red),
        Math.min(255, green),
        Math.min(255, blue)
      ];
    }
  }

  function drawGrid() {
    ctx.clearRect(0, 0, W, H);
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const [R, G, B] = pixels[r][c];
        ctx.fillStyle = `rgb(${R},${G},${B})`;
        ctx.fillRect(c * CELL, r * CELL, CELL - 1, CELL - 1);
      }
    }
  }

  drawGrid();

  // Hover to show RGB
  const tooltip = $('pixelTooltip');
  canvas.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = W / rect.width;
    const scaleY = H / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    const col = Math.floor(mx / CELL);
    const row = Math.floor(my / CELL);

    if (col >= 0 && col < COLS && row >= 0 && row < ROWS) {
      const [R, G, B] = pixels[row][col];

      // Update sidebar displays
      $('rFill').style.width = (R / 255 * 100) + '%';
      $('gFill').style.width = (G / 255 * 100) + '%';
      $('bFill').style.width = (B / 255 * 100) + '%';
      $('rVal').textContent = R;
      $('gVal').textContent = G;
      $('bVal').textContent = B;
      $('rgbSwatch').style.background = `rgb(${R},${G},${B})`;
      $('rgbHex').textContent = '#' + [R,G,B].map(v => v.toString(16).toUpperCase().padStart(2,'0')).join('');

      // Tooltip
      tooltip.textContent = `(${col}, ${row})  rgb(${R}, ${G}, ${B})`;
      tooltip.style.opacity = '1';
      const tx = (col * CELL / W * rect.width) + rect.left - rect.left + 4;
      const ty = (row * CELL / H * rect.height) - 28;
      tooltip.style.left = tx + 'px';
      tooltip.style.top  = ty + 'px';

      // Highlight cell
      ctx.clearRect(0, 0, W, H);
      drawGrid();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(col * CELL + 0.5, row * CELL + 0.5, CELL - 1.5, CELL - 1.5);
    }
  });

  canvas.addEventListener('mouseleave', () => {
    tooltip.style.opacity = '0';
    drawGrid();
  });
})();


/* ═══════════════════════════════════════════════════
   5. WAVEFORM CANVAS (AUDIO SECTION)
═══════════════════════════════════════════════════ */
(function initWaveform() {
  const canvas = $('waveCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let sampleRate = 44100;
  let bitDepth   = 16;
  let animPhase  = 0;
  let raf;

  function drawWave() {
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Number of visible samples (visual representation)
    const visualSamples = Math.floor(sampleRate / 400); // scaled for display
    const samplesShown  = Math.min(visualSamples, 200);
    const spacing       = W / samplesShown;

    // Draw continuous wave (background reference)
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(59,130,246,0.15)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= W; x += 2) {
      const t = x / W;
      const y = H/2 + (H * 0.38) * (
        Math.sin(t * Math.PI * 8 + animPhase) * 0.5 +
        Math.sin(t * Math.PI * 3 + animPhase * 0.7) * 0.3 +
        Math.sin(t * Math.PI * 14 + animPhase * 1.3) * 0.2
      );
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Quantization levels based on bit depth
    const levels = Math.pow(2, bitDepth);
    const quantStep = H / levels;

    // Draw sample points
    for (let i = 0; i < samplesShown; i++) {
      const x = i * spacing;
      const t = i / samplesShown;
      const rawY = H/2 + (H * 0.38) * (
        Math.sin(t * Math.PI * 8 + animPhase) * 0.5 +
        Math.sin(t * Math.PI * 3 + animPhase * 0.7) * 0.3 +
        Math.sin(t * Math.PI * 14 + animPhase * 1.3) * 0.2
      );

      // Quantize
      const quantLevel = Math.round(rawY / Math.max(quantStep, 1));
      const qY = quantLevel * Math.max(quantStep, 1);

      // Vertical line from axis to sample
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(139,92,246,0.2)';
      ctx.lineWidth = 1;
      ctx.moveTo(x, H/2);
      ctx.lineTo(x, qY);
      ctx.stroke();

      // Sample dot
      const dotR = sampleRate > 20000 ? 2.5 : 3.5;
      ctx.beginPath();
      ctx.arc(x, qY, dotR, 0, Math.PI * 2);

      // Gradient color based on position
      const hue = 210 + (i / samplesShown) * 60;
      ctx.fillStyle = bitDepth >= 16 ? 'rgba(139,92,246,0.9)' : 'rgba(139,92,246,0.6)';
      ctx.fill();
    }

    // Draw quantized waveform connecting the dots
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(6,182,212,0.5)';
    ctx.lineWidth = 1;
    for (let i = 0; i < samplesShown; i++) {
      const x = i * spacing;
      const t = i / samplesShown;
      const rawY = H/2 + (H * 0.38) * (
        Math.sin(t * Math.PI * 8 + animPhase) * 0.5 +
        Math.sin(t * Math.PI * 3 + animPhase * 0.7) * 0.3 +
        Math.sin(t * Math.PI * 14 + animPhase * 1.3) * 0.2
      );
      const quantLevel = Math.round(rawY / Math.max(quantStep, 1));
      const qY = quantLevel * Math.max(quantStep, 1);
      i === 0 ? ctx.moveTo(x, qY) : ctx.lineTo(x, qY);
    }
    ctx.stroke();

    animPhase += 0.012;
    raf = requestAnimationFrame(drawWave);
  }

  function updateStats() {
    const levels  = Math.pow(2, bitDepth);
    const kbps    = Math.round(sampleRate * bitDepth * 2 / 1000); // stereo
    $('sampleRateDisplay').textContent = sampleRate.toLocaleString();
    $('bitDepthDisplay').textContent   = levels.toLocaleString();
    $('bitrateDisplay').textContent    = kbps.toLocaleString();
  }

  // Controls
  document.querySelectorAll('#sampleRateOptions .wf-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#sampleRateOptions .wf-opt').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      sampleRate = parseInt(btn.dataset.rate);
      updateStats();
    });
  });

  document.querySelectorAll('#bitDepthOptions .wf-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#bitDepthOptions .wf-opt').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      bitDepth = parseInt(btn.dataset.depth);
      updateStats();
    });
  });

  updateStats();
  drawWave();
})();


/* ═══════════════════════════════════════════════════
   6. VIDEO FRAME SEQUENCE
═══════════════════════════════════════════════════ */
(function initVideoFrames() {
  const seq = $('frameSequence');
  if (!seq) return;

  // GOP pattern: I P P P P B B I P P B B ...
  const pattern = [
    { type: 'keyframe', label: 'I', num: 1 },
    { type: 'pframe',   label: 'P', num: 2 },
    { type: 'pframe',   label: 'P', num: 3 },
    { type: 'bframe',   label: 'B', num: 4 },
    { type: 'bframe',   label: 'B', num: 5 },
    { type: 'pframe',   label: 'P', num: 6 },
    { type: 'bframe',   label: 'B', num: 7 },
    { type: 'pframe',   label: 'P', num: 8 },
    { type: 'keyframe', label: 'I', num: 9 },
    { type: 'pframe',   label: 'P', num: 10 },
    { type: 'bframe',   label: 'B', num: 11 },
    { type: 'bframe',   label: 'B', num: 12 },
    { type: 'pframe',   label: 'P', num: 13 },
    { type: 'pframe',   label: 'P', num: 14 },
  ];

  seq.innerHTML = pattern.map((f, i) => `
    <div class="frame-item ${f.type}" style="animation: framePop 0.4s cubic-bezier(0.16,1,0.3,1) ${i * 0.05}s both">
      <div class="frame-label">${f.label}</div>
      <div class="frame-num">${f.num}</div>
    </div>
  `).join('');
})();


/* ═══════════════════════════════════════════════════
   7. MOTION VECTOR CANVAS
═══════════════════════════════════════════════════ */
(function initMotionVectors() {
  const canvas = $('motionCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  let t = 0;

  const blocks = [];
  const BLOCK_SIZE = 28;
  const cols = Math.floor(W * 0.4 / BLOCK_SIZE);
  const rows = Math.floor(H / BLOCK_SIZE);

  // Frame A — positions
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const brightness = 30 + Math.random() * 50;
      blocks.push({
        ax: c * BLOCK_SIZE + 10,
        ay: r * BLOCK_SIZE + 10,
        dx: (Math.random() - 0.5) * 30,  // motion delta
        dy: (Math.random() - 0.5) * 20,
        brightness,
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    const progress = (Math.sin(t * 0.02) + 1) / 2; // 0..1 oscillating

    // Labels
    ctx.font = '10px "DM Mono", monospace';
    ctx.fillStyle = 'rgba(74,85,104,1)';
    ctx.fillText('Frame A', 10, 14);
    ctx.fillText('Frame B', W * 0.42, 14);
    ctx.fillText('Motion Vectors', W * 0.72, 14);

    // Dividers
    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(W * 0.38, 0); ctx.lineTo(W * 0.38, H);
    ctx.moveTo(W * 0.68, 0); ctx.lineTo(W * 0.68, H);
    ctx.stroke();

    blocks.forEach(b => {
      // Frame A block
      const a = Math.floor(b.brightness + Math.sin(t * 0.03) * 10);
      ctx.fillStyle = `rgb(${Math.floor(a*0.4)},${Math.floor(a*0.6)},${a})`;
      ctx.fillRect(b.ax, b.ay + 18, BLOCK_SIZE - 2, BLOCK_SIZE - 2);

      // Frame B block (shifted)
      const bx = b.ax + W * 0.42 - 10;
      const by = b.ay + b.dy * progress + 18;
      const b2 = Math.floor(b.brightness + Math.sin(t * 0.03 + 0.5) * 10);
      ctx.fillStyle = `rgb(${Math.floor(b2*0.35)},${Math.floor(b2*0.55)},${b2})`;
      ctx.fillRect(bx + b.dx * progress, by, BLOCK_SIZE - 2, BLOCK_SIZE - 2);

      // Motion vector arrow (right panel)
      const vx = b.ax + W * 0.72 - 10;
      const vy = b.ay + H / 2 - rows * BLOCK_SIZE / 2 + 18;
      const ex = vx + b.dx * progress * 0.8;
      const ey = vy + b.dy * progress * 0.8;

      if (Math.abs(b.dx) > 2 || Math.abs(b.dy) > 2) {
        ctx.strokeStyle = `rgba(59,130,246,${0.3 + progress * 0.5})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(vx + BLOCK_SIZE/2, vy + BLOCK_SIZE/2);
        ctx.lineTo(ex + BLOCK_SIZE/2, ey + BLOCK_SIZE/2);
        ctx.stroke();

        // Arrowhead
        const angle = Math.atan2(ey - vy, ex - vx);
        ctx.beginPath();
        ctx.moveTo(ex + BLOCK_SIZE/2, ey + BLOCK_SIZE/2);
        ctx.lineTo(
          ex + BLOCK_SIZE/2 - 5 * Math.cos(angle - 0.4),
          ey + BLOCK_SIZE/2 - 5 * Math.sin(angle - 0.4)
        );
        ctx.moveTo(ex + BLOCK_SIZE/2, ey + BLOCK_SIZE/2);
        ctx.lineTo(
          ex + BLOCK_SIZE/2 - 5 * Math.cos(angle + 0.4),
          ey + BLOCK_SIZE/2 - 5 * Math.sin(angle + 0.4)
        );
        ctx.stroke();
      }
    });

    t++;
    requestAnimationFrame(draw);
  }

  draw();
})();


/* ═══════════════════════════════════════════════════
   8. RLE DEMO (COMPRESSION)
═══════════════════════════════════════════════════ */
(function initRLE() {
  const originalEl   = $('rleOriginal');
  const compressedEl = $('rleCompressed');
  const statsEl      = $('rleStats');
  if (!originalEl) return;

  // Original data: sequence with runs
  const data = [
    { val: 'A', cls: 'c0' },
    { val: 'A', cls: 'c0' },
    { val: 'A', cls: 'c0' },
    { val: 'A', cls: 'c0' },
    { val: 'A', cls: 'c0' },
    { val: 'B', cls: 'c1' },
    { val: 'B', cls: 'c1' },
    { val: 'B', cls: 'c1' },
    { val: 'C', cls: 'c2' },
    { val: 'C', cls: 'c2' },
    { val: 'C', cls: 'c2' },
    { val: 'C', cls: 'c2' },
    { val: 'C', cls: 'c2' },
    { val: 'C', cls: 'c2' },
    { val: 'C', cls: 'c2' },
    { val: 'A', cls: 'c0' },
    { val: 'A', cls: 'c0' },
    { val: 'B', cls: 'c1' },
    { val: 'B', cls: 'c1' },
    { val: 'B', cls: 'c1' },
    { val: 'B', cls: 'c1' },
    { val: 'C', cls: 'c2' },
    { val: 'C', cls: 'c2' },
    { val: 'C', cls: 'c2' },
  ];

  // Render original
  originalEl.innerHTML = `<div class="rle-row">${
    data.map(d => `<div class="rle-cell ${d.cls}">${d.val}</div>`).join('')
  }</div>`;

  // Compute RLE
  const compressed = [];
  let i = 0;
  while (i < data.length) {
    let count = 1;
    while (i + count < data.length && data[i + count].val === data[i].val) count++;
    compressed.push({ count, val: data[i].val, cls: data[i].cls });
    i += count;
  }

  compressedEl.innerHTML = `<div class="rle-row">${
    compressed.map(d =>
      `<div class="rle-cell ${d.cls}" style="width:auto;padding:0 10px;gap:4px;display:flex;align-items:center;">
        <span style="font-size:10px;opacity:0.6">${d.count}×</span>
        <span>${d.val}</span>
      </div>`
    ).join('')
  }</div>`;

  const ratio = ((1 - compressed.length / data.length) * 100).toFixed(0);
  statsEl.innerHTML = `
    <span>Original: <strong>${data.length}</strong> units</span>
    <span>Compressed: <strong>${compressed.length}</strong> units</span>
    <span>Reduction: <strong>${ratio}%</strong></span>
  `;
})();


/* ═══════════════════════════════════════════════════
   9. UNIFIED DIAGRAM SVG CONNECTORS
═══════════════════════════════════════════════════ */
(function initUnifiedDiagram() {
  const diagramEl = qs('.unified-diagram');
  if (!diagramEl) return;

  // Inject SVG for connector lines
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('ud-connector-svg');
  svg.setAttribute('viewBox', '0 0 700 420');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');

  // Center: 350, 210. Nodes: top(350,40), left(60,210), bottom(350,380), right(640,210)
  const cx = 350, cy = 210;
  const nodes = [
    { x: 350, y: 80, label: 'text' },
    { x: 80,  y: 210, label: 'image' },
    { x: 350, y: 360, label: 'audio' },
    { x: 620, y: 210, label: 'video' },
  ];

  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');

  nodes.forEach((n, i) => {
    // Gradient for each line
    const gradId = `lineGrad${i}`;
    const grad = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    grad.setAttribute('id', gradId);
    grad.setAttribute('x1', cx); grad.setAttribute('y1', cy);
    grad.setAttribute('x2', n.x); grad.setAttribute('y2', n.y);
    grad.setAttribute('gradientUnits', 'userSpaceOnUse');

    const s1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    s1.setAttribute('offset', '0%');
    s1.setAttribute('stop-color', '#3b82f6');
    s1.setAttribute('stop-opacity', '0.6');
    const s2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    s2.setAttribute('offset', '100%');
    s2.setAttribute('stop-color', '#8b5cf6');
    s2.setAttribute('stop-opacity', '0.2');

    grad.appendChild(s1); grad.appendChild(s2);
    defs.appendChild(grad);

    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', cx); line.setAttribute('y1', cy);
    line.setAttribute('x2', n.x); line.setAttribute('y2', n.y);
    line.setAttribute('stroke', `url(#${gradId})`);
    line.setAttribute('stroke-width', '1');
    line.setAttribute('stroke-dasharray', '4 4');
    svg.appendChild(line);
  });

  svg.insertBefore(defs, svg.firstChild);
  diagramEl.insertBefore(svg, diagramEl.querySelector('.ud-center'));
})();


/* ═══════════════════════════════════════════════════
   10. SCROLL-TRIGGERED ENTRANCE ANIMATIONS
═══════════════════════════════════════════════════ */
(function initScrollAnimations() {
  const targets = qsa('.section-title, .section-body, .bit-progression, .char-pipeline, .encoding-systems, .pixel-demo, .waveform-demo, .frame-demo, .rle-demo, .comp-types, .unified-diagram, .unified-principle');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  targets.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(28px)';
    el.style.transition = 'opacity 0.7s cubic-bezier(0.16,1,0.3,1), transform 0.7s cubic-bezier(0.16,1,0.3,1)';
    observer.observe(el);
  });
})();


/* ═══════════════════════════════════════════════════
   11. ACTIVE NAV HIGHLIGHTING
═══════════════════════════════════════════════════ */
(function initNavHighlight() {
  const sections = qsa('section[id]');
  const links    = qsa('.nav-links a');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        links.forEach(link => {
          const href = link.getAttribute('href').replace('#', '');
          link.style.color = href === id
            ? 'var(--text-primary)'
            : 'var(--text-dim)';
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => observer.observe(s));
})();
