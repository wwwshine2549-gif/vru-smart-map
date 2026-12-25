// วาดภาพประกอบบทความแบบเอกสาร (พื้นขาว เส้นดำ-เทา ฟอนต์ TH Sarabun New)
// ใช้: node figures.js <โฟลเดอร์ปลายทาง> [โฟลเดอร์หน้าจอเว็บ s1–s4.png] [ปีแรกของแผนที่ เช่น 2540]
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const [OUT, SHOTS, FIRST] = [process.argv[2], process.argv[3], +process.argv[4] || null];
// ต้องใช้ฟอนต์จริงของ SIPA (รุ่น 1.35) รุ่น webfont ตัวใหญ่กว่าของจริงราว 1.5 เท่า
const FD = process.env.SARABUN || path.join(require('os').homedir(), '.fonts');
const face = ['Regular', 'Bold'].map((w, i) => `@font-face{font-family:TSN;font-weight:${i ? 700 : 400};src:url(data:font/ttf;base64,${fs.readFileSync(path.join(FD, `THSarabunNew-${w}.ttf`)).toString('base64')})}`).join('');
const W = 547; // 5.7 นิ้ว = ความกว้างเนื้อหา A4 ขอบ 1.5/1 นิ้ว
const K = '#000', G = '#595959', L = '#bfbfbf', F1 = '#f2f2f2', F2 = '#d9d9d9', F3 = '#404040';
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || 20.4}" ${o.b ? 'font-weight="700"' : ''} fill="${o.c || K}" text-anchor="${o.a || 'start'}">${s}</text>`;
const LN = (a, b, c, d, w = 1, c2 = K, ds = '') => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${c2}" stroke-width="${w}" ${ds && `stroke-dasharray="${ds}"`}/>`;
const BOX = (x, y, w, h, html, st = '') => `<foreignObject x="${x}" y="${y}" width="${w}" height="${h}" style="overflow:visible"><div xmlns="http://www.w3.org/1999/xhtml" style="width:${w}px;height:${h}px;box-sizing:border-box;${st}">${html}</div></foreignObject>`;
const nb = t => t.replace(/ฉบับแรก|เผยแพร่|ทำด้วย|ปฐมนิเทศ|แผนผังอาคาร|ระหว่างคาบ|ทักถามเพื่อน|ไม่รู้เวลาเดิน|และห้อง|\(ช่วงวิกฤต\)|อาคารไหน|การเดินทาง”|ค้นเลขห้องได้|\[รอข้อมูล\]/g, m => `<span style="white-space:nowrap">${m}</span>`);
const svg = (h, body) => `<svg width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

// ภาพที่ 1 ผังมหาวิทยาลัย (หมุนให้ด้านหน้าอยู่ซ้าย)
function plan() {
  const g = JSON.parse(fs.readFileSync(path.join(__dirname, '../motion/mg2/geom.json')));
  const y0 = 172, y1 = 2128, x1 = 640, s = (W - 26) / (y1 - y0), ox = 26, oy = 28;
  const P = (x, y) => [ox + (y - y0) * s, oy + (x1 - x) * s], H = oy + (x1 - 38) * s;
  const D = r => { let o = ''; for (let i = 0; i < r.length; i += 2) o += (i ? 'L' : 'M') + P(r[i], r[i + 1]).map(v => v.toFixed(1)).join(' '); return o + 'Z'; };
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  let water = '', rc = '', rd = '', bl = '', hot = '';
  for (const [k, c, , rs, id] of g.polys) {
    if (k === 'm-ground') { const [r, , b] = rgb(c); if (b > r + 25) water += rs.map(D).join(''); }
    if (k === 'rcase') rc += rs.map(D).join(''); if (k === 'road') rd += rs.map(D).join('');
  }
  for (const [id, b] of Object.entries(g.blds)) { const d = b.p.map(D).join(''); if (id === '2' || id === '15') hot += d; else bl += d; }
  const zx = [640, 1400].map(y => P(0, y)[0]), lab = (id, tx, ty, t, a) => { const [cx, cy] = P(g.blds[id].cx, g.blds[id].cy); return LN(cx, cy, tx, ty, .9) + `<circle cx="${cx}" cy="${cy}" r="1.6" fill="#fff"/>` + BOX(a === 'end' ? tx - 200 : tx, ty - 11, 200, 22, `<span style="background:#fff;border:.8px solid #000;padding:0 5px;font-size:19.2px;line-height:20.8px;white-space:nowrap;display:inline-block">${t}</span>`, a === 'end' ? 'text-align:right' : ''); };
  const clip = `<clipPath id="c"><rect x="${ox}" y="${oy}" width="${W - ox}" height="${H - oy}"/></clipPath>`;
  return svg(H + 2, clip + `<g clip-path="url(#c)"><path d="${water}" fill="#e3e3e3"/><path d="${rc}" fill="#c4c4c4"/><path d="${rd}" fill="#fff"/><path d="${bl}" fill="#a6a6a6" stroke="#595959" stroke-width=".4"/><path d="${hot}" fill="#000"/></g>`
    + `<rect x="${ox}" y="${oy}" width="${W - ox - .6}" height="${H - oy}" fill="none" stroke="#000" stroke-width="1"/>` + zx.map(x => LN(x, 6, x, H, 1.1, K, '5 3')).join('')
    + T((ox + zx[0]) / 2, 20, 'หน้ามหาวิทยาลัย', { a: 'middle', b: 1 }) + T((zx[0] + zx[1]) / 2, 20, 'กลางมหาวิทยาลัย', { a: 'middle', b: 1 }) + T((zx[1] + W) / 2, 20, 'หลังมหาวิทยาลัย', { a: 'middle', b: 1 })
    + `<text transform="translate(15 ${(oy + H) / 2}) rotate(-90)" text-anchor="middle" font-size="19" fill="#000">ถนนพหลโยธิน</text>`
    + lab('2', 66, H - 17, 'หมายเลข 2') + lab('15', 232, oy + 14, 'หมายเลข 15'));
}

// ภาพที่ 2 Timeline พัฒนาการ: ใส่ทุกปี ปีที่มีข้อมูลมีคำอธิบาย
function timeline() {
  const ev = { 2559: ['อดีต', 'แผนผังอาคาร 2 มิติ ทำด้วย Microsoft Visio เผยแพร่เป็น PDF', 0, 190], 2561: ['อดีต', 'ซีดีคู่มือนักศึกษาในปฐมนิเทศ มีแผนผังอาคารและตารางรหัสห้อง', 112, 190], 2567: ['ปัจจุบัน', 'หน้า “แผนที่และการเดินทาง” บนเว็บไซต์มหาวิทยาลัย', 278, 160], 2569: ['ปัจจุบัน', 'แผนผังฉบับใหม่ และเว็บ map.vru.ac.th ค้นชื่ออาคารได้', 372, 175], 2570: ['อนาคต', 'VRU Smart Map ค้นเลขห้องได้', 446, 99] };
  if (FIRST) ev[FIRST] = ev[FIRST] || ['อดีต', 'แผนที่ฉบับแรก [รอรูปแบบ]'];
  const start = FIRST || 2559, yrs = []; if (!FIRST) yrs.push('?'); for (let y = start; y <= 2570; y++) yrs.push(y);
  const per = 13, rows = []; for (let i = 0; i < yrs.length; i += per) rows.push(yrs.slice(i, i + per));
  let o = '', Y = 0, side = 0; const x0 = 22, st = (W - 2 * x0) / (per - 1);
  rows.forEach((r, ri) => {
    const E = r.map((y, i) => ({ y, x: x0 + i * st })).filter(e => e.y === '?' || ev[e.y]); E.forEach(e => e.s = side++ % 2);
    const up = E.some(e => !e.s) ? 80 : 14, dn = E.some(e => e.s) ? 96 : 30, ax = Y + up, xe = x0 + (r.length - 1) * st;
    o += r[0] === '?' ? LN(x0, ax, x0 + st, ax, 1.6, K, '4 3') + LN(x0 + st, ax, xe + 10, ax, 1.6) : LN(ri ? 0 : x0, ax, xe + 10, ax, 1.6);
    if (ri === rows.length - 1) o += `<path d="M${xe + 18} ${ax}l-9 -4.5v9z"/>`;
    r.forEach((y, i) => { const x = x0 + i * st, has = y === '?' || ev[y];
      o += has ? `<circle cx="${x}" cy="${ax}" r="4.6" fill="${y === '?' ? '#fff' : K}" stroke="#000" stroke-width="1.4"/>` : LN(x, ax - 4, x, ax + 4, 1.1);
      o += `<text x="${x}" y="${ax + 19}" font-size="19" text-anchor="middle" ${has ? 'font-weight="700"' : `fill="${G}"`} style="paint-order:stroke;stroke:#fff;stroke-width:4px">${y === '?' ? '[รอ]' : y}</text>`; });
    for (const s of [0, 1]) { const S = E.filter(e => e.s === s);
      S.forEach((e, k) => { const n = S[k + 1], p = S[k - 1]; let a = p ? (p.x + e.x) / 2 + 5 : 0, b = n ? (n.x + e.x) / 2 - 5 : W; if (p && b - a < 118) a = b - 118; if (n && n.x === S[S.length - 1].x && W - ((n.x + e.x) / 2) < 118) b = W - 126; a = Math.max(a, e.x - 86); b = Math.min(b, e.x + 92);
        const [ph, tx, l0, w0] = e.y === '?' ? ['อดีต', 'แผนที่ฉบับแรก [รอข้อมูล]', 0, 108] : ev[e.y]; if (!FIRST && w0) { a = l0; b = l0 + w0; } const al = e.x - a < 40 ? 'left' : b - e.x < 40 ? 'right' : 'center';
        const h = `<div style="font-size:19.2px;line-height:18.2px;text-align:${al}"><b>${ph}</b> ${nb(tx)}</div>`;
        o += s ? LN(e.x, ax + 24, e.x, ax + 36, 1) + BOX(a, ax + 37, b - a, 74, h) : LN(e.x, ax - 6, e.x, ax - 17, 1) + BOX(a, ax - 94, b - a, 76, h, 'display:flex;flex-direction:column;justify-content:flex-end'); }); }
    Y = ax + dn;
  });
  return svg(Y, o);
}

// ภาพที่ 3 นาฬิกาชีวิต
function clock() {
  const R = [[6, 7.5, 'ก่อนออกจากที่พัก', 'เจอแต่เลขห้อง จึงทักถามเพื่อน', F2], [7.5, 8.5, 'เดินทางถึงมหาวิทยาลัย', 'บอกคนขับวินไม่ได้ว่าไปอาคารไหน', F2], [8.5, 9 + 1 / 6, 'หาอาคาร ชั้น และห้อง', 'ไปผิดอาคาร ผิดชั้น (ช่วงวิกฤต)', F3], [9 + 1 / 6, 12.5, 'เปลี่ยนห้องระหว่างคาบ', 'เดินตามเพื่อน ไม่รู้เวลาเดิน', F2], [12.5, 15, 'ติดต่อสำนักงาน', 'ไม่รู้ว่าเคาน์เตอร์อยู่อาคารไหน', F2], [15, 18, 'เลิกเรียน', 'ไม่พบปัญหา', '#fff']];
  const cx = 78, cy = 112, r = 50, an = h => ((h - 6) / 12 * 360 + 90) * Math.PI / 180, pt = (h, q) => [cx + q * Math.cos(an(h)), cy + q * Math.sin(an(h))];
  const hm = h => `${String(Math.floor(h + 1e-6)).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
  let o = '';
  R.forEach(([a, b, , , f], i) => { const [x1, y1] = pt(a, r), [x2, y2] = pt(b, r), m = (a + b) / 2, q = i === 2 ? 38 : 32, [tx, ty] = pt(m, q);
    o += `<path d="M${cx} ${cy}L${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}Z" fill="${f}" stroke="#000" stroke-width="1"/>` + T(tx, ty + 6, i + 1, { a: 'middle', b: 1, s: 21.6, c: f === F3 ? '#fff' : K }); });
  for (let h = 6; h < 18; h++) { const [a, b] = pt(h, r), [c, d] = pt(h, r + (h % 3 ? 4 : 7)); o += LN(a, b, c, d, 1); }
  o += `<circle cx="${cx}" cy="${cy}" r="3" fill="#000"/>` + T(cx, cy - r - 11, '12:00', { a: 'middle', s: 19.2 }) + T(cx, cy + r + 22, '06:00 / 18:00', { a: 'middle', s: 19.2 }) + T(cx - r - 8, cy + 5, '09', { a: 'end', s: 19.2 }) + T(cx + r + 8, cy + 5, '15', { s: 19.2 });
  const tb = `<table style="border-collapse:collapse;width:100%;font-size:18.6px;line-height:17.2px"><tr style="background:${F1}"><th style="width:16px">ที่</th><th style="width:80px">เวลา</th><th style="width:124px">กิจกรรม</th><th>ปัญหาที่พบ</th></tr>${R.map(([a, b, x, y], i) => `<tr${i === 2 ? ' style="font-weight:700"' : ''}><td style="text-align:center">${i + 1}</td><td style="text-align:center;white-space:nowrap">${hm(a)}–${hm(b)}</td><td>${nb(x)}</td><td>${nb(y)}</td></tr>`).join('')}</table>`;
  return svg(230, o + BOX(158, 3, W - 159, 226, tb));
}

// ภาพที่ 4 ฟ้าประทาน (ผังก้างปลา)
function fish() {
  const Q = [['ระบบเลขห้อง', ['*เลขห้องไม่บอกว่าอยู่อาคารไหน', 'เรียกห้องหลายแบบ เช่น IT803']], ['ข้อมูลอาคาร', ['*ไม่รู้ชื่อหรือรหัสอาคาร', 'ป้ายอาคารไม่มีรหัสอาคาร']], ['พื้นที่และคน', ['ไม่มีใครให้ถาม หรือไม่กล้าถาม', 'ไม่รู้ชั้น บันได ลิฟต์', 'อาคารอยู่ไกลกัน']], ['แผนที่และป้าย', ['แผนที่เดิมอ่านยาก ไม่ครบ', 'ป้ายบอกทางไม่ชัด']]];
  const my = 105, hx = 416; let o = LN(8, my, hx, my, 2.2) + `<path d="M${hx} ${my}l-11 -5.5v11z"/>` + BOX(hx, my - 48, W - hx - 1, 96, '<div><b>ปัญหา</b><br>นักศึกษาชั้นปีที่ 1<br>หาห้องเรียนไม่เจอ<br>และเข้าเรียนสาย</div>', `border:1.4px solid #000;font-size:20.4px;line-height:19.8px;text-align:center;display:flex;flex-direction:column;justify-content:center;background:${F1}`);
  Q.forEach(([h, c], i) => { const up = i < 2, xb = i % 2 ? 400 : 230, tw = 104, d = up ? -1 : 1, yt = my + d * 78, xt = xb - 34;
    o += LN(xb, my, xt, yt, 1.5) + BOX(xt - tw / 2, up ? yt - 25 : yt, tw, 25, `<b>${h}</b>`, `border:1.2px solid #000;font-size:20.4px;line-height:22.9px;text-align:center;background:${F2}`);
    c.forEach((t, k) => { const y = my + d * (c.length === 3 ? [23, 45, 67][k] : [26, 56][k]), x = xb - (Math.abs(y - my) / 78) * 34, star = t[0] === '*'; o += LN(x - (i % 2 ? 160 : 200), y + 3, x, y + 3, .8, G) + T(x - 5, y - 1, t.replace('*', ''), { a: 'end', s: 18.6, b: star }); }); });
  return svg(210, o);
}

// ภาพที่ 5 M.I.C. Model
function mic() {
  const w = 30, x0 = (W - 15 * w) / 2; let o = T(W / 2, 18, 'Timeline กระบวนการจัดทำแผนที่ 15 ขั้นตอน', { a: 'middle' });
  for (let i = 0; i < 15; i++) o += `<rect x="${x0 + i * w}" y="26" width="${w}" height="24" fill="${i === 2 ? F3 : '#fff'}" stroke="#000"/>` + T(x0 + i * w + w / 2, 43, i + 1, { a: 'middle', b: i === 2, c: i === 2 ? '#fff' : K, s: 19.2 });
  const c = x0 + 2.5 * w, bs = 'border:1.2px solid #000;font-size:19.8px;line-height:19.8px;padding:5px 8px;';
  o += LN(c, 50, c, 67, 1.2) + `<path d="M${c} 71l-4 -8h8z"/>` + BOX(4, 71, 214, 72, '<b>ขั้นที่ 3 แบบเดิม</b><br>แผนที่ระดับอาคาร (PDF)<br>ค้นหาเลขห้องไม่ได้', bs)
    + LN(218, 107, 308, 107, 1.4) + `<path d="M316 107l-10 -5v10z"/>` + T(266, 101, 'I : Improve', { a: 'middle', b: 1 }) + BOX(316, 71, 228, 72, '<b>ขั้นที่ 3 แบบใหม่</b><br>แผนที่ระดับห้อง (เว็บไซต์)<br>พิมพ์เลขห้อง รู้อาคาร ชั้น โซน', bs + `background:${F1}`);
  return svg(145, o);
}

// ภาพที่ 6 วิธีใช้เว็บไซต์ (หน้าจอจริง)
function howto() {
  const c = ['สแกน QR หรือ<br>เปิดลิงก์', 'พิมพ์เลขห้อง<br>เช่น 15-1203', 'ดูอาคาร ชั้น<br>และโซน', 'เดินตามเส้น<br>บนแผนที่'], w = 112, g = (W - 4 * w - 10) / 3, h = Math.round(w * 664 / 390);
  return svg(h + 44, c.map((t, i) => { const x = 5 + i * (w + g); return `<image href="data:image/png;base64,${fs.readFileSync(path.join(SHOTS, `s${i + 1}.png`)).toString('base64')}" x="${x}" y="1" width="${w}" height="${h}"/><rect x="${x}" y="1" width="${w}" height="${h}" fill="none" stroke="#7f7f7f" stroke-width="1"/>` + BOX(x - 8, h + 3, w + 16, 42, `<b>${i + 1})</b> ${t}`, 'font-size:20.4px;line-height:19.2px;text-align:center'); }).join(''));
}

(async () => {
  const figs = { f_ctx: plan, f_tl: timeline, f_clock: clock, f_fish: fish, f_mic: mic }; if (SHOTS) figs.f_howto = howto;
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 700, height: 2000 }, deviceScaleFactor: 4 });
  await p.setContent(`<style>${face}*{margin:0;font-family:TSN}body{background:#fff;padding:10px}svg{display:block;margin-bottom:20px}td,th{border:1px solid #000;padding:2px 4px;font-weight:inherit}th{font-weight:700}</style>` + Object.entries(figs).map(([k, f]) => `<div id="${k}" style="width:${W}px">${f()}</div>`).join(''));
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
  const over = await p.evaluate(() => [...document.querySelectorAll('foreignObject>div')].filter(e => e.scrollHeight > e.clientHeight + 6 || e.scrollWidth > e.clientWidth + 2).map(e => e.textContent.slice(0, 40)));
  if (over.length) console.log('ข้อความล้นกรอบ:', over);
  for (const k of Object.keys(figs)) await p.locator(`#${k} svg`).screenshot({ path: path.join(OUT, k + '.png') });
  await b.close(); console.log('เสร็จ', Object.keys(figs).join(' '));
})();
