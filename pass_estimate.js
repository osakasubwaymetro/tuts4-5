// pass_estimate.js
// version: 1.0.0
// 1.0.0: 新規。通過駅の通過時刻の推定による「追い越し交点の補正」（NAVITIMEのダイヤグラム時刻表と同じ考え方）。
//        時刻表には停車駅の発着時刻しか無く、停車駅の点列をそのまま直線で結ぶと、停車中の列車を追い越すスジの交点が駅の間にズレて見える。
//        追い越し・すれ違いは駅でしか起こらないので、「停車時間の長い駅」を追い越しの候補とし、追い越す側の列車に、その駅での通過時刻（補正点）を足して、
//        交点が駅に合うようにする。diagraph.html（ダイヤグラム）と trainpos.js（linemapの走行位置）で共通に使う。
//        使い方:
//          PassEstimate.compute(trains)  trains = [{ pts:[{i:駅の行番号, a:着(秒), d:発(秒), pass:true なら時刻の推定行（無視）, gap:true ならこの行の次は他路線を走る区間}] }]
//                                        → Map(列車 → [{i, t}])（追い越し候補の駅での通過時刻。無い列車はMapに入らない）
//          PassEstimate.mergeOn(on, extras)  trainpos.js の「通る駅と時刻」の並びに補正点を差し込む（間の通過駅の時刻は補正点に合わせて引き直す）
//        調整できる値（下の DEFAULTS）:
//          enabled        補正を使うか（false で従来どおり）
//          minStopSec     この秒数以上の停車を「長い停車＝追い越し待ちの候補」とみなす（初期 120秒 = 2分）
//          marginSec      待避側の着・発の少し内側（秒）で通過させる。補正点は［着+margin, 発-margin］に収める（初期 20秒）
//          includeOpposite 反対向きの列車とのすれ違いも補正するか（初期 false。複線ですれ違いは駅でなくてもよいため）
//          maxAwayStations 元の交点から、この駅数より離れた駅は補正の候補にしない（初期 8）
//        上書き方法（コードを触らずに調整）: localStorage の "pe_cfg"（JSON 例 {"minStopSec":180}）、またはURLの ?pe=0（無効）／?pe_min=180（秒）／?pe_margin=30／?pe_opp=1
(function (root) {
  "use strict";
  const DEFAULTS = { enabled: true, minStopSec: 120, marginSec: 20, includeOpposite: false, maxAwayStations: 8 };
  const cfg = Object.assign({}, DEFAULTS);
  function applyOverrides(o) {
    if (!o || typeof o !== "object") return;
    ["minStopSec", "marginSec", "maxAwayStations"].forEach(k => { if (o[k] != null && isFinite(+o[k]) && +o[k] >= 0) cfg[k] = +o[k]; });
    ["enabled", "includeOpposite"].forEach(k => { if (o[k] != null) cfg[k] = !!o[k]; });
  }
  try { applyOverrides(JSON.parse(localStorage.getItem("pe_cfg") || "null")); } catch (e) { /* ignore */ }
  try {
    const q = new URLSearchParams(location.search), o = {};
    if (q.get("pe") === "0") o.enabled = false;
    if (q.get("pe_min")) o.minStopSec = q.get("pe_min");
    if (q.get("pe_margin")) o.marginSec = q.get("pe_margin");
    if (q.get("pe_opp")) o.includeOpposite = q.get("pe_opp") === "1";
    applyOverrides(o);
  } catch (e) { /* ignore */ }

  const sigOf = c => [c.enabled ? 1 : 0, c.minStopSec, c.marginSec, c.includeOpposite ? 1 : 0, c.maxAwayStations].join("/");

  // 時刻のある点の列 Q（a<=d）から、時刻 t での駅の位置（行番号の小数）。前後は始発・終着に留まる扱い。他路線を走る区間は null
  function posAt(Q, t) {
    const n = Q.length;
    if (!n) return null;
    if (t <= Q[0].a) return Q[0].i;
    if (t >= Q[n - 1].d) return Q[n - 1].i;
    for (let k = 0; k < n; k++) {
      const e = Q[k];
      if (t >= e.a && t <= e.d) return e.i;
      const nx = Q[k + 1];
      if (nx && t > e.d && t < nx.a) return e.gap ? null : e.i + (nx.i - e.i) * (t - e.d) / Math.max(1e-9, nx.a - e.d);
    }
    return null;
  }

  function compute(trains, opts) {
    const c = Object.assign({}, cfg, opts || {}), out = new Map();
    if (!c.enabled || !trains || !trains.length) return out;
    const info = trains.map(tr => {
      const Q = (tr.pts || []).filter(e => !e.pass && e.a != null && e.d != null && isFinite(e.a) && isFinite(e.d));
      return { tr, Q, dir: Q.length > 1 ? Math.sign(Q[Q.length - 1].i - Q[0].i) : 0 };
    });
    // 駅ごとの「長い停車」（始発・終着は折り返し・留置なので候補にしない）
    const byStation = new Map();
    info.forEach(f => f.Q.forEach((e, k) => {
      if (k === 0 || k === f.Q.length - 1 || e.d - e.a < c.minStopSec) return;
      if (!byStation.has(e.i)) byStation.set(e.i, []);
      byStation.get(e.i).push({ f, a: e.a, d: e.d });
    }));
    if (!byStation.size) return out;
    const m = c.marginSec, EPS = 1e-6;

    info.forEach(T => {
      const res = [];
      for (let k = 0; k + 1 < T.Q.length; k++) {
        const p = T.Q[k], q = T.Q[k + 1], di = q.i - p.i;
        if (Math.abs(di) < 2 || p.gap) continue;
        const t0 = p.d, t1 = q.a;
        if (!(t1 > t0)) continue;
        const sg = Math.sign(di), lo = Math.min(p.i, q.i), hi = Math.max(p.i, q.i);
        // この区間の間の駅にある、時間が重なる長い停車
        const cands = [];
        for (let X = lo + 1; X < hi; X++) {
          const ws = byStation.get(X); if (!ws) continue;
          ws.forEach(w => { if (w.f !== T && w.d > t0 && w.a < t1) cands.push({ X, w }); });
        }
        if (!cands.length) continue;
        const L = t => p.i + di * (t - t0) / (t1 - t0);
        const fixes = new Map();
        const seen = new Set(cands.map(x => x.w.f));
        seen.forEach(S => {
          if (!c.includeOpposite && S.dir !== sg) return;
          const my = cands.filter(x => x.w.f === S);
          const bp = [t0, t1];
          S.Q.forEach(e => { if (e.a > t0 && e.a < t1) bp.push(e.a); if (e.d > t0 && e.d < t1) bp.push(e.d); });
          bp.sort((x, y) => x - y);
          for (let b = 0; b + 1 < bp.length; b++) {
            const u = bp[b], v = bp[b + 1]; if (!(v > u)) continue;
            const su = posAt(S.Q, u), sv = posAt(S.Q, v);
            if (su == null || sv == null) continue;
            const Eu = L(u) - su, Ev = L(v) - sv;
            if (!(Math.abs(Eu) > EPS && Math.abs(Ev) > EPS && Eu * Ev < 0)) continue; // 交わらない
            const tc = u + (v - u) * Eu / (Eu - Ev), xc = L(tc);
            let best = null;
            my.forEach(x => { const dd = Math.abs(x.X - xc); if (dd <= c.maxAwayStations && (!best || dd < best.dd || (dd === best.dd && x.w.d - x.w.a > best.x.w.d - best.x.w.a))) best = { x, dd }; });
            if (!best) continue;
            const X = best.x.X, w = best.x.w, tlin = t0 + (t1 - t0) * (X - p.i) / di;
            if (tlin >= w.a && tlin <= w.d) continue; // もう駅の停車中に通過している（交点は駅に合っている）
            const tX = (w.d - w.a) <= 2 * m ? (w.a + w.d) / 2 : Math.min(w.d - m, Math.max(w.a + m, tlin));
            if (!(tX > t0 + 1 && tX < t1 - 1)) continue;
            if (!fixes.has(X)) fixes.set(X, tX);
          }
        });
        if (!fixes.size) continue;
        const arr = [...fixes].map(([X, t]) => ({ i: X, t })).sort((x, y) => sg * (x.i - y.i));
        let prev = t0;
        arr.forEach(e => { if (e.t > prev + 1 && e.t < t1 - 1) { res.push(e); prev = e.t; } }); // 時刻が逆戻りする補正は捨てる
      }
      if (res.length) out.set(T.tr, res);
    });
    return out;
  }

  // trainpos.js の on（{i,a,d,pass,orig,gapNext}の並び）に補正点を差し込む。補正点の間・前後の通過駅の時刻は、補正点に合わせて駅の並びで引き直す
  function mergeOn(on, extras) {
    if (!extras || !extras.length || !on || on.length < 2) return on;
    const anchors = [];
    on.forEach((e, k) => { if (!e.pass && e.a != null) anchors.push(k); });
    const segs = new Map(); // 前の時刻点の位置 → { A, B, ks, ex[] }
    extras.forEach(x => {
      for (let n = 0; n + 1 < anchors.length; n++) {
        const A = on[anchors[n]], B = on[anchors[n + 1]];
        if (A.gapNext) continue;
        const lo = Math.min(A.i, B.i), hi = Math.max(A.i, B.i);
        if (x.i > lo && x.i < hi && x.t > A.d && x.t < B.a) {
          if (!segs.has(anchors[n])) segs.set(anchors[n], { A, B, k0: anchors[n], k1: anchors[n + 1], ex: [] });
          segs.get(anchors[n]).ex.push(x);
          return;
        }
      }
    });
    if (!segs.size) return on;
    const res = [];
    for (let k = 0; k < on.length; k++) {
      const sg = segs.get(k);
      if (!sg) { res.push(on[k]); continue; }
      const { A, B } = sg, s = Math.sign(B.i - A.i) || 1;
      const mid = on.slice(sg.k0 + 1, sg.k1);
      if (mid.some(e => !(e.i > Math.min(A.i, B.i) && e.i < Math.max(A.i, B.i)))) { res.push(on[k]); continue; } // 想定外の並びは触らない
      const cor = sg.ex.slice().sort((x, y) => s * (x.i - y.i)).map(x => ({ i: x.i, a: x.t, d: x.t, pass: true, corr: true }));
      const corI = new Set(cor.map(x => x.i));
      const items = mid.filter(e => !corI.has(e.i)).map(e => Object.assign({}, e)).concat(cor).sort((x, y) => s * (x.i - y.i)); // 元の並び（キャッシュ）は書き換えない
      const anc = [A, ...cor, B];
      items.forEach(e => {
        if (e.corr) return;
        let a0 = A, a1 = B;
        anc.forEach(z => { if (s * (z.i - e.i) < 0) a0 = z; });
        for (let n = anc.length - 1; n >= 0; n--) if (s * (anc[n].i - e.i) > 0) a1 = anc[n];
        const t0 = a0 === A ? A.d : a0.d, t1 = a1 === B ? B.a : a1.a, f = (e.i - a0.i) / ((a1.i - a0.i) || 1);
        e.a = e.d = t0 + (t1 - t0) * f; e.pass = true;
      });
      res.push(A, ...items);
      k = sg.k1 - 1; // 次は B から
    }
    return res;
  }

  root.PassEstimate = { config: cfg, DEFAULTS, set: applyOverrides, sig: () => sigOf(cfg), compute, mergeOn };
})(typeof window !== "undefined" ? window : globalThis);
