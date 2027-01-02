// ===== Math & KaTeX helpers =====
const DEG = Math.PI / 180;
const fmt = (n, d = 3) => (Math.abs(n) < 1e-10 ? 0 : n).toFixed(d).replace("-", "−");
const gcd = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { [a, b] = [b, a % b]; } return a || 1; };

function texRender(el) {
  if (typeof renderMathInElement === "function") {
    renderMathInElement(el || document.body, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "$", right: "$", display: false }
      ],
      throwOnError: false
    });
  }
}

function degToPiTex(deg) {
  const r = Math.round(deg);
  if (Math.abs(deg - r) > 0.01) return `${(deg * DEG).toFixed(3)}\\text{ rad}`;
  if (r === 0) return "0";
  const sign = r < 0 ? "-" : "";
  const g = gcd(Math.abs(r), 180);
  const num = Math.abs(r) / g;
  const den = 180 / g;
  const numStr = num === 1 ? "\\pi" : `${num}\\pi`;
  return den === 1 ? `${sign}${numStr}` : `${sign}\\frac{${numStr}}{${den}}`;
}

function norm360(deg) {
  let a = deg % 360;
  if (a < 0) a += 360;
  return a;
}

const EXACT_TEX = {
  0:  { sin: "0",               cos: "1",               tan: "0" },
  30: { sin: "\\frac{1}{2}",    cos: "\\frac{\\sqrt{3}}{2}", tan: "\\frac{\\sqrt{3}}{3}" },
  45: { sin: "\\frac{\\sqrt{2}}{2}", cos: "\\frac{\\sqrt{2}}{2}", tan: "1" },
  60: { sin: "\\frac{\\sqrt{3}}{2}", cos: "\\frac{1}{2}",    tan: "\\sqrt{3}" },
  90: { sin: "1",               cos: "0",               tan: "\\text{無意義}" },
};

// ===== Navigation =====
document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.tab;
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    document.querySelectorAll(".section").forEach((s) => s.classList.remove("active"));
    document.getElementById("tab-" + tab).classList.add("active");
    document.getElementById("sidebar").classList.remove("open");
    if (tab === "s13") drawSignGraph();
    if (tab === "s14") drawWave();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});
document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

// ===== Home Flip Cards (8 Cards covering 1-1 ~ 2-1, clean 3-line layout) =====
const MNEMONICS = [
  {
    tag: "1-1 角度與扇形", bg: "#e0f2fe", color: "#0284c7",
    title: "換算・扇形・同界角", desc: "度↔徑度、扇形面積與同界角怎麼記？",
    slogan: "逆正順負看轉向，$\\pi=180^\\circ$、想消放分母<br>弧長 $r\\theta$、面積 $\\frac{1}{2}rS$<br>同界角加減 $360^\\circ$ 整數倍！",
    note: "扇形想成「彎曲的三角形」：底 S × 高 r ÷ 2"
  },
  {
    tag: "1-2 銳角定義", bg: "var(--sin-bg)", color: "var(--sin)",
    title: "三角函數聯想法", desc: "$\\sin, \\cos, \\tan$ 邊長怎麼分？",
    slogan: "正妹對面斜眼看（$\\sin=\\frac{\\text{對}}{\\text{斜}}$）<br>餘音摳門鄰居斜邊傳（$\\cos=\\frac{\\text{鄰}}{\\text{斜}}$）<br>切糕對面送鄰居（$\\tan=\\frac{\\text{對}}{\\text{鄰}}$）",
    note: "cos 諧音「摳門」｜亦可搭配草寫 s, c, t 與才字筆順"
  },
  {
    tag: "1-3 正負號", bg: "var(--tan-bg)", color: "var(--tan)",
    title: "才字記憶法", desc: "四象限三角函數正負怎麼記？",
    slogan: "① 橫：$\\sin$ 上方為正（I、II）<br>② 豎：$\\cos$ 右方為正（I、IV）<br>③ 撇：$\\tan$ 同號為正（I、III）",
    note: "一全正、二正弦、三正切、四餘弦"
  },
  {
    tag: "1-3 象限角", bg: "var(--cos-bg)", color: "var(--cos)",
    title: "象限角諧音口訣", desc: "$0^\\circ \\to 90^\\circ \\to 180^\\circ \\to 270^\\circ$ 數值？",
    slogan: "$\\sin$：擰一擰衣服（$0, 1, 0, -1$）<br>$\\cos$：依林附依林（$1, 0, -1, 0$）<br>象限內看正負；座標軸上看函數值",
    note: "「擰」諧音 0，「衣服」諧音負 1"
  },
  {
    tag: "1-3 化銳角", bg: "#fff1f2", color: "var(--accent)",
    title: "奇變偶不變，正負看象限", desc: "$90^\\circ \\times n \\pm \\theta$ 怎麼快速轉換？",
    slogan: "$n$ 奇數 $\\sin \\leftrightarrow \\cos$；$n$ 偶數不變<br>去尾 $0$：$90, 270 \\to 9, 27$（奇）<br>去尾 $0$：$180, 360 \\to 18, 36$（偶）",
    note: "正負號一律看「原角」所在象限"
  },
  {
    tag: "1-4 圖形變換", bg: "#eef2ff", color: "#4f46e5",
    title: "波形與變換八字訣", desc: "週期、五點與 $A\\sin(kx-h)+D$ 怎麼判讀？",
    slogan: "$\\sin$ 零起、$\\cos$ 一起（週期 $2\\pi$，$\\tan$ 為 $\\pi$）<br>外管上下：$A$ 振幅、$D$ 上下移<br>內管左右：週期除 $|k|$、減右加左",
    note: "五點直接沿用 1-3 諧音：擰一擰衣服回 0／依林附依林回 1"
  },
  {
    tag: "2-1 幾何四心", bg: "var(--amber-bg)", color: "var(--amber)",
    title: "三角形四心口訣", desc: "$I, G, O, H$ 怎麼不搞混？",
    slogan: "三分內（角平分線）、三中重（中線）<br>三中垂外（中垂線）、三高垂（高線）",
    note: "外心 O 即正弦定理外接圓圓心"
  },
  {
    tag: "2-1 內外接切", bg: "var(--cos-bg)", color: "var(--cos)",
    title: "內外接與內外切", desc: "外接圓還是內接三角形？",
    slogan: "同一圖形關係，換主角就換名稱<br>圓外接 $\\leftrightarrow$ 形內接<br>圓內切 $\\leftrightarrow$ 形外切",
    note: "正弦定理的 $R$ 就是「圓外接」半徑"
  }
];

const flipGrid = document.getElementById("flipGrid");
const FLIP_THEMES = [
  { tint: "#f0f9ff", hover: "#e0f2fe", bd: "#bae6fd", accent: "#0284c7" },
  { tint: "#f4f8ff", hover: "#e6f0ff", bd: "#cfe0ff", accent: "#2563eb" },
  { tint: "#f8f5ff", hover: "#eee6ff", bd: "#ddd0ff", accent: "#7c3aed" },
  { tint: "#f2fcf7", hover: "#e0f7ec", bd: "#bfead5", accent: "#059669" },
  { tint: "#fff5f7", hover: "#ffe4ea", bd: "#fecdd7", accent: "#e11d48" },
  { tint: "#eef2ff", hover: "#e0e7ff", bd: "#c7d2fe", accent: "#4f46e5" },
  { tint: "#fffbf0", hover: "#fef2cc", bd: "#fde39a", accent: "#d97706" },
  { tint: "#f0fdfa", hover: "#dcf7f2", bd: "#b5ebe2", accent: "#0d9488" }
];
MNEMONICS.forEach((m, i) => {
  const th = FLIP_THEMES[i % FLIP_THEMES.length];
  const el = document.createElement("div");
  el.className = "flip-card";
  el.style.setProperty("--card-tint", th.tint);
  el.style.setProperty("--card-hover", th.hover);
  el.style.setProperty("--card-bd", th.bd);
  el.style.setProperty("--card-accent", th.accent);
  el.innerHTML = `
    <div class="flip-inner">
      <div class="flip-face flip-front">
        <span class="flip-label" style="background:${m.bg};color:${m.color}">${m.tag}</span>
        <div>
          <h4>${m.title}</h4>
          <p>${m.desc}</p>
        </div>
        <span class="flip-hint">點一下翻面看口訣 ↻</span>
      </div>
      <div class="flip-face flip-back">
        <span class="flip-label" style="background:rgba(255,255,255,0.14);color:#fde68a">${m.tag}</span>
        <div class="big-slogan">${m.slogan}</div>
        <small>${m.note}</small>
      </div>
    </div>`;
  el.addEventListener("click", () => el.classList.toggle("flipped"));
  flipGrid.appendChild(el);
});

// ===== 1-1 Sector & Intuitive Degree-Radian =====
function drawSector() {
  const deg = +document.getElementById("secAngle").value;
  const r = +document.getElementById("secRadius").value;
  document.getElementById("secAngleVal").textContent = deg + "°";
  document.getElementById("secRadiusVal").textContent = r;

  const rad = deg * DEG;
  const isOneRad = Math.abs(deg - 57.3) < 0.35;
  const arc = isOneRad ? r : r * rad;
  const area = isOneRad ? 0.5 * r * r : 0.5 * r * r * rad;
  const secRadEl = document.getElementById("secRadOut");
  secRadEl.innerHTML = isOneRad ? "$1\\text{ rad}$" : `$${degToPiTex(deg)}$`;
  texRender(secRadEl);
  document.getElementById("secArcOut").textContent = arc.toFixed(2);
  document.getElementById("secAreaOut").textContent = area.toFixed(2);

  const cx = 180, cy = 148, R = 50 + r * 11;
  const x1 = cx + R, y1 = cy;
  const x2 = cx + R * Math.cos(-rad), y2 = cy + R * Math.sin(-rad);
  const large = deg > 180 ? 1 : 0;
  const labelAng = -rad / 2;
  const lx = cx + (R + 24) * Math.cos(labelAng);
  const ly = cy + (R + 24) * Math.sin(labelAng);
  const arcLbl = isOneRad ? `S = r = ${r}` : `S=${arc.toFixed(1)}`;
  const angLbl = isOneRad ? "1 rad" : "θ";

  document.getElementById("sectorSvg").innerHTML = `
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="#f8fafc" stroke="#e2e8f0" stroke-dasharray="4 4" stroke-width="1.5"/>
    <path d="M ${cx} ${cy} L ${x1} ${y1} A ${R} ${R} 0 ${large} 0 ${x2} ${y2} Z" fill="rgba(37,99,235,0.14)" stroke="#2563eb" stroke-width="2.5"/>
    <path d="M ${x1} ${y1} A ${R} ${R} 0 ${large} 0 ${x2} ${y2}" fill="none" stroke="#059669" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M ${cx+28} ${cy} A 28 28 0 ${large} 0 ${cx+28*Math.cos(-rad)} ${cy+28*Math.sin(-rad)}" fill="none" stroke="#7c3aed" stroke-width="2.2"/>
    <circle cx="${cx}" cy="${cy}" r="4" fill="#0f172a"/>
    <text x="${cx-14}" y="${cy+16}" font-size="13" font-weight="700" fill="#0f172a">O</text>
    <text x="${cx + R/2}" y="${cy+18}" font-size="13" font-weight="700" fill="#2563eb" text-anchor="middle">r = ${r}</text>
    <text x="${lx}" y="${ly}" font-size="13" font-weight="800" fill="#059669" text-anchor="middle">${arcLbl}</text>
    <text x="${cx+44*Math.cos(labelAng)}" y="${cy+44*Math.sin(labelAng)+4}" font-size="12" font-weight="800" fill="#7c3aed" text-anchor="middle">${angLbl}</text>
  `;
}
function setSectorPreset(deg) {
  document.getElementById("secAngle").value = deg;
  drawSector();
}
document.getElementById("secAngle").addEventListener("input", drawSector);
document.getElementById("secRadius").addEventListener("input", drawSector);

function setConvDeg(d) {
  document.getElementById("degInput").value = d;
  renderDegRadExplain();
}
function renderDegRadExplain() {
  const d = parseFloat(document.getElementById("degInput").value) || 0;
  const piTex = degToPiTex(d);
  const r = Math.round(d);
  const g = gcd(Math.abs(r), 180);
  const num = Math.abs(r) / g;
  const den = 180 / g;
  const sign = r < 0 ? "-" : "";
  const replaceTex = den === 1
    ? `${sign}${num === 1 ? "" : num + " \\times "}180^\\circ = ${r}^\\circ`
    : `${sign}\\frac{${num === 1 ? "" : num + " \\times "}180^\\circ}{${den}} = ${r}^\\circ`;

  const box = document.getElementById("degRadExplain");
  box.innerHTML = `
    <div class="step-item">
      <div class="step-num">1</div>
      <div><b>角度 $\\to$ 弧度（看是 $180^\\circ$ 的幾倍 $\\pi$）</b>：<br>
        $${d}^\\circ = \\frac{${d}}{180}\\pi = \\mathbf{${piTex}}$
        <span style="color:var(--muted); font-size:12px;">（約 ${(d * DEG).toFixed(4)} rad）</span>
      </div>
    </div>
    <div class="step-item">
      <div class="step-num" style="background:var(--cos)">2</div>
      <div><b>弧度 $\\to$ 角度（直接把 $\\pi$ 用 $180^\\circ$ 替換）</b>：<br>
        $${piTex} = ${replaceTex}$
      </div>
    </div>
    <div class="step-item">
      <div class="step-num" style="background:var(--tan)">★</div>
      <div><b>秒算範例</b>：$\\frac{\\pi}{2} = \\frac{180^\\circ}{2} = 90^\\circ$、$\\frac{\\pi}{3} = \\frac{180^\\circ}{3} = 60^\\circ$、$\\frac{\\pi}{4} = \\frac{180^\\circ}{4} = 45^\\circ$、$\\frac{\\pi}{6} = \\frac{180^\\circ}{6} = 30^\\circ$。</div>
    </div>
  `;
  texRender(box);
}
document.getElementById("degInput").addEventListener("input", renderDegRadExplain);

function updateCoterm() {
  const a = parseFloat(document.getElementById("cotermInput").value) || 0;
  let pos = norm360(a);
  if (pos === 0) pos = 360;
  const neg = pos - 360;
  const nPos = Math.round((a - pos) / 360);
  const nNeg = Math.round((a - neg) / 360);
  document.getElementById("cotermPos").textContent = `${pos}°`;
  document.getElementById("cotermNeg").textContent = `${neg}°`;
  const f = document.getElementById("cotermFormula");
  f.innerHTML = `
    <div>最小正同界角：$${a}^\\circ =$ <b style="color:#e11d48;">$${pos}^\\circ$</b> $+ 360^\\circ \\times (${nPos})$　｜　終邊相同，三角函數值完全相同！</div>
    <div style="margin-top:4px;">最大負同界角：$${pos}^\\circ - 360^\\circ =$ <b style="color:#e11d48;">$${neg}^\\circ$</b>（即 $${a}^\\circ =$ <b style="color:#e11d48;">$${neg}^\\circ$</b> $+ 360^\\circ \\times (${nNeg})$）</div>
  `;
  texRender(f);
}
function setCoterm(v) { document.getElementById("cotermInput").value = v; updateCoterm(); }
document.getElementById("cotermInput").addEventListener("input", updateCoterm);

// ===== 1-2 Right Triangle & Unit Circle All-in-One =====
let triMode = "sin";
function setTriMode(m) {
  triMode = m;
  document.getElementById("triBtnSin").classList.toggle("active", m === "sin");
  document.getElementById("triBtnCos").classList.toggle("active", m === "cos");
  document.getElementById("triBtnTan").classList.toggle("active", m === "tan");
  drawRightTri();
}

function drawRightTri() {
  const deg = +document.getElementById("triAngle").value;
  document.getElementById("triAngleVal").textContent = deg + "°";
  const rad = deg * DEG;
  const s = Math.sin(rad), c = Math.cos(rad), t = Math.tan(rad);

  const ax = 66, ay = 216;
  const maxW = 240, maxH = 165;
  let base = maxW * c, height = maxW * s;
  if (height > maxH) {
    const scale = maxH / height;
    base *= scale; height *= scale;
  }
  const cx = ax + base, cy = ay;
  const bx = cx, by = ay - height;

  const colHyp = (triMode === "sin" || triMode === "cos") ? (triMode === "sin" ? "#2563eb" : "#059669") : "#94a3b8";
  const colOpp = (triMode === "sin") ? "#2563eb" : (triMode === "tan" ? "#7c3aed" : "#94a3b8");
  const colAdj = (triMode === "cos") ? "#059669" : (triMode === "tan" ? "#7c3aed" : "#94a3b8");

  document.getElementById("rightTriSvg").innerHTML = `
    <polygon points="${ax},${ay} ${cx},${cy} ${bx},${by}" fill="rgba(37,99,235,0.06)"/>
    <line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="${colHyp}" stroke-width="${colHyp==='#94a3b8'?2.5:5}" stroke-linecap="round"/>
    <line x1="${bx}" y1="${by}" x2="${cx}" y2="${cy}" stroke="${colOpp}" stroke-width="${colOpp==='#94a3b8'?2.5:5}" stroke-linecap="round"/>
    <line x1="${ax}" y1="${ay}" x2="${cx}" y2="${cy}" stroke="${colAdj}" stroke-width="${colAdj==='#94a3b8'?2.5:5}" stroke-linecap="round"/>
    <rect x="${cx-12}" y="${cy-12}" width="12" height="12" fill="none" stroke="#334155" stroke-width="1.8"/>
    <path d="M ${ax+34} ${ay} A 34 34 0 0 0 ${ax+34*Math.cos(-rad)} ${ay+34*Math.sin(-rad)}" fill="none" stroke="#e11d48" stroke-width="2.2"/>
    <text x="${ax+42}" y="${ay-8}" font-size="13" font-weight="800" fill="#e11d48">θ=${deg}°</text>
    <text x="${(ax+bx)/2 - 14}" y="${(ay+by)/2 - 8}" font-size="13" font-weight="800" fill="${colHyp}" text-anchor="end">斜邊 c</text>
    <text x="${cx+10}" y="${(by+cy)/2}" font-size="13" font-weight="800" fill="${colOpp}">對邊 a</text>
    <text x="${(ax+cx)/2}" y="${cy+22}" font-size="13" font-weight="800" fill="${colAdj}" text-anchor="middle">鄰邊 b</text>
    <text x="${ax-14}" y="${ay+10}" font-size="13" font-weight="800">A</text>
    <text x="${bx+4}" y="${by-8}" font-size="13" font-weight="800">B</text>
    <text x="${cx+6}" y="${cy+10}" font-size="13" font-weight="800">C</text>
  `;

  const stories = {
    sin: `<strong class="c-sin">$\\sin ${deg}^\\circ = \\frac{\\text{對邊}}{\\text{斜邊}} \\approx ${s.toFixed(3)}$</strong>　｜　<b>正妹在對面；斜眼看過來（正 $\\to$ 對 $\\to$ 斜）</b>`,
    cos: `<strong class="c-cos">$\\cos ${deg}^\\circ = \\frac{\\text{鄰邊}}{\\text{斜邊}} \\approx ${c.toFixed(3)}$</strong>　｜　<b>餘音摳門鄰居斜邊傳（$\\cos$ 諧音摳門，餘 $\\to$ 鄰 $\\to$ 斜）</b>`,
    tan: `<strong class="c-tan">$\\tan ${deg}^\\circ = \\frac{\\text{對邊}}{\\text{鄰邊}} \\approx ${t.toFixed(3)}$</strong>　｜　<b>切蛋糕給對面的鄰居（切 $\\to$ 對 $\\to$ 鄰）</b>`
  };
  const storyBox = document.getElementById("triStoryBox");
  storyBox.innerHTML = stories[triMode];
  texRender(storyBox);

  drawUnitIdentities(deg, s, c, t);
}

function setUnitIdR(val) {
  document.getElementById("unitIdR").value = val;
  drawRightTri();
}

function drawUnitIdentities(deg, s, c, t) {
  const rVal = +document.getElementById("unitIdR").value;
  document.getElementById("unitIdRVal").textContent = `r = ${rVal}`;
  document.getElementById("unitR1Btn").classList.toggle("primary", rVal === 1);
  document.getElementById("unitR2Btn").classList.toggle("primary", rVal === 2);
  document.getElementById("unitR3Btn").classList.toggle("primary", rVal === 3);

  const isUnit = rVal === 1;
  const xVal = rVal * c;
  const yVal = rVal * s;

  const ox = 74, oy = 232;
  const R = 152 + (rVal - 1) * 18; // r=1 大尺寸 152px，r=3 為 188px，上方不留空白
  const px = ox + R * c, py = oy - R * s;
  const rad = deg * DEG;

  const pLabel = isUnit
    ? `P(cos θ, sin θ) = (${c.toFixed(2)}, ${s.toFixed(2)})`
    : `P(x, y) = (${xVal.toFixed(2)}, ${yVal.toFixed(2)})`;
  const rLabel = isUnit ? `r = 1（單位圓）` : `r = ${rVal}`;
  const yLabel = isUnit ? `y = sin θ = ${s.toFixed(2)}` : `y = ${yVal.toFixed(2)}`;
  const xLabel = isUnit ? `x = cos θ = ${c.toFixed(2)}` : `x = ${xVal.toFixed(2)}`;

  document.getElementById("unitIdSvg").innerHTML = `
    <!-- x, y 座標軸與箭頭 -->
    <line x1="28" y1="${oy}" x2="352" y2="${oy}" stroke="#64748b" stroke-width="1.8"/>
    <polygon points="358,${oy} 348,${oy-5} 348,${oy+5}" fill="#64748b"/>
    <text x="362" y="${oy+4}" font-size="13" font-weight="900" fill="#475569">x</text>

    <line x1="${ox}" y1="258" x2="${ox}" y2="24" stroke="#64748b" stroke-width="1.8"/>
    <polygon points="${ox},16 ${ox-5},26 ${ox+5},26" fill="#64748b"/>
    <text x="${ox-14}" y="22" font-size="13" font-weight="900" fill="#475569">y</text>
    <text x="${ox-16}" y="${oy+16}" font-size="12" font-weight="800" fill="#475569">O</text>

    <!-- 圓弧 (半徑 r) -->
    <path d="M ${ox+R} ${oy} A ${R} ${R} 0 0 0 ${ox} ${oy-R}" fill="rgba(241,245,249,0.55)" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="5 4"/>
    <polygon points="${ox},${oy} ${px},${oy} ${px},${py}" fill="rgba(37,99,235,0.08)"/>

    <!-- r, y, x 三邊 -->
    <line x1="${ox}" y1="${oy}" x2="${px}" y2="${py}" stroke="#e11d48" stroke-width="4" stroke-linecap="round"/>
    <line x1="${px}" y1="${py}" x2="${px}" y2="${oy}" stroke="#2563eb" stroke-width="4" stroke-linecap="round"/>
    <line x1="${ox}" y1="${oy}" x2="${px}" y2="${oy}" stroke="#059669" stroke-width="4" stroke-linecap="round"/>

    <!-- 直角與角度弧 -->
    <rect x="${px-10}" y="${oy-10}" width="10" height="10" fill="none" stroke="#334155" stroke-width="1.6"/>
    <path d="M ${ox+30} ${oy} A 30 30 0 0 0 ${ox+30*Math.cos(-rad)} ${oy+30*Math.sin(-rad)}" fill="none" stroke="#e11d48" stroke-width="2"/>
    <circle cx="${px}" cy="${py}" r="14" fill="rgba(225,29,72,0.14)" style="cursor:grab;"/>
    <circle cx="${px}" cy="${py}" r="6.5" fill="#e11d48" stroke="#fff" stroke-width="2" style="cursor:grab;"/>

    <!-- 標籤 -->
    <text x="${(ox+px)/2 - 10}" y="${(oy+py)/2 - 10}" font-size="13" font-weight="900" fill="#e11d48" text-anchor="end">${rLabel}</text>
    <text x="${px+10}" y="${(oy+py)/2 + 4}" font-size="12" font-weight="900" fill="#2563eb">${yLabel}</text>
    <text x="${(ox+px)/2}" y="${oy+19}" font-size="12" font-weight="900" fill="#059669" text-anchor="middle">${xLabel}</text>
    <text x="${ox+36}" y="${oy-7}" font-size="12" font-weight="800" fill="#e11d48">θ=${deg}°</text>
    <text x="${px+10}" y="${py+16}" font-size="11" font-weight="800" fill="#7c3aed" text-anchor="start">90°−θ=${90-deg}°</text>
    <text x="${Math.min(px+10, 210)}" y="${Math.max(py-12, 34)}" font-size="11.5" font-weight="800" fill="#0f172a">${pLabel}</text>
    <text x="190" y="274" font-size="11" font-weight="700" fill="#64748b" text-anchor="middle">🖱️ 可拖曳紅點 P 沿圓弧移動，或調整下方半徑 r</text>
  `;

  const idList = document.getElementById("identityList");
  const coordFormula = isUnit
    ? `$r = 1 \\implies y = \\sin\\theta = ${s.toFixed(3)},\\;x = \\cos\\theta = ${c.toFixed(3)}$`
    : `$y = r\\sin\\theta = ${rVal}\\sin ${deg}^\\circ = ${yVal.toFixed(2)},\\;x = r\\cos\\theta = ${rVal}\\cos ${deg}^\\circ = ${xVal.toFixed(2)}$`;

  idList.innerHTML = `
    <div class="step-item" style="background:var(--sin-bg); border-color:var(--sin-bd);">
      <div class="step-num" style="background:#e11d48">秒殺</div>
      <div><b>直接乘出邊長（免移項分母，同步銜接 1-3 與 2-2）</b>：<br>
        <b class="c-sin">對邊 $=$ 斜邊 $\\cdot\\sin\\theta$</b>｜<b class="c-cos">鄰邊 $=$ 斜邊 $\\cdot\\cos\\theta$</b>｜<b class="c-tan">對邊 $=$ 鄰邊 $\\cdot\\tan\\theta$</b><br>
        ${coordFormula}
      </div>
    </div>
    <div class="step-item">
      <div class="step-num">1</div>
      <div><b>商數關係</b>：$\\tan\\theta = \\dfrac{y}{x} = \\dfrac{y/r}{x/r} = \\dfrac{\\sin\\theta}{\\cos\\theta} = \\dfrac{${s.toFixed(3)}}{${c.toFixed(3)}} \\approx \\mathbf{${t.toFixed(3)}}$</div>
    </div>
    <div class="step-item">
      <div class="step-num" style="background:var(--cos)">2</div>
      <div><b>平方關係（畢氏定理）</b>：$x^2 + y^2 = r^2$ 兩邊同除以 $r^2$：<br>
        $\\left(\\dfrac{x}{r}\\right)^2 + \\left(\\dfrac{y}{r}\\right)^2 = 1 \\implies \\cos^2\\theta + \\sin^2\\theta = \\mathbf{${(s*s+c*c).toFixed(3)}}$
      </div>
    </div>
    <div class="step-item">
      <div class="step-num" style="background:var(--tan)">3</div>
      <div><b>餘角關係</b>：改從上方 $(90^\\circ-\\theta)$ 看，$x$ 與 $y$ 互換：<br>
        $\\sin(90^\\circ-\\theta) = \\dfrac{x}{r} = \\cos\\theta$、$\\cos(90^\\circ-\\theta) = \\dfrac{y}{r} = \\sin\\theta$（$\\sin ${90-deg}^\\circ = \\cos ${deg}^\\circ = \\mathbf{${c.toFixed(3)}}$）
      </div>
    </div>
  `;
  texRender(idList);
}
document.getElementById("triAngle").addEventListener("input", drawRightTri);
document.getElementById("unitIdR").addEventListener("input", drawRightTri);

let masked = false;
function toggleSpecialMask() {
  masked = !masked;
  document.getElementById("toggleMaskBtn").textContent = masked ? "👁️ 顯示全部答案" : "🙈 遮蔽數值自測";
  document.querySelectorAll("#specialTable .mask-cell").forEach((td) => {
    td.classList.toggle("hidden-val", masked);
  });
}
document.querySelectorAll("#specialTable .mask-cell").forEach((td) => {
  td.addEventListener("click", () => td.classList.toggle("hidden-val"));
});

// ===== 1-3 Unit Circle + 才字法 (水平藍箭頭!) + 函數圖解法 =====
let showCai = true;
function toggleCaiOverlay() {
  showCai = !showCai;
  document.getElementById("caiToggleBtn").classList.toggle("active", showCai);
  drawUnitCircle();
}
function setUnitAngle(deg) {
  document.getElementById("unitAngle").value = deg;
  drawUnitCircle();
  drawSignGraph();
}
function drawUnitCircle() {
  const deg = +document.getElementById("unitAngle").value;
  document.getElementById("unitAngleVal").textContent = deg + "°";
  const a = norm360(deg);
  const rad = deg * DEG;
  const s = Math.sin(rad), c = Math.cos(rad);
  const isAxisY = (a === 90 || a === 270);
  const t = isAxisY ? null : s / c;

  document.getElementById("uSinVal").textContent = (s >= 0 && Math.abs(s) > 1e-10 ? "+" : "") + fmt(s, 3);
  document.getElementById("uCosVal").textContent = (c >= 0 && Math.abs(c) > 1e-10 ? "+" : "") + fmt(c, 3);
  document.getElementById("uTanVal").textContent = t === null ? "無意義" : ((t >= 0 && Math.abs(t) > 1e-10 ? "+" : "") + fmt(t, 3));

  const cx = 190, cy = 170, R = 112;
  const px = cx + R * c, py = cy - R * s;

  let caiSvg = "";
  if (showCai) {
    const sinY = cy - 32; // 嚴格水平放置！
    caiSvg = `
      <g opacity="0.9">
        <!-- ① sin 藍色箭頭：嚴格水平放置 -->
        <line x1="${cx-110}" y1="${sinY}" x2="${cx+104}" y2="${sinY}" stroke="#2563eb" stroke-width="6" stroke-linecap="round"/>
        <polygon points="${cx+116},${sinY} ${cx+100},${sinY-9} ${cx+100},${sinY+9}" fill="#2563eb"/>
        <text x="${cx-108}" y="${sinY-12}" font-size="13" font-weight="900" fill="#2563eb">① sin 上方+</text>

        <!-- ② cos 綠色箭頭：垂直向下 -->
        <line x1="${cx+32}" y1="${cy-110}" x2="${cx+32}" y2="${cy+102}" stroke="#059669" stroke-width="6" stroke-linecap="round"/>
        <polygon points="${cx+32},${cy+112} ${cx+23},${cy+96} ${cx+41},${cy+96}" fill="#059669"/>
        <text x="${cx+44}" y="${cy-96}" font-size="13" font-weight="900" fill="#059669">② cos 右方+</text>

        <!-- ③ tan 紫色箭頭：一三象限斜穿 -->
        <line x1="${cx-88}" y1="${cy+88}" x2="${cx+82}" y2="${cy-82}" stroke="#7c3aed" stroke-width="5.5" stroke-linecap="round"/>
        <polygon points="${cx+90},${cy-90} ${cx+73},${cy-85} ${cx+85},${cy-73}" fill="#7c3aed"/>
        <text x="${cx-106}" y="${cy+108}" font-size="13" font-weight="900" fill="#7c3aed">③ tan 同號+</text>
      </g>`;
  }

  document.getElementById("unitCircleSvg").innerHTML = `
    <line x1="26" y1="${cy}" x2="354" y2="${cy}" stroke="#94a3b8" stroke-width="1.8"/>
    <line x1="${cx}" y1="22" x2="${cx}" y2="318" stroke="#94a3b8" stroke-width="1.8"/>
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="rgba(248,250,252,0.75)" stroke="#cbd5e1" stroke-width="2"/>
    ${caiSvg}
    <line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" stroke="#e11d48" stroke-width="3.2"/>
    <line x1="${px}" y1="${py}" x2="${px}" y2="${cy}" stroke="#2563eb" stroke-width="2" stroke-dasharray="4 3"/>
    <line x1="${cx}" y1="${cy}" x2="${px}" y2="${cy}" stroke="#059669" stroke-width="2" stroke-dasharray="4 3"/>
    <circle cx="${px}" cy="${py}" r="14" fill="rgba(225,29,72,0.14)" style="cursor:grab;"/>
    <circle cx="${px}" cy="${py}" r="7" fill="#e11d48" stroke="#fff" stroke-width="2" style="cursor:grab;"/>
    <text x="${cx+R+8}" y="${cy+16}" font-size="12" fill="#475569" font-weight="700">0°</text>
    <text x="${cx+6}" y="${cy-R-8}" font-size="12" fill="#475569" font-weight="700">90°</text>
    <text x="${cx-R-30}" y="${cy+16}" font-size="12" fill="#475569" font-weight="700">180°</text>
    <text x="${cx+6}" y="${cy+R+16}" font-size="12" fill="#475569" font-weight="700">270°</text>
    <text x="${px + (c>=0?10:-90)}" y="${py + (s>=0?-10:18)}" font-size="12" font-weight="800" fill="#0f172a">(${fmt(c,2)}, ${fmt(s,2)})</text>
    <text x="190" y="335" font-size="11" font-weight="700" fill="#64748b" text-anchor="middle">🖱️ 可直接按住紅點沿圓周拖曳</text>
  `;

  let info = "";
  if (a === 0 || a === 90 || a === 180 || a === 270) {
    info = `📍 象限角 $${a}^\\circ$（座標軸上看函數值）｜諧音：$\\sin$「擰一擰衣服」($0,1,0,-1$)；$\\cos$「依林附依林」($1,0,-1,0$)`;
  } else if (a < 90) {
    info = `📍 同界角 $${a}^\\circ \\to$ 第一象限（ALL 全正：$\\sin+,\\;\\cos+,\\;\\tan+$）`;
  } else if (a < 180) {
    info = `📍 同界角 $${a}^\\circ \\to$ 第二象限（$\\sin+,\\;\\cos-,\\;\\tan-$）`;
  } else if (a < 270) {
    info = `📍 同界角 $${a}^\\circ \\to$ 第三象限（$\\tan+,\\;\\sin-,\\;\\cos-$）`;
  } else {
    info = `📍 同界角 $${a}^\\circ \\to$ 第四象限（$\\cos+,\\;\\sin-,\\;\\tan-$）`;
  }
  const qEl = document.getElementById("uQuadInfo");
  qEl.innerHTML = info;
  texRender(qEl);
}
document.getElementById("unitAngle").addEventListener("input", () => {
  drawUnitCircle();
  drawSignGraph();
});

// ===== 1-3 NEW: Sign Graph Memory Method =====
let signGraphFn = "sin";
function setSignGraph(fn) {
  signGraphFn = fn;
  document.getElementById("sgBtnSin").classList.toggle("active", fn === "sin");
  document.getElementById("sgBtnCos").classList.toggle("active", fn === "cos");
  document.getElementById("sgBtnTan").classList.toggle("active", fn === "tan");
  drawSignGraph();
}
function drawSignGraph() {
  const canvas = document.getElementById("signGraphCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const padL = 46, padR = 26, padT = 28, padB = 34;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const sx = (deg) => padL + (deg / 360) * plotW;
  const yMax = signGraphFn === "tan" ? 3.2 : 1.35;
  const sy = (y) => padT + plotH / 2 - (y / yMax) * (plotH / 2);

  const quadInfo = {
    sin: [true, true, false, false],
    cos: [true, false, false, true],
    tan: [true, false, true, false]
  };
  const colors = {
    sin: { stroke: "#2563eb", pos: "rgba(37,99,235,0.12)", neg: "rgba(225,29,72,0.06)" },
    cos: { stroke: "#059669", pos: "rgba(5,150,105,0.12)", neg: "rgba(225,29,72,0.06)" },
    tan: { stroke: "#7c3aed", pos: "rgba(124,58,237,0.12)", neg: "rgba(225,29,72,0.06)" }
  }[signGraphFn];

  const qNames = ["第一象限 I", "第二象限 II", "第三象限 III", "第四象限 IV"];
  for (let q = 0; q < 4; q++) {
    const x0 = sx(q * 90), x1 = sx((q + 1) * 90);
    const isPos = quadInfo[signGraphFn][q];
    ctx.fillStyle = isPos ? colors.pos : colors.neg;
    ctx.fillRect(x0, padT, x1 - x0, plotH);

    // Quadrant divider
    ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x0, padT); ctx.lineTo(x0, padT + plotH); ctx.stroke();

    // Quadrant label & +/- badge
    ctx.fillStyle = "#334155"; ctx.font = "bold 12px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(qNames[q], (x0 + x1) / 2, padT - 8);
    ctx.fillStyle = isPos ? colors.stroke : "#e11d48";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText(isPos ? "＋（在 x 軸上方）" : "－（在 x 軸下方）", (x0 + x1) / 2, isPos ? padT + 22 : padT + plotH - 12);
  }
  ctx.strokeStyle = "#cbd5e1";
  ctx.beginPath(); ctx.moveTo(sx(360), padT); ctx.lineTo(sx(360), padT + plotH); ctx.stroke();

  // X-axis
  ctx.strokeStyle = "#334155"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(padL, sy(0)); ctx.lineTo(sx(360), sy(0)); ctx.stroke();

  // Degree labels
  ctx.fillStyle = "#475569"; ctx.font = "bold 12px sans-serif"; ctx.textAlign = "center";
  [0, 90, 180, 270, 360].forEach((d) => ctx.fillText(d + "°", sx(d), padT + plotH + 20));

  // Asymptotes for tan
  if (signGraphFn === "tan") {
    ctx.strokeStyle = "#94a3b8"; ctx.setLineDash([5, 5]); ctx.lineWidth = 1.5;
    [90, 270].forEach((d) => {
      ctx.beginPath(); ctx.moveTo(sx(d), padT); ctx.lineTo(sx(d), padT + plotH); ctx.stroke();
    });
    ctx.setLineDash([]);
  }

  // Curve
  ctx.strokeStyle = colors.stroke; ctx.lineWidth = 3.5;
  ctx.beginPath();
  let down = false;
  for (let d = 0; d <= 360; d += 1) {
    const r = d * DEG;
    const y = signGraphFn === "sin" ? Math.sin(r) : signGraphFn === "cos" ? Math.cos(r) : Math.tan(r);
    if (Math.abs(y) > yMax) { down = false; continue; }
    if (!down) { ctx.moveTo(sx(d), sy(y)); down = true; }
    else ctx.lineTo(sx(d), sy(y));
  }
  ctx.stroke();

  // Synced current angle marker
  const curDeg = norm360(+document.getElementById("unitAngle").value);
  const cx = sx(curDeg);
  ctx.strokeStyle = "#e11d48"; ctx.setLineDash([4, 4]); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx, padT); ctx.lineTo(cx, padT + plotH); ctx.stroke();
  ctx.setLineDash([]);

  const curVal = signGraphFn === "sin" ? Math.sin(curDeg * DEG) : signGraphFn === "cos" ? Math.cos(curDeg * DEG) : Math.tan(curDeg * DEG);
  if (Math.abs(curVal) <= yMax) {
    ctx.fillStyle = "#e11d48";
    ctx.beginPath(); ctx.arc(cx, sy(curVal), 6, 0, Math.PI * 2); ctx.fill();
  }

  const summaries = {
    sin: `<strong>$\\sin\\theta$ 圖解法結論：</strong>波峰在 $0^\\circ \\sim 180^\\circ$（<b>第 I、II 象限</b>），曲線在 $x$ 軸<b>上方 $\\implies$ 正（$+$）</b>；$180^\\circ \\sim 360^\\circ$（第 III、IV 象限）在下方 $\\implies$ 負（$-$）。`,
    cos: `<strong>$\\cos\\theta$ 圖解法結論：</strong>從 $1$ 開始往下掉，在 $0^\\circ \\sim 90^\\circ$ 與 $270^\\circ \\sim 360^\\circ$（<b>第 I、IV 象限</b>）於 $x$ 軸<b>上方 $\\implies$ 正（$+$）</b>；第 II、III 象限在下方 $\\implies$ 負（$-$）。`,
    tan: `<strong>$\\tan\\theta$ 圖解法結論：</strong>週期 $180^\\circ$，每段遞增，在 $0^\\circ \\sim 90^\\circ$ 與 $180^\\circ \\sim 270^\\circ$（<b>第 I、III 象限</b>）於 $x$ 軸<b>上方 $\\implies$ 正（$+$）</b>；第 II、IV 象限在下方 $\\implies$ 負（$-$）。`
  };
  const sumEl = document.getElementById("signGraphSummary");
  sumEl.innerHTML = summaries[signGraphFn];
  texRender(sumEl);
}

// ===== 1-3 奇變偶不變 Converter =====
function quickConvert(fn, ang) {
  document.getElementById("convFunc").value = fn;
  document.getElementById("convAngle").value = ang;
  renderConverter();
}
function signOfFunc(fn, quad) {
  if (quad === 1) return "+";
  if (fn === "sin") return (quad === 2) ? "+" : "-";
  if (fn === "cos") return (quad === 4) ? "+" : "-";
  return (quad === 3) ? "+" : "-";
}
function renderConverter() {
  const fn = document.getElementById("convFunc").value;
  const raw = parseFloat(document.getElementById("convAngle").value) || 0;
  const a = norm360(raw);
  const steps = [];

  if (a % 90 === 0) {
    const idx = a / 90;
    const vals = {
      sin: ["0", "1", "0", "-1"],
      cos: ["1", "0", "-1", "0"],
      tan: ["0", "\\text{無意義}", "0", "\\text{無意義}"]
    };
    steps.push(`同界角化簡：$${raw}^\\circ \\to ${a}^\\circ$（座標軸上的象限角）`);
    steps.push(`直接套用諧音口訣：$\\sin$「擰一擰衣服」、$\\cos$「依林附依林」`);
    steps.push(`結論：<b class="c-${fn}">$\\${fn}(${raw}^\\circ) = ${vals[fn][idx]}$</b>`);
  } else {
    const quad = Math.floor(a / 90) + 1;
    const sign = signOfFunc(fn, quad);
    const refEven = (quad === 2) ? 180 - a : (quad === 3) ? a - 180 : (quad === 4) ? 360 - a : a;
    const baseEven = (quad === 4) ? 360 : (quad === 1 ? 0 : 180);
    const signOpEven = (quad === 3 || quad === 1) ? "+" : "-";
    const exact = EXACT_TEX[refEven];
    const sPrefix = sign === "-" ? "-" : "";
    const finalTex = exact ? (exact[fn] === "0" ? "0" : `${sPrefix}${exact[fn]}`) : `${sPrefix}\\${fn} ${refEven}^\\circ`;

    steps.push(`① 同界角與象限：$${raw}^\\circ \\to ${a}^\\circ$，位於 <b>第 ${quad} 象限</b>`);
    steps.push(`② 偶數軸路徑（$180^\\circ/360^\\circ$，去尾 $0$ 為 $18/36$ 偶數 $\\to$ <b>函數不變</b>）：<br>$\\${fn}(${a}^\\circ) = \\${fn}(${baseEven}^\\circ ${signOpEven} ${refEven}^\\circ)$`);
    steps.push(`③ 才字法／圖解法判正負：第 ${quad} 象限的 <b class="c-${fn}">$\\${fn}$ 為「${sign === "-" ? "−" : "+"}」</b> $\\to$ $${sPrefix}\\${fn} ${refEven}^\\circ$`);
    if (fn !== "tan" && quad > 1) {
      const baseOdd = (quad <= 2) ? 90 : 270;
      const opOdd = (quad === 2 || quad === 4) ? "+" : "-";
      const refOdd = Math.abs(a - baseOdd);
      const coFn = fn === "sin" ? "cos" : "sin";
      steps.push(`④ 奇數軸另一路徑（$${baseOdd}^\\circ$，去尾 $0$ 為 $${baseOdd/10}$ 奇數 $\\to$ <b>$\\${fn}$ 變 $\\${coFn}$</b>）：<br>$\\${fn}(${baseOdd}^\\circ ${opOdd} ${refOdd}^\\circ) = ${sPrefix}\\${coFn} ${refOdd}^\\circ$`);
    }
    steps.push(`✅ 最終結果：<b class="c-${fn}" style="font-size:17px;">$\\${fn}(${raw}^\\circ) = ${finalTex}$</b>`);
  }

  const el = document.getElementById("convSteps");
  el.innerHTML = steps.map((s, i) =>
    `<div class="step-item"><div class="step-num">${i + 1}</div><div>${s}</div></div>`
  ).join("");
  texRender(el);
}

// ===== 1-4 Waveforms =====
let waveFunc = "sin";
function setWaveFunc(fn) {
  waveFunc = fn;
  document.getElementById("wfSin").classList.toggle("active", fn === "sin");
  document.getElementById("wfCos").classList.toggle("active", fn === "cos");
  document.getElementById("wfTan").classList.toggle("active", fn === "tan");
  drawWave();
}
function drawWave() {
  const canvas = document.getElementById("waveCanvas");
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  const A = +document.getElementById("wfA").value;
  const k = +document.getElementById("wfK").value;
  const h = +document.getElementById("wfH").value;
  const D = +document.getElementById("wfD").value;
  const showRef = document.getElementById("wfShowRef").checked;

  document.getElementById("wfAVal").textContent = A;
  document.getElementById("wfKVal").textContent = k;
  document.getElementById("wfHVal").textContent = h === 0 ? "0" : (h / Math.PI).toFixed(2) + "π";
  document.getElementById("wfDVal").textContent = D;

  const periodTex = waveFunc === "tan" ? (k === 1 ? "\\pi" : `${(1/k).toFixed(2)}\\pi`) : (k === 1 ? "2\\pi" : `${(2/k).toFixed(2)}\\pi`);
  const rangeTex = waveFunc === "tan" ? "\\mathbb{R}" : `[${(D - A).toFixed(1)},\\;${(D + A).toFixed(1)}]`;
  const hStr = Math.abs(h) < 0.01 ? "" : (h > 0 ? ` - ${(h/Math.PI).toFixed(2)}\\pi` : ` + ${(-h/Math.PI).toFixed(2)}\\pi`);
  const dStr = D === 0 ? "" : (D > 0 ? ` + ${D}` : ` - ${-D}`);
  const eqEl = document.getElementById("wfEq");
  const pEl = document.getElementById("wfPeriod");
  const rEl = document.getElementById("wfRange");
  eqEl.innerHTML = waveFunc === "tan" ? `$y = \\tan(${k===1?"":k}x)$` : `$y = ${A===1?"":A}\\${waveFunc}(${k===1?"":k}x${hStr})${dStr}$`;
  pEl.innerHTML = `$${periodTex}$`;
  rEl.innerHTML = `$${rangeTex}$`;
  texRender(eqEl); texRender(pEl); texRender(rEl);

  ctx.clearRect(0, 0, W, H);
  const xMin = -2 * Math.PI, xMax = 2 * Math.PI;
  const yMin = -4, yMax = 4;
  const sx = (x) => ((x - xMin) / (xMax - xMin)) * W;
  const sy = (y) => H - ((y - yMin) / (yMax - yMin)) * H;

  ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 1;
  for (let gx = -2; gx <= 2; gx += 0.5) {
    const px = sx(gx * Math.PI);
    ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, H); ctx.stroke();
  }
  for (let gy = -3; gy <= 3; gy++) {
    const py = sy(gy);
    ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(W, py); ctx.stroke();
  }

  ctx.strokeStyle = "#475569"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(0, sy(0)); ctx.lineTo(W, sy(0)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx(0), 0); ctx.lineTo(sx(0), H); ctx.stroke();

  ctx.fillStyle = "#475569"; ctx.font = "bold 12px sans-serif";
  [["−2π",-2],["−π",-1],["π/2",0.5],["π",1],["3π/2",1.5],["2π",2]].forEach(([lbl, v]) => {
    ctx.fillText(lbl, sx(v * Math.PI) - 10, sy(0) + 16);
  });

  if (showRef && waveFunc !== "tan") {
    ctx.strokeStyle = "rgba(148,163,184,0.6)";
    ctx.setLineDash([6, 5]); ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= W; i += 2) {
      const x = xMin + (i / W) * (xMax - xMin);
      const y = waveFunc === "sin" ? Math.sin(x) : Math.cos(x);
      i === 0 ? ctx.moveTo(i, sy(y)) : ctx.lineTo(i, sy(y));
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }

  const color = waveFunc === "sin" ? "#2563eb" : waveFunc === "cos" ? "#059669" : "#7c3aed";
  ctx.strokeStyle = color; ctx.lineWidth = 3.2;
  ctx.beginPath();
  let penDown = false;
  for (let i = 0; i <= W; i += 2) {
    const x = xMin + (i / W) * (xMax - xMin);
    let y;
    if (waveFunc === "sin") y = A * Math.sin(k * x - h) + D;
    else if (waveFunc === "cos") y = A * Math.cos(k * x - h) + D;
    else y = Math.tan(k * x);
    if (Math.abs(y) > 8) { penDown = false; continue; }
    if (!penDown) { ctx.moveTo(i, sy(y)); penDown = true; }
    else ctx.lineTo(i, sy(y));
  }
  ctx.stroke();
}
["wfA","wfK","wfH","wfD","wfShowRef"].forEach((id) => {
  document.getElementById(id).addEventListener("input", drawWave);
});

// ===== 2-1 Laws (SAS / SSS Heron / SSA Ambiguous) & Centers =====
let lawMode = "sas";
function setLawMode(mode) {
  lawMode = mode;
  document.getElementById("lawModeSAS").classList.toggle("active", mode === "sas");
  document.getElementById("lawModeSSS").classList.toggle("active", mode === "sss");
  document.getElementById("lawModeSSA").classList.toggle("active", mode === "ssa");
  document.getElementById("lawCtrlSAS").style.display = mode === "sas" ? "block" : "none";
  document.getElementById("lawCtrlSSS").style.display = mode === "sss" ? "block" : "none";
  document.getElementById("lawCtrlSSA").style.display = mode === "ssa" ? "block" : "none";
  drawLawTri();
}
function setSSSPreset(a, b, c) {
  document.getElementById("sssA").value = a;
  document.getElementById("sssB").value = b;
  document.getElementById("sssC").value = c;
  drawLawTri();
}
function setSSAPreset(ang, b, a) {
  document.getElementById("ssaAng").value = ang;
  document.getElementById("ssaB").value = b;
  document.getElementById("ssaA").value = a;
  drawLawTri();
}

function drawLawTri() {
  const svg = document.getElementById("lawSvg");
  const fOut = document.getElementById("lawFormulaOut");
  const k1L = document.getElementById("lawKpi1Lbl");
  const k2L = document.getElementById("lawKpi2Lbl");
  const k3L = document.getElementById("lawKpi3Lbl");
  const k1V = document.getElementById("lawAOut");
  const k2V = document.getElementById("lawAreaOut");
  const k3V = document.getElementById("lawROut");

  if (lawMode === "sas") {
    const b = +document.getElementById("lawB").value;
    const c = +document.getElementById("lawC").value;
    const Adeg = +document.getElementById("lawA").value;
    document.getElementById("lawBVal").textContent = b;
    document.getElementById("lawCVal").textContent = c;
    document.getElementById("lawAVal").textContent = Adeg + "°";

    const Arad = Adeg * DEG;
    const a = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(Arad));
    const area = 0.5 * b * c * Math.sin(Arad);
    const R = a / (2 * Math.sin(Arad));

    k1L.innerHTML = "對邊 $a$（餘弦）"; k1V.textContent = a.toFixed(2);
    k2L.innerHTML = "面積 $\\Delta=\\frac{1}{2}bc\\sin A$"; k2V.textContent = area.toFixed(2);
    k3L.innerHTML = "外接圓半徑 $R$"; k3V.textContent = R.toFixed(2);

    const pts = [{ x: 0, y: 0 }, { x: c, y: 0 }, { x: b * Math.cos(Arad), y: b * Math.sin(Arad) }];
    const minX = Math.min(...pts.map(p => p.x)), maxX = Math.max(...pts.map(p => p.x));
    const minY = Math.min(...pts.map(p => p.y)), maxY = Math.max(...pts.map(p => p.y));
    const scale = Math.min(240 / (maxX - minX + 0.1), 170 / (maxY - minY + 0.1));
    const ox = 190 - ((minX + maxX) / 2) * scale;
    const oy = 148 + ((minY + maxY) / 2) * scale;
    const P = pts.map(p => ({ x: ox + p.x * scale, y: oy - p.y * scale }));

    svg.innerHTML = `
      <polygon points="${P[0].x},${P[0].y} ${P[1].x},${P[1].y} ${P[2].x},${P[2].y}" fill="rgba(5,150,105,0.1)" stroke="#059669" stroke-width="2.6"/>
      <line x1="${P[1].x}" y1="${P[1].y}" x2="${P[2].x}" y2="${P[2].y}" stroke="#2563eb" stroke-width="3.4"/>
      <text x="${P[0].x-14}" y="${P[0].y+16}" font-size="13" font-weight="800">A (${Adeg}°)</text>
      <text x="${P[1].x+6}" y="${P[1].y+16}" font-size="13" font-weight="800">B</text>
      <text x="${P[2].x}" y="${P[2].y-10}" font-size="13" font-weight="800" text-anchor="middle">C</text>
      <text x="${(P[0].x+P[1].x)/2}" y="${P[0].y+18}" font-size="13" font-weight="700" fill="#059669" text-anchor="middle">c = ${c}</text>
      <text x="${(P[0].x+P[2].x)/2-18}" y="${(P[0].y+P[2].y)/2}" font-size="13" font-weight="700" fill="#059669">b = ${b}</text>
      <text x="${(P[1].x+P[2].x)/2+18}" y="${(P[1].y+P[2].y)/2}" font-size="13" font-weight="800" fill="#2563eb">a ≈ ${a.toFixed(2)}</text>
    `;
    fOut.innerHTML = `<b>SAS 計算：</b>$a = \\sqrt{${b}^2 + ${c}^2 - 2(${b})(${c})\\cos ${Adeg}^\\circ} \\approx ${a.toFixed(2)}$；$R = \\dfrac{a}{2\\sin A} \\approx ${R.toFixed(2)}$`;
  } else if (lawMode === "sss") {
    const a = +document.getElementById("sssA").value;
    const b = +document.getElementById("sssB").value;
    const c = +document.getElementById("sssC").value;
    document.getElementById("sssAVal").textContent = a;
    document.getElementById("sssBVal").textContent = b;
    document.getElementById("sssCVal").textContent = c;

    const valid = (a + b > c) && (b + c > a) && (c + a > b);
    k1L.innerHTML = "半周長 $s=\\frac{a+b+c}{2}$";
    k2L.innerHTML = "海龍面積 $\\Delta$";
    k3L.innerHTML = "最大角（餘弦）";

    if (!valid) {
      k1V.textContent = ((a + b + c) / 2).toFixed(1);
      k2V.textContent = "無法構成";
      k3V.textContent = "無解";
      svg.innerHTML = `<text x="190" y="135" font-size="15" font-weight="800" fill="#e11d48" text-anchor="middle">❌ 兩小邊和 ≤ 最大邊，無法構成三角形！</text>`;
      fOut.innerHTML = `<b>三角不等式不成立：</b>$a=${a}, b=${b}, c=${c}$ 不滿足任兩邊和大於第三邊。`;
    } else {
      const s = (a + b + c) / 2;
      const area = Math.sqrt(s * (s - a) * (s - b) * (s - c));
      const A = Math.acos((b*b + c*c - a*a) / (2*b*c)) / DEG;
      const B = Math.acos((a*a + c*c - b*b) / (2*a*c)) / DEG;
      const C = 180 - A - B;
      const maxAng = Math.max(A, B, C);
      const triType = Math.abs(maxAng - 90) < 0.2 ? "直角" : maxAng > 90 ? "鈍角" : "銳角";

      k1V.textContent = s.toFixed(1);
      k2V.textContent = area.toFixed(2);
      k3V.textContent = `${maxAng.toFixed(1)}° (${triType})`;

      const Arad = A * DEG;
      const pts = [{ x: 0, y: 0 }, { x: c, y: 0 }, { x: b * Math.cos(Arad), y: b * Math.sin(Arad) }];
      const minX = Math.min(...pts.map(p => p.x)), maxX = Math.max(...pts.map(p => p.x));
      const minY = Math.min(...pts.map(p => p.y)), maxY = Math.max(...pts.map(p => p.y));
      const scale = Math.min(240 / (maxX - minX + 0.1), 165 / (maxY - minY + 0.1));
      const ox = 190 - ((minX + maxX) / 2) * scale;
      const oy = 148 + ((minY + maxY) / 2) * scale;
      const P = pts.map(p => ({ x: ox + p.x * scale, y: oy - p.y * scale }));

      svg.innerHTML = `
        <polygon points="${P[0].x},${P[0].y} ${P[1].x},${P[1].y} ${P[2].x},${P[2].y}" fill="rgba(124,58,237,0.1)" stroke="#7c3aed" stroke-width="2.8"/>
        <text x="${P[0].x-10}" y="${P[0].y+16}" font-size="12" font-weight="800">A (${A.toFixed(1)}°)</text>
        <text x="${P[1].x+4}" y="${P[1].y+16}" font-size="12" font-weight="800">B (${B.toFixed(1)}°)</text>
        <text x="${P[2].x}" y="${P[2].y-10}" font-size="12" font-weight="800" text-anchor="middle">C (${C.toFixed(1)}°)</text>
        <text x="${(P[0].x+P[1].x)/2}" y="${P[0].y+18}" font-size="13" font-weight="800" fill="#7c3aed" text-anchor="middle">c=${c}</text>
        <text x="${(P[0].x+P[2].x)/2-14}" y="${(P[0].y+P[2].y)/2}" font-size="13" font-weight="800" fill="#7c3aed">b=${b}</text>
        <text x="${(P[1].x+P[2].x)/2+14}" y="${(P[1].y+P[2].y)/2}" font-size="13" font-weight="800" fill="#7c3aed">a=${a}</text>
      `;
      fOut.innerHTML = `<b>海龍公式：</b>$s = \\frac{${a}+${b}+${c}}{2} = ${s.toFixed(1)}$，$\\Delta = \\sqrt{${s.toFixed(1)}(${(s-a).toFixed(1)})(${(s-b).toFixed(1)})(${(s-c).toFixed(1)})} \\approx \\mathbf{${area.toFixed(2)}}$`;
    }
  } else {
    // SSA Ambiguous Case Visualizer
    const Adeg = +document.getElementById("ssaAng").value;
    const b = +document.getElementById("ssaB").value;
    const a = +document.getElementById("ssaA").value;
    document.getElementById("ssaAngVal").textContent = Adeg + "°";
    document.getElementById("ssaBVal").textContent = b;
    document.getElementById("ssaAVal").textContent = a;

    const Arad = Adeg * DEG;
    const h = b * Math.sin(Arad);
    let count = 0, desc = "";
    if (Adeg < 90) {
      if (a < h - 0.05) { count = 0; desc = "$a < h$，對邊太短碰不到底邊 $\\implies$ <b>無解（0 解）</b>"; }
      else if (Math.abs(a - h) <= 0.05) { count = 1; desc = "$a = h$，剛好垂直底邊成直角三角形 $\\implies$ <b>唯一解（1 解）</b>"; }
      else if (a < b) { count = 2; desc = "$h < a < b$，圓弧與底邊交於 $B_1, B_2$ 兩點 $\\implies$ <b>兩解（銳角與鈍角各一）</b>！"; }
      else { count = 1; desc = "$a \\ge b$，只會在正向底邊交於一點 $\\implies$ <b>唯一解（1 解）</b>"; }
    } else {
      if (a > b) { count = 1; desc = "$\\angle A \\ge 90^\\circ$ 且 $a > b \\implies$ <b>唯一解（1 解）</b>"; }
      else { count = 0; desc = "$\\angle A \\ge 90^\\circ$ 且 $a \\le b \\implies$ <b>無解（0 解）</b>"; }
    }

    k1L.innerHTML = "高 $h = b\\sin A$"; k1V.textContent = h.toFixed(2);
    k2L.innerHTML = "對邊 $a$ 與 $h, b$"; k2V.textContent = `a=${a}, b=${b}`;
    k3L.innerHTML = "三角形解的個數"; k3V.textContent = count === 0 ? "0 解 (無解)" : count === 1 ? "1 解 (唯一)" : "2 解 (兩解!)";

    const ax = 70, ay = 220, sc = 16;
    const cx = ax + b * Math.cos(Arad) * sc, cy = ay - b * Math.sin(Arad) * sc;
    const rPx = a * sc;
    let solsSvg = "";
    if (count > 0) {
      const dx = Math.sqrt(Math.max(0, a*a - h*h));
      const x1 = b * Math.cos(Arad) + dx;
      const x2 = b * Math.cos(Arad) - dx;
      if (x1 > 0.05) {
        const bx1 = ax + x1 * sc;
        solsSvg += `<line x1="${cx}" y1="${cy}" x2="${bx1}" y2="${ay}" stroke="#2563eb" stroke-width="3.2"/>
                    <circle cx="${bx1}" cy="${ay}" r="5" fill="#2563eb"/>
                    <text x="${bx1}" y="${ay+18}" font-size="12" font-weight="800" fill="#2563eb" text-anchor="middle">${count===2?"B₁":"B"}</text>`;
      }
      if (count === 2 && x2 > 0.05) {
        const bx2 = ax + x2 * sc;
        solsSvg += `<line x1="${cx}" y1="${cy}" x2="${bx2}" y2="${ay}" stroke="#e11d48" stroke-width="3.2"/>
                    <circle cx="${bx2}" cy="${ay}" r="5" fill="#e11d48"/>
                    <text x="${bx2}" y="${ay+18}" font-size="12" font-weight="800" fill="#e11d48" text-anchor="middle">B₂</text>`;
      }
    }

    svg.innerHTML = `
      <line x1="28" y1="${ay}" x2="360" y2="${ay}" stroke="#64748b" stroke-width="2"/>
      <circle cx="${cx}" cy="${cy}" r="${rPx}" fill="none" stroke="rgba(225,29,72,0.28)" stroke-dasharray="5 4" stroke-width="1.8"/>
      <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${ay}" stroke="#94a3b8" stroke-dasharray="4 3" stroke-width="1.8"/>
      <line x1="${ax}" y1="${ay}" x2="${cx}" y2="${cy}" stroke="#059669" stroke-width="3.2"/>
      ${solsSvg}
      <circle cx="${ax}" cy="${ay}" r="4.5" fill="#0f172a"/>
      <circle cx="${cx}" cy="${cy}" r="4.5" fill="#0f172a"/>
      <text x="${ax-14}" y="${ay+16}" font-size="12" font-weight="800">A (${Adeg}°)</text>
      <text x="${cx}" y="${cy-10}" font-size="12" font-weight="800" text-anchor="middle">C</text>
      <text x="${(ax+cx)/2-14}" y="${(ay+cy)/2-4}" font-size="12" font-weight="800" fill="#059669">b=${b}</text>
      <text x="${cx+6}" y="${(cy+ay)/2}" font-size="11" font-weight="700" fill="#64748b">h=${h.toFixed(1)}</text>
    `;
    fOut.innerHTML = `<b>SSA 判別結果：</b>${desc}`;
  }
  texRender(document.getElementById("lawKpiGrid"));
  texRender(fOut);
}
["lawB","lawC","lawA","sssA","sssB","sssC","ssaAng","ssaB","ssaA"].forEach(id => {
  document.getElementById(id).addEventListener("input", drawLawTri);
});

const CENTERS = [
  { key: "I", name: "內心 $I$", short: "三分內", img: "assets/center-I.webp", color: "var(--accent)", bg: "var(--accent-bg)",
    detail: "<b>內心 $I$（三分內）</b><br>• 定義：三條<b>內角平分線</b>交點<br>• 性質：<b>到三邊距離相等</b>（即內切圓圓心，口訣：圓內切 $\\leftrightarrow$ 形外切）<br>• 面積關係：$\\Delta = \\frac{1}{2}(a+b+c)r = sr$（$r$ 為內切圓半徑）" },
  { key: "G", name: "重心 $G$", short: "三中重", img: "assets/center-G.webp", color: "var(--sin)", bg: "var(--sin-bg)",
    detail: "<b>重心 $G$（三中重）</b><br>• 定義：三條<b>中線</b>交點<br>• 性質：<b>頂點到重心 $:$ 重心到對邊中點 $= 2:1$</b><br>• 物理意義：均質三角形薄板的平衡點（質心），將三角形等分為 6 塊等面積小三角形" },
  { key: "O", name: "外心 $O$", short: "三中垂外", img: "assets/center-O.webp", color: "var(--cos)", bg: "var(--cos-bg)",
    detail: "<b>外心 $O$（三中垂外）</b><br>• 定義：三邊<b>中垂線</b>交點<br>• 性質：<b>到三頂點距離相等</b>（即外接圓圓心，口訣：圓外接 $\\leftrightarrow$ 形內接）<br>• 與正弦定理連動：$\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R$（$R$ 為外接圓半徑）" },
  { key: "H", name: "垂心 $H$", short: "三高垂", img: "assets/center-H.webp", color: "var(--tan)", bg: "var(--tan-bg)",
    detail: "<b>垂心 $H$（三高垂）</b><br>• 定義：三條<b>高線</b>的交點<br>• 位置特性：銳角三角形在內部、直角三角形在直角頂點、鈍角三角形在外部" }
];
const centerGrid = document.getElementById("centerGrid");
function selectCenter(idx) {
  document.querySelectorAll(".mem-card").forEach((c, i) => c.classList.toggle("selected", i === idx));
  const imgEl = document.getElementById("centerImg");
  if (imgEl) imgEl.src = CENTERS[idx].img;
  const det = document.getElementById("centerDetail");
  det.innerHTML = CENTERS[idx].detail;
  texRender(det);
}
CENTERS.forEach((ct, i) => {
  const d = document.createElement("div");
  d.className = "mem-card";
  d.style.background = ct.bg;
  d.style.color = ct.color;
  d.innerHTML = `<div style="font-size:18px;font-weight:900;">${ct.name}</div><div style="font-size:13px;font-weight:700;margin-top:4px;color:var(--text);">口訣：${ct.short}</div>`;
  d.addEventListener("click", () => selectCenter(i));
  centerGrid.appendChild(d);
});
selectCenter(0);

// ===== 2-2 Surveying =====
function drawElev() {
  const d = +document.getElementById("elevD").value;
  const alpha = +document.getElementById("elevAlpha").value;
  const beta = +document.getElementById("elevBeta").value;
  document.getElementById("elevDVal").textContent = d + " m";
  document.getElementById("elevAlphaVal").textContent = alpha + "°";
  document.getElementById("elevBetaVal").textContent = beta + "°";

  const h1 = d * Math.tan(beta * DEG);
  const h2 = d * Math.tan(alpha * DEG);
  document.getElementById("elevH1").textContent = h1.toFixed(1) + " m";
  document.getElementById("elevH2").textContent = h2.toFixed(1) + " m";
  document.getElementById("elevHTot").textContent = (h1 + h2).toFixed(1) + " m";

  const ex = 58, ey = 166, bx = 292;
  const scale = 2.4;
  const topY = Math.max(22, ey - h2 * scale);
  const botY = Math.min(238, ey + h1 * scale);

  document.getElementById("elevSvg").innerHTML = `
    <line x1="18" y1="${botY}" x2="365" y2="${botY}" stroke="#94a3b8" stroke-width="2"/>
    <rect x="${bx}" y="${topY}" width="26" height="${botY-topY}" fill="rgba(124,58,237,0.14)" stroke="#7c3aed" stroke-width="2"/>
    <!-- 水平線與直角記號 -->
    <line x1="${ex}" y1="${ey}" x2="${bx}" y2="${ey}" stroke="#475569" stroke-width="1.8" stroke-dasharray="5 4"/>
    <rect x="${bx-10}" y="${ey-10}" width="10" height="10" fill="none" stroke="#475569" stroke-width="1.4"/>
    <!-- 仰角與俯角視線 -->
    <line x1="${ex}" y1="${ey}" x2="${bx}" y2="${topY}" stroke="#2563eb" stroke-width="2.8"/>
    <line x1="${ex}" y1="${ey}" x2="${bx}" y2="${botY}" stroke="#059669" stroke-width="2.8"/>
    <!-- 建物右側 h2 (上) 與 h1 (下) 標註線 -->
    <line x1="${bx+34}" y1="${topY}" x2="${bx+34}" y2="${ey}" stroke="#2563eb" stroke-width="2.5"/>
    <line x1="${bx+30}" y1="${topY}" x2="${bx+38}" y2="${topY}" stroke="#2563eb" stroke-width="2"/>
    <line x1="${bx+30}" y1="${ey}" x2="${bx+38}" y2="${ey}" stroke="#475569" stroke-width="2"/>
    <text x="${bx+42}" y="${(topY+ey)/2 + 4}" font-size="12.5" font-weight="900" fill="#2563eb">h₂</text>

    <line x1="${bx+34}" y1="${ey}" x2="${bx+34}" y2="${botY}" stroke="#059669" stroke-width="2.5"/>
    <line x1="${bx+30}" y1="${botY}" x2="${bx+38}" y2="${botY}" stroke="#059669" stroke-width="2"/>
    <text x="${bx+42}" y="${(ey+botY)/2 + 4}" font-size="12.5" font-weight="900" fill="#059669">h₁</text>

    <circle cx="${ex}" cy="${ey}" r="5.5" fill="#e11d48"/>
    <text x="${ex-8}" y="${ey-12}" font-size="12" font-weight="800" text-anchor="middle">觀察者</text>
    <text x="${ex+72}" y="${ey-18}" font-size="12" font-weight="800" fill="#2563eb">仰角 α=${alpha}°</text>
    <text x="${ex+72}" y="${ey+26}" font-size="12" font-weight="800" fill="#059669">俯角 β=${beta}°</text>
    <text x="${(ex+bx)/2+16}" y="${ey-5}" font-size="12" font-weight="700" fill="#475569" text-anchor="middle">d = ${d} m</text>
  `;
}
["elevD","elevAlpha","elevBeta"].forEach(id => document.getElementById(id).addEventListener("input", drawElev));

function formatCompassLabel(deg) {
  const d = Math.round(norm360(deg)) % 360;
  if (d === 0) return "正北";
  if (d === 45) return "東北（北 $45^\\circ$ 東）";
  if (d === 90) return "正東";
  if (d === 135) return "東南（南 $45^\\circ$ 東）";
  if (d === 180) return "正南";
  if (d === 225) return "西南（南 $45^\\circ$ 西）";
  if (d === 270) return "正西";
  if (d === 315) return "西北（北 $45^\\circ$ 西）";
  if (d < 90) return `北 $${d}^\\circ$ 東`;
  if (d < 180) return `南 $${180 - d}^\\circ$ 東`;
  if (d < 270) return `南 $${d - 180}^\\circ$ 西`;
  return `北 $${360 - d}^\\circ$ 西`;
}

function setCompass(bearingDeg) {
  const d = Math.round(norm360(bearingDeg)) % 360;
  const slider = document.getElementById("compassSlider");
  if (slider) slider.value = d;
  const valEl = document.getElementById("compassSliderVal");
  if (valEl) valEl.textContent = d + "°";

  const rad = (d - 90) * DEG;
  const cx = 160, cy = 128, R = 88;
  const px = cx + R * Math.cos(rad), py = cy + R * Math.sin(rad);

  // 15° tick marks around the compass
  let ticks = "";
  for (let a = 0; a < 360; a += 15) {
    const tr = (a - 90) * DEG;
    const isMajor = a % 45 === 0;
    const r0 = isMajor ? R - 8 : R - 4;
    ticks += `<line x1="${cx+r0*Math.cos(tr)}" y1="${cy+r0*Math.sin(tr)}" x2="${cx+R*Math.cos(tr)}" y2="${cy+R*Math.sin(tr)}" stroke="${isMajor?'#64748b':'#cbd5e1'}" stroke-width="${isMajor?1.8:1.2}"/>`;
  }

  document.getElementById("compassSvg").innerHTML = `
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
    ${ticks}
    <line x1="${cx}" y1="${cy-R-8}" x2="${cx}" y2="${cy+R+8}" stroke="#64748b" stroke-width="1.5"/>
    <line x1="${cx-R-8}" y1="${cy}" x2="${cx+R+8}" y2="${cy}" stroke="#64748b" stroke-width="1.5"/>
    <line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" stroke="#e11d48" stroke-width="3.6" stroke-linecap="round"/>
    <circle cx="${px}" cy="${py}" r="14" fill="rgba(225,29,72,0.16)" style="cursor:grab;"/>
    <circle cx="${px}" cy="${py}" r="6.5" fill="#e11d48" stroke="#fff" stroke-width="2" style="cursor:grab;"/>
    <text x="${cx}" y="${cy-R-14}" font-size="13" font-weight="800" text-anchor="middle">北 N (0°)</text>
    <text x="${cx}" y="${cy+R+22}" font-size="13" font-weight="800" text-anchor="middle">南 S (180°)</text>
    <text x="${cx+R+12}" y="${cy+5}" font-size="13" font-weight="800">東 E</text>
    <text x="${cx-R-34}" y="${cy+5}" font-size="13" font-weight="800">西 W</text>
    <text x="160" y="264" font-size="11" font-weight="700" fill="#64748b" text-anchor="middle">🖱️ 可直接按住粉紅點繞羅盤旋轉（每格 15°）</text>
  `;
  const out = document.getElementById("compassOut");
  out.innerHTML = `目前方位：<b>${formatCompassLabel(d)}</b>　｜　順時針方位角（從正北起算）：<b>$${d}^\\circ$</b>`;
  texRender(out);
}
document.getElementById("compassSlider").addEventListener("input", (e) => setCompass(+e.target.value));

// ===== 2-2 Six Classic Surveying Archetypes (Textbook + Super + Workbook) =====
const SURVEY_TYPES = [
  {
    title: "① 單一直角三角比型（梯子斜靠、風箏高度、折斷大樹）",
    svg: `
      <polygon points="56,182 288,182 288,52" fill="rgba(37,99,235,0.07)" stroke="#2563eb" stroke-width="2.6"/>
      <rect x="277" y="171" width="11" height="11" fill="none" stroke="#334155" stroke-width="1.5"/>
      <text x="42" y="194" font-size="13" font-weight="800">A</text>
      <text x="292" y="54" font-size="13" font-weight="800">B</text>
      <text x="292" y="194" font-size="13" font-weight="800">C</text>
      <text x="98" y="173" font-size="12" font-weight="800" fill="#e11d48">θ = 30°</text>
      <text x="152" y="106" font-size="13" font-weight="900" fill="#e11d48" text-anchor="end">斜邊 = 8 m</text>
      <text x="298" y="122" font-size="13" font-weight="800" fill="#2563eb">對邊</text>
      <text x="172" y="202" font-size="13" font-weight="800" fill="#059669" text-anchor="middle">鄰邊 = 8 cos 30°</text>
    `,
    steps: [
      "<b>畫出單一直角 $\\triangle ABC$</b>，標出已知邊長與角度 $\\theta$。",
      "<b>直接套「秒殺求邊三公式」（不用再把分母乘過來！）</b>：<br>• <b class=\"c-sin\">對邊 $=$ 斜邊 $\\times \\sin\\theta$</b>（對邊為斜邊的 $\\sin$ 值）<br>• <b class=\"c-cos\">鄰邊 $=$ 斜邊 $\\times \\cos\\theta$</b>（鄰邊為斜邊的 $\\cos$ 值）<br>• <b class=\"c-tan\">對邊 $=$ 鄰邊 $\\times \\tan\\theta$</b>（對邊為鄰邊的 $\\tan$ 值）",
      "<b>直接寫答案</b>（例：8 公尺梯子與地面夾 $30^\\circ$，梯腳離牆（鄰邊）$= 8\\cos 30^\\circ = 4\\sqrt{3}\\text{ m}$；若有眼高記得最後加上！）。"
    ]
  },
  {
    title: "② 水平前進雙仰角型（同側兩點看同一高點）",
    svg: `
      <polygon points="34,185 304,185 304,42" fill="rgba(37,99,235,0.06)" stroke="#2563eb" stroke-width="2.4"/>
      <line x1="206" y1="185" x2="304" y2="42" stroke="#e11d48" stroke-width="2.4"/>
      <rect x="293" y="174" width="11" height="11" fill="none" stroke="#334155" stroke-width="1.5"/>
      <text x="24" y="198" font-size="13" font-weight="800">A</text>
      <text x="202" y="199" font-size="13" font-weight="800">B</text>
      <text x="308" y="198" font-size="13" font-weight="800">C</text>
      <text x="308" y="42" font-size="13" font-weight="800">D</text>
      <text x="78" y="177" font-size="12" font-weight="800" fill="#2563eb">α=30°</text>
      <text x="224" y="177" font-size="12" font-weight="800" fill="#e11d48">β=60°</text>
      <text x="120" y="203" font-size="13" font-weight="800" fill="#0f172a" text-anchor="middle">前進 d = 30</text>
      <text x="255" y="203" font-size="13" font-weight="800" fill="#e11d48" text-anchor="middle">x = ?</text>
      <text x="314" y="118" font-size="13" font-weight="800" fill="#059669">h</text>
    `,
    steps: [
      "<b>認出「兩直角 $\\triangle$ 共用同一高度 $h$」</b>：設近點距底部 $\\overline{BC} = x$（或設高度為 $h$）。",
      "<b>先由內側小直角 $\\triangle BCD$</b> 寫出 $h = x\\tan\\beta$（例：$h = \\sqrt{3}x$）。",
      "<b>代入外側大直角 $\\triangle ACD$</b>：$\\tan\\alpha = \\dfrac{h}{d+x} = \\dfrac{x\\tan\\beta}{d+x}$，交叉相乘即解出 $x$（例：$3x=30+x \\implies x=15$）。"
    ]
  },
  {
    title: "③ 共用底邊雙角型（樓上旗桿／熱氣球上升／高樓一仰一俯）",
    svg: `
      <polygon points="54,185 280,185 280,32" fill="rgba(124,58,237,0.06)" stroke="#7c3aed" stroke-width="2.4"/>
      <line x1="54" y1="185" x2="280" y2="108" stroke="#059669" stroke-width="2.4"/>
      <line x1="280" y1="32" x2="280" y2="108" stroke="#e11d48" stroke-width="4.2"/>
      <rect x="269" y="174" width="11" height="11" fill="none" stroke="#334155" stroke-width="1.5"/>
      <text x="40" y="196" font-size="13" font-weight="800">A</text>
      <text x="284" y="196" font-size="13" font-weight="800">B</text>
      <text x="288" y="112" font-size="13" font-weight="800" fill="#059669">C (樓頂)</text>
      <text x="288" y="36" font-size="13" font-weight="800" fill="#e11d48">D (桿頂)</text>
      <text x="112" y="177" font-size="12" font-weight="800" fill="#059669">α=45°</text>
      <text x="86" y="144" font-size="12" font-weight="800" fill="#7c3aed">β=60°</text>
      <text x="167" y="204" font-size="13" font-weight="800" text-anchor="middle">共用水平底邊 d = 100</text>
      <text x="290" y="74" font-size="13" font-weight="900" fill="#e11d48">h = ?</text>
    `,
    steps: [
      "<b>認出「兩直角 $\\triangle$ 共用同一水平距離 $d$」</b>，分別以 $\\tan$ 寫出兩段高度 $d\\tan\\alpha$、$d\\tan\\beta$。",
      "<b>同側雙仰角（樓上旗桿／氣球上升）用相減</b>：$h = d(\\tan\\beta - \\tan\\alpha)$（例：$100(\\sqrt{3}-1)$）。",
      "<b>異側一仰一俯（高樓看對面樓頂與樓底）用相加</b>：$H = h_1 + h_2 = d(\\tan\\alpha + \\tan\\beta)$！"
    ]
  },
  {
    title: "④ 平面非直角：正弦定理型（海上瞭望台、湖岸 ASA / AAS）",
    svg: `
      <polygon points="56,178 296,178 196,42" fill="rgba(37,99,235,0.08)" stroke="#2563eb" stroke-width="2.6"/>
      <text x="42" y="186" font-size="13" font-weight="800">A</text>
      <text x="302" y="186" font-size="13" font-weight="800">B</text>
      <text x="196" y="32" font-size="13" font-weight="800" text-anchor="middle" fill="#e11d48">C (船)</text>
      <text x="86" y="170" font-size="12" font-weight="800" fill="#2563eb">60°</text>
      <text x="258" y="170" font-size="12" font-weight="800" fill="#059669">75°</text>
      <text x="196" y="72" font-size="12" font-weight="900" fill="#e11d48" text-anchor="middle">C = 45°</text>
      <text x="176" y="198" font-size="13" font-weight="800" text-anchor="middle">已知 c = 100 m</text>
      <text x="262" y="106" font-size="13" font-weight="900" fill="#2563eb">a = ?</text>
    `,
    steps: [
      "<b>先用內角和 $180^\\circ$ 算出第三角</b>：$\\angle C = 180^\\circ - 60^\\circ - 75^\\circ = 45^\\circ$（找出已知邊的「對角」）。",
      "<b>認出「一組對邊對角（ASA / AAS）」</b>，直接列<b>正弦定理</b>：$\\dfrac{a}{\\sin A} = \\dfrac{c}{\\sin C}$。",
      "<b>移項代入特別角求解</b>：$a = \\dfrac{100}{\\sin 45^\\circ} \\cdot \\sin 60^\\circ = 100\\sqrt{2} \\cdot \\dfrac{\\sqrt{3}}{2} = 50\\sqrt{6}\\text{ m}$！"
    ]
  },
  {
    title: "⑤ 平面非直角：餘弦定理型（隔山隔湖、方位角航行 SAS）",
    svg: `
      <line x1="176" y1="30" x2="176" y2="196" stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="4 3"/>
      <line x1="40" y1="162" x2="320" y2="162" stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="4 3"/>
      <polygon points="176,162 84,84 294,118" fill="rgba(5,150,105,0.08)" stroke="#059669" stroke-width="2.4"/>
      <line x1="84" y1="84" x2="294" y2="118" stroke="#e11d48" stroke-width="3"/>
      <text x="176" y="22" font-size="12" font-weight="800" text-anchor="middle" fill="#475569">北 N</text>
      <text x="176" y="178" font-size="13" font-weight="800" text-anchor="middle">O</text>
      <text x="70" y="82" font-size="13" font-weight="800">A</text>
      <text x="302" y="122" font-size="13" font-weight="800">B</text>
      <text x="148" y="122" font-size="11.5" font-weight="800" fill="#2563eb">50°</text>
      <text x="192" y="128" font-size="11.5" font-weight="800" fill="#7c3aed">70°</text>
      <text x="116" y="138" font-size="12" font-weight="800" fill="#059669">200</text>
      <text x="244" y="152" font-size="12" font-weight="800" fill="#059669">300</text>
      <text x="196" y="92" font-size="13" font-weight="900" fill="#e11d48">AB = ?</text>
    `,
    steps: [
      "<b>先畫方位角求兩視線夾角</b>：北 $50^\\circ$ 西與北 $70^\\circ$ 東夾角 $\\angle AOB = 50^\\circ + 70^\\circ = 120^\\circ$（隔山隔湖題會直接給夾角）。",
      "<b>認出「兩邊夾一角（SAS）」</b>，直接套用<b>餘弦定理</b>：$\\overline{AB}^2 = \\overline{OA}^2 + \\overline{OB}^2 - 2\\overline{OA}\\cdot\\overline{OB}\\cos\\angle AOB$。",
      "<b>代入開根號即得兩點距離</b>（例：$200^2+300^2-2(200)(300)(-\\frac{1}{2}) = 190000 \\implies \\overline{AB} = 100\\sqrt{19}\\text{ m}$）。"
    ]
  },
  {
    title: "⑥ 立體空間測塔型（空間轉地面 △：畢氏／餘弦／正弦）",
    svg: `
      <polygon points="154,148 286,148 154,36" fill="rgba(37,99,235,0.07)" stroke="#2563eb" stroke-width="2.2"/>
      <polygon points="154,148 82,190 154,36" fill="rgba(5,150,105,0.08)" stroke="#059669" stroke-width="2.2"/>
      <line x1="82" y1="190" x2="286" y2="148" stroke="#7c3aed" stroke-width="2.4" stroke-dasharray="5 4"/>
      <line x1="154" y1="36" x2="154" y2="148" stroke="#e11d48" stroke-width="3.4"/>
      <rect x="154" y="138" width="10" height="10" fill="none" stroke="#334155" stroke-width="1.4"/>
      <text x="154" y="28" font-size="13" font-weight="800" text-anchor="middle" fill="#e11d48">D (塔頂)</text>
      <text x="142" y="145" font-size="13" font-weight="800">C</text>
      <text x="292" y="152" font-size="13" font-weight="800" fill="#2563eb">A</text>
      <text x="66" y="196" font-size="13" font-weight="800" fill="#059669">B</text>
      <text x="162" y="96" font-size="13" font-weight="900" fill="#e11d48">h</text>
      <text x="242" y="142" font-size="11.5" font-weight="800" fill="#2563eb">α=60°</text>
      <text x="98" y="176" font-size="11.5" font-weight="800" fill="#059669">β=30°</text>
      <text x="192" y="185" font-size="12" font-weight="800" fill="#7c3aed">地面 △ABC</text>
    `,
    steps: [
      "<b>設塔高 $\\overline{CD} = h$</b>（若已知塔高如 101 高 $400\\text{ m}$ 則直接代入）。",
      "<b>由兩個鉛垂直角 $\\triangle$ 把地面兩邊表成 $h$</b>：$\\overline{AC} = \\dfrac{h}{\\tan\\alpha}$、$\\overline{BC} = \\dfrac{h}{\\tan\\beta}$。",
      "<b>回到地面水平 $\\triangle ABC$ 列方程式</b>：直角用<b>畢氏定理</b>、兩邊夾角用<b>餘弦定理</b>、兩角一邊用<b>正弦定理</b>，立即解出 $h$ 或 $\\overline{AB}$！"
    ]
  }
];

function selectSurveyType(idx) {
  for (let i = 0; i < SURVEY_TYPES.length; i++) {
    const b = document.getElementById("survBtn" + i);
    if (b) b.classList.toggle("active", i === idx);
  }
  const st = SURVEY_TYPES[idx];
  document.getElementById("surveyTypeSvg").innerHTML = st.svg;
  const box = document.getElementById("surveyTypeSteps");
  box.innerHTML = `<div class="step-list" style="margin-top:0;">` +
    st.steps.map((s, i) => `<div class="step-item"><div class="step-num">${i + 1}</div><div>${s}</div></div>`).join("") +
    `</div>`;
  texRender(box);
}

const SURV_QUIZ = [
  { q:"1.【① 單一直角】有一長 $8\\text{ m}$ 的梯子斜靠牆上，與地面成 $30^\\circ$，梯腳離牆腳幾公尺？",
    opts:["$4\\text{ m}$","$4\\sqrt{2}\\text{ m}$","$4\\sqrt{3}\\text{ m}$","$8\\sqrt{3}\\text{ m}$"], ans:2,
    exp:"秒殺求邊：鄰邊 $=$ 斜邊 $\\times \\cos 30^\\circ = 8 \\times \\frac{\\sqrt{3}}{2} = 4\\sqrt{3}\\text{ m}$。" },
  { q:"2.【② 水平前進雙仰角】小明在平地 $A$ 測旗桿頂仰角 $30^\\circ$，朝旗桿前進 $30\\text{ m}$ 到 $B$ 測得仰角 $60^\\circ$，此時離旗桿底幾公尺？",
    opts:["$10\\text{ m}$","$15\\text{ m}$","$20\\text{ m}$","$25\\text{ m}$"], ans:1,
    exp:"設 $\\overline{BC}=x$，小直角得 $h=\\sqrt{3}x$；代入大直角 $\\frac{1}{\\sqrt{3}}=\\frac{\\sqrt{3}x}{30+x} \\implies 3x=30+x \\implies x=15\\text{ m}$。" },
  { q:"3.【③ 共用底邊雙角】$A$ 距樓底 $100\\text{ m}$，測樓頂仰角 $45^\\circ$、樓頂旗桿頂仰角 $60^\\circ$，旗桿長為何？",
    opts:["$100\\text{ m}$","$100\\sqrt{3}\\text{ m}$","$100(\\sqrt{3}-1)\\text{ m}$","$50(\\sqrt{3}-1)\\text{ m}$"], ans:2,
    exp:"共用底邊 $d=100$，旗桿長 $= 100(\\tan 60^\\circ - \\tan 45^\\circ) = 100(\\sqrt{3}-1)\\text{ m}$。" },
  { q:"4.【⑤ 隔山隔湖餘弦 SAS】$A, B$ 兩地隔山，在 $C$ 點測得 $\\overline{CA}=4\\text{ km}, \\overline{CB}=5\\text{ km}, \\angle ACB=60^\\circ$，則 $\\overline{AB}$ 為何？",
    opts:["$\\sqrt{19}\\text{ km}$","$\\sqrt{21}\\text{ km}$","$\\sqrt{41}\\text{ km}$","$\\sqrt{61}\\text{ km}$"], ans:1,
    exp:"SAS 套用餘弦定理：$\\overline{AB}^2 = 4^2 + 5^2 - 2(4)(5)\\cos 60^\\circ = 16+25-20 = 21 \\implies \\overline{AB} = \\sqrt{21}\\text{ km}$。" },
  { q:"5.【⑥ 立體空間測塔】高塔正東 $A$ 測塔頂仰角 $45^\\circ$，向正南走 $30\\text{ m}$ 到 $B$ 測塔頂仰角 $30^\\circ$，則塔高 $h$ 為何？",
    opts:["$15\\text{ m}$","$15\\sqrt{2}\\text{ m}$","$15\\sqrt{3}\\text{ m}$","$30\\text{ m}$"], ans:1,
    exp:"$\\overline{AC}=h$、$\\overline{BC}=\\sqrt{3}h$；地面 $\\triangle ABC$ 為直角（$\\angle CAB=90^\\circ$）$\\implies (\\sqrt{3}h)^2 = h^2 + 30^2 \\implies 2h^2=900 \\implies h=15\\sqrt{2}\\text{ m}$。" }
];
const survQuizAns = {};
function renderSurvQuiz() {
  const box = document.getElementById("survQuizBox");
  if (!box) return;
  box.innerHTML = "";
  SURV_QUIZ.forEach((item, idx) => {
    const chosen = survQuizAns[idx];
    const card = document.createElement("div");
    card.className = "quiz-card";
    const optsHtml = item.opts.map((o, oi) => {
      let cls = "opt-btn";
      if (chosen !== undefined) {
        if (oi === item.ans) cls += " correct";
        else if (oi === chosen) cls += " wrong";
      }
      return `<button class="${cls}" ${chosen!==undefined?"disabled":""} onclick="answerSurvQuiz(${idx},${oi})">${String.fromCharCode(65+oi)}. ${o}</button>`;
    }).join("");
    card.innerHTML = `
      <div class="quiz-q">${item.q}</div>
      <div class="quiz-opts">${optsHtml}</div>
      <div class="quiz-exp ${chosen!==undefined?"show":""}">💡 <b>固定解法解析：</b>${item.exp}</div>
    `;
    box.appendChild(card);
  });
  texRender(box);
}
function answerSurvQuiz(idx, oi) { survQuizAns[idx] = oi; renderSurvQuiz(); }
function resetSurvQuiz() { Object.keys(survQuizAns).forEach(k => delete survQuizAns[k]); renderSurvQuiz(); }

// ===== Unit Inline Practices (1-1 ~ 2-1) =====
const UNIT_QUIZZES = {
  s11: [
    { q:"1. 用理解法（$\\pi = 180^\\circ$），$\\dfrac{5\\pi}{6}$ 換算成角度是多少？",
      opts:["$120^\\circ$","$135^\\circ$","$150^\\circ$","$210^\\circ$"], ans:2,
      exp:"直接把 $\\pi$ 換成 $180^\\circ$：$\\frac{5 \\times 180^\\circ}{6} = 5 \\times 30^\\circ = 150^\\circ$！" },
    { q:"2. 將 $225^\\circ$ 換算成弧度制（看是 $180^\\circ$ 的幾倍 $\\pi$）為？",
      opts:["$\\frac{3\\pi}{4}$","$\\frac{5\\pi}{4}$","$\\frac{7\\pi}{6}$","$\\frac{4\\pi}{3}$"], ans:1,
      exp:"$\\frac{225}{180}\\pi = \\frac{5\\pi}{4}$！" },
    { q:"3. 扇形半徑 $r = 4$、圓心角 $\\theta = \\frac{\\pi}{2}$，其弧長 $S$ 與面積 $A$ 分別為？",
      opts:["$S = 2\\pi,\\;A = 4\\pi$","$S = 4\\pi,\\;A = 8\\pi$","$S = 2\\pi,\\;A = 8\\pi$","$S = \\pi,\\;A = 2\\pi$"], ans:0,
      exp:"弧長 $S = r\\theta = 4 \\times \\frac{\\pi}{2} = 2\\pi$；面積 $A = \\frac{1}{2}rS = \\frac{1}{2} \\times 4 \\times 2\\pi = 4\\pi$。" },
    { q:"4. $-400^\\circ$ 的「最小正同界角」與「最大負同界角」分別為？",
      opts:["$40^\\circ$ 與 $-320^\\circ$","$320^\\circ$ 與 $-40^\\circ$","$200^\\circ$ 與 $-160^\\circ$","$140^\\circ$ 與 $-220^\\circ$"], ans:1,
      exp:"$-400^\\circ + 360^\\circ = -40^\\circ$（最大負同界角）；再加 $360^\\circ$ 得 $320^\\circ$（最小正同界角）！" },
    { q:"5. 在半徑 $5\\text{ cm}$ 的圓上，若扇形弧長恰好也是 $5\\text{ cm}$，則圓心角 $\\theta$ 約為多少度？",
      opts:["$30^\\circ$","$45^\\circ$","$57.3^\\circ$","$90^\\circ$"], ans:2,
      exp:"弧長等於半徑（$S=r$）即為 $1\\text{ rad} = \\frac{180^\\circ}{\\pi} \\approx 57.3^\\circ$！" }
  ],
  s12: [
    { q:"1. 直角 $\\triangle ABC$ 中，$\\angle C = 90^\\circ$、斜邊 $c = 13$、對邊 $a = 5$、鄰邊 $b = 12$，則 $\\cos A$ 為何？",
      opts:["$\\frac{5}{13}$","$\\frac{12}{13}$","$\\frac{5}{12}$","$\\frac{12}{5}$"], ans:1,
      exp:"餘音摳門鄰居斜邊傳（草寫 $c$：斜邊 $\\to$ 鄰邊）$\\implies \\cos A = \\frac{b}{c} = \\frac{12}{13}$。" },
    { q:"2. 利用特別角三角形，求 $\\sin 60^\\circ \\cdot \\cos 30^\\circ + \\tan 45^\\circ$ 的值：",
      opts:["$\\frac{3}{4}$","$\\frac{5}{4}$","$\\frac{7}{4}$","$2$"], ans:2,
      exp:"$\\frac{\\sqrt{3}}{2} \\cdot \\frac{\\sqrt{3}}{2} + 1 = \\frac{3}{4} + 1 = \\frac{7}{4}$。" },
    { q:"3. 若銳角 $\\theta$ 滿足 $\\sin\\theta = \\frac{3}{5}$，利用單位圓畢氏平方關係，求 $\\cos\\theta$ 與 $\\tan\\theta$：",
      opts:["$\\cos\\theta = \\frac{4}{5},\\;\\tan\\theta = \\frac{3}{4}$","$\\cos\\theta = \\frac{4}{5},\\;\\tan\\theta = \\frac{4}{3}$","$\\cos\\theta = \\frac{2}{5},\\;\\tan\\theta = \\frac{3}{2}$","$\\cos\\theta = \\frac{3}{4},\\;\\tan\\theta = \\frac{4}{5}$"], ans:0,
      exp:"$\\cos\\theta = \\sqrt{1 - (\\frac{3}{5})^2} = \\frac{4}{5}$，商數關係 $\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta} = \\frac{3}{4}$。" },
    { q:"4. 利用餘角關係，求 $\\sin^2 25^\\circ + \\sin^2 65^\\circ$ 的值：",
      opts:["$0$","$\\frac{1}{2}$","$1$","$2$"], ans:2,
      exp:"$\\sin 65^\\circ = \\cos(90^\\circ - 65^\\circ) = \\cos 25^\\circ$，故原式 $= \\sin^2 25^\\circ + \\cos^2 25^\\circ = 1$！" },
    { q:"5. 直角三角形斜邊長 $10$、一銳角為 $30^\\circ$，利用秒殺求邊公式求該銳角的「對邊」長：",
      opts:["$5$","$5\\sqrt{2}$","$5\\sqrt{3}$","$10\\sqrt{3}$"], ans:0,
      exp:"對邊 $=$ 斜邊 $\\times \\sin 30^\\circ = 10 \\times \\frac{1}{2} = 5$（免移項分母）！" }
  ],
  s13: [
    { q:"1. 標準位置角 $\\theta$ 終邊過點 $P(-3, 4)$，則 $\\sin\\theta$ 與 $\\cos\\theta$ 分別為？",
      opts:["$\\frac{4}{5},\\;-\\frac{3}{5}$","$-\\frac{3}{5},\\;\\frac{4}{5}$","$\\frac{3}{5},\\;-\\frac{4}{5}$","$-\\frac{4}{5},\\;\\frac{3}{5}$"], ans:0,
      exp:"$r = \\sqrt{(-3)^2 + 4^2} = 5$，$\\sin\\theta = \\frac{y}{r} = \\frac{4}{5}$、$\\cos\\theta = \\frac{x}{r} = -\\frac{3}{5}$。" },
    { q:"2. 若 $\\sin\\theta < 0$ 且 $\\tan\\theta > 0$，利用「才」字記憶法判斷 $\\theta$ 在第幾象限？",
      opts:["第一象限","第二象限","第三象限","第四象限"], ans:2,
      exp:"才字記憶法：$\\tan > 0$ 在一、三象限；$\\sin < 0$ 在下方（三、四象限）$\\implies$ 第三象限！" },
    { q:"3. 利用諧音口訣「擰一擰衣服／依林附依林」，求 $\\sin 90^\\circ + \\cos 180^\\circ + \\sin 270^\\circ$：",
      opts:["$1$","$0$","$-1$","$-2$"], ans:2,
      exp:"$\\sin 90^\\circ = 1$、$\\cos 180^\\circ = -1$、$\\sin 270^\\circ = -1$，相加 $= 1 - 1 - 1 = -1$。" },
    { q:"4. 利用「奇變偶不變，正負看象限」，求 $\\cos 150^\\circ$ 的值：",
      opts:["$\\frac{\\sqrt{3}}{2}$","$-\\frac{\\sqrt{3}}{2}$","$\\frac{1}{2}$","$-\\frac{1}{2}$"], ans:1,
      exp:"$\\cos(180^\\circ - 30^\\circ)$：$180$ 去尾 $0$ 為偶數不變，第二象限 $\\cos$ 為負 $\\implies -\\cos 30^\\circ = -\\frac{\\sqrt{3}}{2}$。" },
    { q:"5. 化簡 $\\sin(270^\\circ + \\theta)$（$\\theta$ 為銳角）等於？",
      opts:["$\\cos\\theta$","$-\\cos\\theta$","$\\sin\\theta$","$-\\sin\\theta$"], ans:1,
      exp:"$270$ 去尾 $0$ 為 $27$（奇數 $\\sin \\to \\cos$），原角在第四象限 $\\sin$ 為負 $\\implies -\\cos\\theta$。" }
  ],
  s14: [
    { q:"1. 函數 $y = 2\\cos(3x) - 1$ 的週期與振幅分別為？",
      opts:["週期 $\\frac{2\\pi}{3}$，振幅 $2$","週期 $6\\pi$，振幅 $2$","週期 $\\frac{2\\pi}{3}$，振幅 $1$","週期 $2\\pi$，振幅 $3$"], ans:0,
      exp:"內乘 $3$ 週期除以 $3 \\to \\frac{2\\pi}{3}$；外乘 $2$ 振幅為 $|2| = 2$。" },
    { q:"2. 承上題，$y = 2\\cos(3x) - 1$ 的最大值與最小值分別為？",
      opts:["最大 $2$，最小 $-2$","最大 $1$，最小 $-3$","最大 $3$，最小 $-1$","最大 $2$，最小 $-1$"], ans:1,
      exp:"值域 $[D-|A|,\\;D+|A|] = [-1-2,\\;-1+2] = [-3, 1]$，故最大 $1$、最小 $-3$。" },
    { q:"3. 將 $y = \\sin x$ 的圖形如何平移，會與 $y = \\cos x$ 完全重合？",
      opts:["向左平移 $\\frac{\\pi}{2}$","向右平移 $\\frac{\\pi}{2}$","向上平移 $1$","向左平移 $\\pi$"], ans:0,
      exp:"口訣：$\\cos x = \\sin(x + \\frac{\\pi}{2})$，即把 $\\sin x$ 向左平移 $\\frac{\\pi}{2}$！" },
    { q:"4. 函數 $y = \\tan(2x)$ 的週期為何？",
      opts:["$2\\pi$","$\\pi$","$\\frac{\\pi}{2}$","$\\frac{\\pi}{4}$"], ans:2,
      exp:"$\\tan x$ 原週期為 $\\pi$，內乘 $2$ 週期除以 $2 \\implies \\frac{\\pi}{2}$！" },
    { q:"5. 已知函數 $f(x) = 2\\sin(x - \\frac{\\pi}{2}) + 3$，則 $f(0)$ 的值為何？",
      opts:["$1$","$3$","$5$","$-1$"], ans:0,
      exp:"$f(0) = 2\\sin(-\\frac{\\pi}{2}) + 3 = 2(-1) + 3 = 1$。" }
  ],
  s21: [
    { q:"1. $\\triangle ABC$ 中，$b = 5,\\;c = 8,\\;\\angle A = 60^\\circ$，則對邊 $a$ 為何？",
      opts:["$7$","$\\sqrt{39}$","$\\sqrt{129}$","$9$"], ans:0,
      exp:"SAS 套用餘弦定理：$a^2 = 5^2 + 8^2 - 2(5)(8)\\cos 60^\\circ = 25 + 64 - 40 = 49 \\implies a = 7$！" },
    { q:"2. $\\triangle ABC$ 中，$a = 6,\\;\\angle A = 30^\\circ$，則此三角形的外接圓半徑 $R$ 為何？",
      opts:["$3$","$6$","$6\\sqrt{3}$","$12$"], ans:1,
      exp:"正弦定理 $\\frac{a}{\\sin A} = 2R \\implies \\frac{6}{1/2} = 12 = 2R \\implies R = 6$。" },
    { q:"3. 已知 $\\triangle ABC$ 三邊長為 $5, 6, 7$，利用海龍公式求面積 $\\Delta$：",
      opts:["$6\\sqrt{3}$","$6\\sqrt{6}$","$12\\sqrt{3}$","$15$"], ans:1,
      exp:"半周長 $s = \\frac{5+6+7}{2} = 9$，$\\Delta = \\sqrt{9(4)(3)(2)} = \\sqrt{216} = 6\\sqrt{6}$！" },
    { q:"4. SSA 情形中，已知 $\\angle A = 30^\\circ,\\;b = 10$（高 $h = 10\\sin 30^\\circ = 5$），當對邊 $a = 7$ 時有幾個三角形解？",
      opts:["$0$ 解（無解）","$1$ 解（唯一解）","$2$ 解（銳角與鈍角各一）","無限多解"], ans:2,
      exp:"$\\angle A < 90^\\circ$ 且 $h < a < b$（$5 < 7 < 10$）$\\implies$ 有 **2 解**！" },
    { q:"5. 下列哪一個「心」到三角形的三個頂點等距，同時也是正弦定理外接圓的圓心？",
      opts:["內心 $I$（三分內）","重心 $G$（三中重）","外心 $O$（三中垂外）","垂心 $H$（三高垂）"], ans:2,
      exp:"口訣「三中垂外」：外心 $O$ 到三頂點距離相等（$= R$）！" }
  ]
};
const unitQuizAns = { s11:{}, s12:{}, s13:{}, s14:{}, s21:{} };

function renderUnitQuiz(key) {
  const list = UNIT_QUIZZES[key];
  const box = document.getElementById("uqBox-" + key);
  if (!box || !list) return;
  box.innerHTML = "";
  let correct = 0;
  list.forEach((item, idx) => {
    const chosen = unitQuizAns[key][idx];
    if (chosen === item.ans) correct++;
    const card = document.createElement("div");
    card.className = "quiz-card";
    const optsHtml = item.opts.map((o, oi) => {
      let cls = "opt-btn";
      if (chosen !== undefined) {
        if (oi === item.ans) cls += " correct";
        else if (oi === chosen) cls += " wrong";
      }
      return `<button class="${cls}" ${chosen!==undefined?"disabled":""} onclick="answerUnitQuiz('${key}',${idx},${oi})">${String.fromCharCode(65+oi)}. ${o}</button>`;
    }).join("");
    card.innerHTML = `
      <div class="quiz-q">${item.q}</div>
      <div class="quiz-opts">${optsHtml}</div>
      <div class="quiz-exp ${chosen!==undefined?"show":""}">💡 <b>口訣解析：</b>${item.exp}</div>
    `;
    box.appendChild(card);
  });
  const scEl = document.getElementById("uqScore-" + key);
  if (scEl) scEl.textContent = `答對：${correct} / ${list.length}`;
  texRender(box);
}
function answerUnitQuiz(key, idx, oi) { unitQuizAns[key][idx] = oi; renderUnitQuiz(key); }
function resetUnitQuiz(key) { unitQuizAns[key] = {}; renderUnitQuiz(key); }

// ===== 16-Question Quiz (All TeX!) =====
const QUIZ = [
  { ch:"ch1", q:"1. $120^\\circ$ 換算成弧度制（徑度制）是多少？", opts:["$\\frac{\\pi}{3}$","$\\frac{2\\pi}{3}$","$\\frac{3\\pi}{4}$","$\\frac{5\\pi}{6}$"], ans:1,
    exp:"看 $120^\\circ$ 是 $180^\\circ$ 的幾倍 $\\pi$：$\\frac{120}{180}\\pi = \\frac{2\\pi}{3}$！" },
  { ch:"ch1", q:"2. 半徑 $r = 6$、圓心角 $\\theta = \\frac{\\pi}{3}$ 的扇形，其弧長 $S$ 為多少？", opts:["$\\pi$","$2\\pi$","$3\\pi$","$6\\pi$"], ans:1,
    exp:"$S = r\\theta = 6 \\times \\frac{\\pi}{3} = 2\\pi$。口訣：弧長 $r\\theta$！" },
  { ch:"ch1", q:"3. 承上題，該扇形的面積 $A$ 為多少？", opts:["$3\\pi$","$6\\pi$","$12\\pi$","$18\\pi$"], ans:1,
    exp:"$A = \\frac{1}{2}rS = \\frac{1}{2} \\times 6 \\times 2\\pi = 6\\pi$。口訣：面積半徑弧長相乘再除以二！" },
  { ch:"ch1", q:"4. 下列何者與 $420^\\circ$ 互為同界角？", opts:["$30^\\circ$","$60^\\circ$","$120^\\circ$","$-60^\\circ$"], ans:1,
    exp:"$420^\\circ - 360^\\circ = 60^\\circ$。口訣：同界差 $360^\\circ$ 整數倍！" },
  { ch:"ch1", q:"5. 在直角三角形中，$\\sin\\theta$ 的定義為何？", opts:["$\\frac{\\text{鄰邊}}{\\text{斜邊}}$","$\\frac{\\text{對邊}}{\\text{鄰邊}}$","$\\frac{\\text{對邊}}{\\text{斜邊}}$","$\\frac{\\text{斜邊}}{\\text{對邊}}$"], ans:2,
    exp:"正妹對面斜眼看 $\\to$ 正對斜 $\\to \\sin\\theta = \\frac{\\text{對邊}}{\\text{斜邊}}$！" },
  { ch:"ch1", q:"6. 特別角 $\\cos 60^\\circ + \\sin 30^\\circ$ 的值為何？", opts:["$\\frac{1}{2}$","$1$","$\\frac{\\sqrt{3}}{2}$","$\\sqrt{2}$"], ans:1,
    exp:"$\\cos 60^\\circ = \\frac{1}{2}$，$\\sin 30^\\circ = \\frac{1}{2}$，相加等於 $1$。" },
  { ch:"ch1", q:"7. 若 $\\theta$ 為第二象限角，$\\sin\\theta, \\cos\\theta, \\tan\\theta$ 的正負號依序為？", opts:["$+, +, +$","$+, -, -$","$-, -, +$","$-, +, -$"], ans:1,
    exp:"才字記憶法：橫筆 $\\sin$ 上方為正，第二象限在上方 $\\to \\sin+, \\cos-, \\tan-$。" },
  { ch:"ch1", q:"8. 利用諧音口訣，$\\sin 270^\\circ$ 的值為何？", opts:["$0$","$1$","$-1$","無意義"], ans:2,
    exp:"$\\sin$ 象限角口訣「擰一擰衣服」（諧音 $0, 1, 0, -1$），故 $\\sin 270^\\circ = -1$。" },
  { ch:"ch1", q:"9. 利用諧音口訣，$\\cos 180^\\circ$ 的值為何？", opts:["$0$","$1$","$-1$","無意義"], ans:2,
    exp:"$\\cos$ 象限角口訣「依林附依林」（諧音 $1, 0, -1, 0$），故 $\\cos 180^\\circ = -1$。" },
  { ch:"ch1", q:"10. 化簡 $\\sin(180^\\circ - \\theta)$（$\\theta$ 為銳角）等於？", opts:["$\\sin\\theta$","$-\\sin\\theta$","$\\cos\\theta$","$-\\cos\\theta$"], ans:0,
    exp:"$180^\\circ$ 去尾 $0$ 為 $18$（偶數不變），第二象限 $\\sin$ 為正 $\\to +\\sin\\theta$。" },
  { ch:"ch1", q:"11. 化簡 $\\cos(90^\\circ + \\theta)$（$\\theta$ 為銳角）等於？", opts:["$\\sin\\theta$","$-\\sin\\theta$","$\\cos\\theta$","$-\\cos\\theta$"], ans:1,
    exp:"$90^\\circ$ 去尾 $0$ 為 $9$（奇數變 $\\cos\\to\\sin$），原角第二象限 $\\cos$ 為負 $\\to -\\sin\\theta$。" },
  { ch:"ch1", q:"12. 函數 $y = 3\\sin(2x) + 1$ 的週期與最大值分別為何？", opts:["週期 $\\pi$，最大值 $4$","週期 $2\\pi$，最大值 $3$","週期 $4\\pi$，最大值 $4$","週期 $\\pi$，最大值 $3$"], ans:0,
    exp:"內乘 $2$ 週期除以 $2 \\to \\frac{2\\pi}{2} = \\pi$；值域 $[1-3,\\;1+3] = [-2, 4]$，最大值 $4$。" },
  { ch:"ch2", q:"13. $\\triangle ABC$ 中，$b = 4, c = 6, \\angle A = 30^\\circ$，則三角形面積 $\\Delta$ 為？", opts:["$6$","$12$","$6\\sqrt{3}$","$12\\sqrt{3}$"], ans:0,
    exp:"$\\Delta = \\frac{1}{2}bc\\sin A = \\frac{1}{2} \\times 4 \\times 6 \\times \\frac{1}{2} = 6$。" },
  { ch:"ch2", q:"14. 正弦定理 $\\frac{a}{\\sin A} = 2R$ 中，$R$ 代表 $\\triangle ABC$ 的？", opts:["內切圓半徑","外接圓半徑","高","中線長"], ans:1,
    exp:"口訣：圓外接 $\\leftrightarrow$ 形內接，$R$ 是外接圓半徑（圓心即外心 $O$）。" },
  { ch:"ch2", q:"15. 三角形「三條中垂線交點」稱為什麼？", opts:["內心 $I$","重心 $G$","外心 $O$","垂心 $H$"], ans:2,
    exp:"口訣：三分內、三中重、三中垂外、三高垂 $\\to$ 外心 $O$！" },
  { ch:"ch2", q:"16. 距離高塔水平 $20\\text{ m}$ 處測得塔頂仰角 $45^\\circ$，若眼高忽略不計，塔高為何？", opts:["$10\\text{ m}$","$10\\sqrt{2}\\text{ m}$","$20\\text{ m}$","$20\\sqrt{3}\\text{ m}$"], ans:2,
    exp:"$h = d\\tan 45^\\circ = 20 \\times 1 = 20\\text{ m}$。" }
];

let quizFilter = "all";
const quizAns = {};
function renderQuiz() {
  const list = QUIZ.filter(it => quizFilter === "all" || it.ch === quizFilter);
  const container = document.getElementById("quizContainer");
  container.innerHTML = "";
  list.forEach((item) => {
    const idx = QUIZ.indexOf(item);
    const chosen = quizAns[idx];
    const card = document.createElement("div");
    card.className = "quiz-card";
    const optsHtml = item.opts.map((o, oi) => {
      let cls = "opt-btn";
      if (chosen !== undefined) {
        if (oi === item.ans) cls += " correct";
        else if (oi === chosen) cls += " wrong";
      }
      return `<button class="${cls}" ${chosen!==undefined?"disabled":""} onclick="answerQuiz(${idx},${oi})">${String.fromCharCode(65+oi)}. ${o}</button>`;
    }).join("");
    card.innerHTML = `
      <div class="quiz-q">${item.q}</div>
      <div class="quiz-opts">${optsHtml}</div>
      <div class="quiz-exp ${chosen!==undefined?"show":""}">💡 <b>口訣解析：</b>${item.exp}</div>
    `;
    container.appendChild(card);
  });
  updateQuizStats();
  texRender(container);
}
function answerQuiz(idx, oi) { quizAns[idx] = oi; renderQuiz(); }
function filterQuiz(f, btn) {
  quizFilter = f;
  btn.parentElement.querySelectorAll(".btn").forEach(b => { if (b.textContent !== "重新作答") b.classList.remove("active"); });
  btn.classList.add("active");
  renderQuiz();
}
function resetQuiz() {
  Object.keys(quizAns).forEach(k => delete quizAns[k]);
  renderQuiz();
}
function updateQuizStats() {
  const answered = Object.keys(quizAns).length;
  const correct = Object.entries(quizAns).filter(([i, v]) => QUIZ[i].ans === v).length;
  document.getElementById("quizStatus").textContent = `已答：${answered} / ${QUIZ.length}`;
  document.getElementById("quizScore").textContent = `得分：${correct}`;
  document.getElementById("quizBar").style.width = `${(answered / QUIZ.length) * 100}%`;
}

// ===== Gallery =====
const GALLERY = [
  { src:"assets/trig-memory.webp", title:"三角函數聯想法", sub:"正妹對面・餘音摳門鄰居・切糕對面送鄰居" },
  { src:"assets/cai-method.webp", title:"才字記憶法（四象限正負與象限角）", sub:"擰一擰衣服｜依林附依林" },
  { src:"assets/angle-convert.webp", title:"奇變偶不變，正負看象限", sub:"角度去尾端 0 與常用轉換表" },
  { src:"assets/deg-rad.webp", title:"角度制 vs 徑度制", sub:"定義、關連性與快速換算" },
  { src:"assets/four-centers.webp", title:"三角形四心圖解", sub:"三分內、三中重、三中垂外、三高垂" },
  { src:"assets/in-circum.webp", title:"內外接與內外切", sub:"圓外接 ↔ 形內接；圓內切 ↔ 形外切" }
];
const galleryGrid = document.getElementById("galleryGrid");
GALLERY.forEach(g => {
  const d = document.createElement("div");
  d.className = "gallery-card";
  d.innerHTML = `<img src="${g.src}" alt="${g.title}" loading="lazy"/><div class="cap"><strong>${g.title}</strong><span>${g.sub}</span></div>`;
  d.addEventListener("click", () => {
    document.getElementById("lightboxImg").src = g.src;
    document.getElementById("lightbox").classList.add("open");
  });
  galleryGrid.appendChild(d);
});
function openImgModal(src) {
  document.getElementById("lightboxImg").src = src;
  document.getElementById("lightbox").classList.add("open");
}
function closeLightbox(e) {
  if (e.target.id === "lightbox") document.getElementById("lightbox").classList.remove("open");
}

// ===== Draggable Point P on Unit Circles (1-2 & 1-3) =====
function bindCircleDrag(svgId, vbW, vbH, ox, oy, onAngle) {
  const svg = document.getElementById(svgId);
  if (!svg) return;
  svg.style.touchAction = "none";
  svg.style.cursor = "grab";
  let dragging = false;

  const updateFromEvent = (e) => {
    const rect = svg.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (vbW / rect.width);
    const y = (e.clientY - rect.top) * (vbH / rect.height);
    const deg = Math.atan2(oy - y, x - ox) / DEG;
    onAngle(deg);
  };

  svg.addEventListener("pointerdown", (e) => {
    dragging = true;
    svg.style.cursor = "grabbing";
    if (svg.setPointerCapture) svg.setPointerCapture(e.pointerId);
    updateFromEvent(e);
  });
  svg.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    updateFromEvent(e);
  });
  const endDrag = () => {
    dragging = false;
    svg.style.cursor = "grab";
  };
  svg.addEventListener("pointerup", endDrag);
  svg.addEventListener("pointercancel", endDrag);
}

// ===== Init =====
function initAll() {
  drawSector();
  renderDegRadExplain();
  updateCoterm();
  drawRightTri();
  drawUnitCircle();
  drawSignGraph();
  renderConverter();
  drawWave();
  drawLawTri();
  drawElev();
  setCompass(30);
  selectSurveyType(0);
  renderSurvQuiz();
  ["s11","s12","s13","s14","s21"].forEach(renderUnitQuiz);
  renderQuiz();
  texRender(document.body);

  bindCircleDrag("unitIdSvg", 380, 280, 74, 232, (deg) => {
    const clamped = Math.max(10, Math.min(80, Math.round(deg)));
    document.getElementById("triAngle").value = clamped;
    drawRightTri();
  });
  bindCircleDrag("unitCircleSvg", 380, 340, 190, 170, (deg) => {
    const a = Math.round(norm360(deg));
    document.getElementById("unitAngle").value = a;
    drawUnitCircle();
    drawSignGraph();
  });
  bindCircleDrag("compassSvg", 320, 270, 160, 128, (mathDeg) => {
    // mathDeg is CCW from East; compass bearing is CW from North: 90 - mathDeg
    const bearing = Math.round(norm360(90 - mathDeg) / 5) * 5;
    setCompass(bearing);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAll);
} else {
  initAll();
}
