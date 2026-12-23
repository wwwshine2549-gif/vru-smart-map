// กล้องและเส้นทางชุดเดียวกัน ใช้ทั้งตอนเก็บภาพ 3D จากเว็บ และตอนวาดแผนที่ 2D
(function (root) {
  const K = 0.115, X0 = 337.5, Y0 = 1110;
  const w = (px, py, h = 0) => [(px - X0) * K, h, (py - Y0) * K];
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const smoother = (x) => { x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10); };

  // เส้นทางจริงจากเว็บ (พิกัดแผนผัง) + ช่วงเข้าประตู
  const P = [[411,212],[411,257],[514.9,255.2],[518.7,255.5],[522.1,256.5],[525,258.3],[527.5,260.8],[529.5,264],[530.5,266],[533,272.1],[534.5,278.5],[535,285.1],[535,416.4],[535,480],[534.6,547.1],[534,635],[449,635],[429,602]];
  const L = [0];
  for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const LEN = L[L.length - 1];
  function at(s) {
    s = clamp(s, 0, LEN);
    let i = 1; while (i < P.length - 1 && L[i] < s) i++;
    const u = (s - L[i - 1]) / (L[i] - L[i - 1] || 1);
    return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u];
  }
  // จุดเฉลี่ยรอบ ๆ s ทำให้กล้องไม่สะบัดตอนเลี้ยว
  function soft(s, r = 38) { let x = 0, y = 0, n = 0; for (let d = -r; d <= r; d += r / 8) { const q = at(s + d); x += q[0]; y += q[1]; n++; } return [x / n, y / n]; }

  // เวลาเดิน
  const W0 = 22.5, W1 = 30.6;
  const wEnd = LEN * (0.9 - 0.04), wTail = LEN - wEnd;
  function walkS(t) {
    const u = clamp((t - W0) / (W1 - W0));
    if (u < 0.08) return LEN * u * u / 0.16;
    if (u <= 0.9) return LEN * (u - 0.04);
    const k = (u - 0.9) / 0.1; // hermite: ความเร็วต้น = LEN*0.1, ปลาย = 0
    const v = LEN * 0.1, h = k * k * (3 - 2 * k), m = k * (1 - k) * (1 - k);
    return wEnd + wTail * h + v * m;
  }

  // keyframe แบบ cubic hermite
  function spline(keys, t) {
    if (t <= keys[0][0]) return keys[0][1];
    const n = keys.length; if (t >= keys[n - 1][0]) return keys[n - 1][1];
    let i = 0; while (keys[i + 1][0] < t) i++;
    const tan = (j) => { if (j === 0 || j === n - 1) return 0; const a = keys[j - 1], b = keys[j], c = keys[j + 1]; const d0 = (b[1] - a[1]) / (b[0] - a[0]), d1 = (c[1] - b[1]) / (c[0] - b[0]); return d0 * d1 <= 0 ? 0 : 2 * d0 * d1 / (d0 + d1); };
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1], h = t1 - t0, u = (t - t0) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * v0 + (u3 - 2 * u2 + u) * h * tan(i) + (-2 * u3 + 3 * u2) * v1 + (u3 - u2) * h * tan(i + 1);
  }

  const AZ = [[19, 180], [20.6, 180], [22.3, 14], [23.6, 26], [25, 14], [26.6, -8], [28.2, -16], [29.6, -78], [31.2, -128], [35.2, -166]];
  const EL = [[19, 89.9], [20.6, 86], [22.3, 30], [23.6, 33], [25.2, 30], [26.8, 38], [28.2, 34], [29.6, 30], [31.4, 24], [35.2, 15]];
  const D  = [[19, 104], [20.6, 98], [22.3, 19], [23.6, 24], [25.2, 22], [26.8, 30], [28.2, 27], [29.6, 25], [31.4, 24], [35.2, 19.5]];
  const FV = [[19, 34], [20.6, 34], [22.3, 46], [31, 46], [35.2, 42]];
  const TY = [[29, 0.6], [31.2, 4.2], [35.2, 5]];
  function mk(T, az, el, d, fov) {
    const a = az * Math.PI / 180, e = el * Math.PI / 180, h = [Math.sin(a), 0, Math.cos(a)];
    return { pos: [T[0] - h[0] * d * Math.cos(e), T[1] + d * Math.sin(e), T[2] - h[2] * d * Math.cos(e)], tgt: T, up: [h[0] * Math.sin(e), Math.cos(e), h[2] * Math.sin(e)], fov };
  }
  function cam(t) {
    if (t < 19) { // ฉากแผนที่สับสนเลข 15
      const u = smooth((t - 5) / 5);
      const T = w(516 - 6 * u, 668 + 4 * u);
      return mk(T, 180 + 5 - 12 * u, 66 + 6 * u, 88 - 8 * u, 34);
    }
    const s = walkS(t), c = soft(s + 26);
    const over = w(566, 430), chase = w(c[0], c[1], 0.6), end = w(440, 560);
    const a = smoother((t - 20.4) / 1.9), b = smoother((t - 28.9) / 2.6);
    const T = [0, 1, 2].map((i) => { const m = over[i] + (chase[i] - over[i]) * a; return m + (end[i] - m) * b; });
    T[1] = 0.6 * a * (1 - b) + spline(TY, t) * b;
    return mk(T, spline(AZ, t), spline(EL, t), spline(D, t), spline(FV, t));
  }

  // เมทริกซ์มุมมองสำหรับวาด 2D
  function proj(c, W, H) {
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nz = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
    const z = nz(sub(c.pos, c.tgt)), x = nz(cr(c.up, z)), y = cr(z, x), f = (H / 2) / Math.tan(c.fov * Math.PI / 360);
    return { view: (p) => { const d = sub(p, c.pos); return [dot(d, x), dot(d, y), -dot(d, z)]; }, scr: (v) => [W / 2 + f * v[0] / v[2], H / 2 - f * v[1] / v[2]], f };
  }
  const api = { w, at, walkS, cam, proj, LEN, P, L, K, clamp, smooth, smoother, spline, W0, W1, mk };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CAM = api;
})(typeof window !== 'undefined' ? window : globalThis);
