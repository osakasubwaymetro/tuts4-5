// dia_view.js
// version: 1.1.0
// 1.1.0: UI/UX監査の対応。(1) 画面左下の開発用ログ（[DiagramStatic] …ms の黒いボックス）をこの共通部品を使うページでは非表示に
//        （?debug=1 か localStorage dv_debug=1 の時だけ出す）。(2) 選択欄の文字を16pxに（iPhoneでタップ時に自動ズームしない）。
//        (3) 運番の幅・文字サイズを長さに合わせて決める。(4) 初回に開いた時のURLの値（unban / train）を DiaView.firstQuery で渡す。
// 1.0.0: 新規。箱ダイヤ（hakodia.html）とダイヤグラム（diagraph.html）の共通部品。
//        ・既存の路線JSON（DiagramStatic: ダイヤ一覧＋運番シート）から、指定した日・パターンに走る列車を取り出す（新しいデータ形式は不要）
//        ・駅の並びはマスタの station タブ、色はマスタの sujitype タブ（路線×種別のカラーコード）
//        ・併結＝「同じ列車番号で、始発駅・始発時刻が同じ列車が、複数の運番に載っている」ものと判定（trainpos.js の併結と同じ考え方）
//        ・列車の詳細（時刻表）モーダル、会社・路線・日付・パターンの選択欄
//        依存: diagram_static.js（先に読み込む）、dayrule.js（あれば曜日区分の細かい指定に対応）
(function () {
  "use strict";
  const MASTER_BASE = "https://opensheet.elk.sh/1ZooIjdlOwsLZVjQv6KN53h4X2JYUyULYuJTuhbgk95s/";
  const DAY_START = 3 * 3600;            // 運行日は3:00で切り替わる
  const RED_TYPES = new Set(["回送", "臨時", "団体"]);
  const FALLBACK_COLOR = "#455a64";
  const pad = n => String(n).padStart(2, "0");
  const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const fmt = s => s == null ? "" : `${Math.floor(s / 3600)}:${pad(Math.floor((s % 3600) / 60))}`;
  const isTrue = v => ["true", "TRUE", "1", "はい", "有", "✓"].includes(String(v == null ? "" : v).trim());
  const splitSlash = v => String(v || "").split("/").map(x => x.trim()).filter(Boolean);
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } };

  /* ---------- マスタ（station / sujitype / stationalias） ---------- */
  const masters = {};
  async function master(name) {
    if (masters[name]) return masters[name];
    masters[name] = (async () => {
      const key = "dv_master_" + name;
      try {
        const ctl = typeof AbortController === "function" ? new AbortController() : null;
        const timer = ctl ? setTimeout(() => ctl.abort(), 15000) : null;
        let j;
        try { const res = await fetch(MASTER_BASE + encodeURIComponent(name), ctl ? { signal: ctl.signal } : undefined); j = await res.json(); }
        finally { if (timer) clearTimeout(timer); }
        if (Array.isArray(j)) { lsSet(key, JSON.stringify(j)); return j; }
      } catch (e) { /* 控えへ */ }
      try { const c = JSON.parse(lsGet(key, "null")); if (Array.isArray(c)) return c; } catch (e) { /* ignore */ }
      return [];
    })();
    return masters[name];
  }

  /* ---------- 駅名の表記ゆれ（stationalias）。ひらがな・カタカナ・「駅」の有無は同じ駅として扱う ---------- */
  function nameKey(n) {
    return String(n || "").trim().replace(/駅$/, "").replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/ヶ/g, "ケ").replace(/\s/g, "").toLowerCase();
  }
  let aliasCanon = new Map();
  function buildAlias(rows) {
    const canon = new Map();
    (rows || []).forEach(r => {
      const o = nameKey(r["正式名称"]), a = nameKey(r["通称"]);
      if (!o || !a) return;
      const rep = canon.get(o) || canon.get(a) || o;
      canon.set(o, rep); canon.set(a, rep);
    });
    aliasCanon = canon;
  }
  const canonOf = n => { const k = nameKey(n); return aliasCanon.get(k) || k; };

  /* ---------- 祝日 ---------- */
  let holP = null;
  function holidays() {
    if (holP) return holP;
    holP = (async () => {
      const KEY = "tuts4_holidays_cache", WEEK = 7 * 24 * 3600 * 1000;
      try { const c = JSON.parse(lsGet(KEY, "null")); if (c && Date.now() - c.fetchedAt < WEEK) return new Set(c.dates); } catch (e) { /* ignore */ }
      try {
        const res = await fetch("https://holidays-jp.github.io/api/v1/date.json"); const j = await res.json();
        const dates = Object.keys(j); lsSet(KEY, JSON.stringify({ fetchedAt: Date.now(), dates })); return new Set(dates);
      } catch (e) { return new Set(); }
    })();
    return holP;
  }
  const isHoliday = (d, hol) => d.getDay() === 0 || d.getDay() === 6 || hol.has(ymd(d));

  /* ---------- 運行日（3:00で切り替わる） ---------- */
  function serviceDate(now) {
    const n = new Date((now || new Date()).getTime() - DAY_START * 1000);
    return new Date(n.getFullYear(), n.getMonth(), n.getDate());
  }

  /* ---------- ダイヤ一覧の行の絞り込み ---------- */
  function filterLatestRevision(rows) {
    const today = new Date(), groups = {}, pass = [];
    rows.forEach(d => {
      const key = `${d["会社"] || ""}\t${d["ID"] || ""}_${d["運番"] || ""}`; // trainpos.js と同じ（同じ運番シートの登録は最新の適用開始日だけ）
      const raw = String(d["適用開始日"] || "").trim();
      if (!raw) { pass.push(d); return; }
      const date = new Date(raw);
      if (isNaN(date) || date > today) return;
      if (!groups[key] || date > groups[key].date) groups[key] = { row: d, date };
    });
    const keep = new Set([...Object.values(groups).map(g => g.row), ...pass]);
    return rows.filter(d => keep.has(d)); // 元の並び（ダイヤ一覧の順）を保つ
  }
  const DATE_LIKE = /\d{1,2}\s*[\/\-月]\s*\d{1,2}/;
  const diaName = d => String(d["臨時ダイヤ名"] || "").trim();
  const isTempTrainRow = d => !diaName(d) && DATE_LIKE.test(String(d["曜日区分"] || ""));
  function ruleHit(d, date, hol) { const raw = String(d["曜日区分"] || "").trim(); return !!(window.DayRule && raw && DayRule.matches(raw, date, hol)); }
  function plainDayType(d) { const raw = String(d["曜日区分"] || "").trim(); return raw ? (raw.includes("土") || raw.includes("休") ? "holiday" : "weekday") : "both"; }
  // その日（date）・パターンで、この行（運用）が走るか。trainpos.js の runsOn と同じ考え方
  function rowRuns(d, date, hol, pattern, actNames) {
    if (pattern.startsWith("dia:")) {
      const name = pattern.slice(4);
      if (diaName(d)) return diaName(d) === name;
      return isTempTrainRow(d) && ruleHit(d, date, hol);
    }
    if (actNames.size) {
      if (diaName(d)) return actNames.has(diaName(d)) && (!String(d["曜日区分"] || "").trim() || ruleHit(d, date, hol));
      return isTempTrainRow(d) && ruleHit(d, date, hol);
    }
    if (diaName(d)) return false;
    if (window.DayRule && String(d["曜日区分"] || "").trim()) return DayRule.matches(String(d["曜日区分"]).trim(), date, hol);
    const t = plainDayType(d);
    return t === "both" || t === (isHoliday(date, hol) ? "holiday" : "weekday");
  }

  /* ---------- 運用シート → 列車 ---------- */
  function parseTimes(v) {
    return [...String(v || "").matchAll(/(\d{1,2}):(\d{2})(?::(\d{2}))?/g)].map(m => (Number(m[1]) % 24) * 3600 + Number(m[2]) * 60 + (m[3] ? Number(m[3]) : 0));
  }
  // 運用1つ分の行 → 列車の配列。時刻は秒。日跨ぎは+24hで連続させ、3:00より前に始まる運用は前日の続き（24:xx）にする
  function sheetToTrains(rows) {
    const groups = []; let cur = null, curNum = null;
    rows.forEach(r => { const num = r["列車番号"]; if (cur && num === curNum) cur.push(r); else { cur = [r]; curNum = num; groups.push(cur); } });
    let prev = null; const out = [];
    groups.forEach(group => {
      const stops = [];
      group.forEach((r, i) => {
        if (!r["駅名"]) return;
        const f = parseTimes(r["発車時刻"]), last = i === group.length - 1;
        let a = f.length ? f[0] : null;
        let d = f.length >= 2 ? f[1] : (f.length === 1 ? (last ? null : f[0]) : null);
        [["a", a], ["d", d]].forEach(([k, v]) => {
          if (v == null) return;
          let t = v;
          while (prev != null && t < prev - 3 * 3600) t += 86400; // 3時間より大きく戻ったら日跨ぎ（同じ運用の中は時刻順のため）
          prev = t;
          if (k === "a") a = t; else d = t;
        });
        const type = splitSlash(r["種別"])[0] || "", bounds = splitSlash(r["行先"]);
        stops.push({ s: String(r["駅名"]).trim(), a, d, type, bound: bounds[0] || "", pass: !type && !bounds.length });
      });
      if (stops.length) out.push({ num: String(group[0]["列車番号"] || ""), stops });
    });
    // 最初の列車が3:00より前に始まる運用は、前日の続き（24:xx）として扱う（運行日の切り替えは3:00）
    if (out.length) {
      const s0 = out[0].stops[0], t0 = s0.d != null ? s0.d : s0.a;
      if (t0 != null && t0 < DAY_START) out.forEach(t => t.stops.forEach(sp => { if (sp.a != null) sp.a += 86400; if (sp.d != null) sp.d += 86400; }));
    }
    return out;
  }

  /* ---------- 読み込み ---------- */
  async function manifestEntries() {
    const m = await DiagramStatic.getManifest();
    return (m.files || []).filter(f => f && f.file && f.route).map(f => ({ company: f.company || "", route: f.route }));
  }

  function typeColorOf(sujiMap, route, type) {
    const t = String(type || "").trim();
    if (!t) return "";
    return sujiMap.get(String(route || "") + "\t" + t) || "";
  }

  // opts: { company, route, date: Date, pattern: "auto"|"weekday"|"holiday"|"dia:名前" }
  async function load(opts) {
    if (!window.DiagramStatic) throw new Error("diagram_static.js が読み込まれていません");
    const route = opts.route, company = opts.company || "";
    const pattern = opts.pattern || "auto";
    const [stRows, sujiRows, aliasRows, hol] = await Promise.all([master("station"), master("sujitype"), master("stationalias"), holidays()]);
    buildAlias(aliasRows);
    const suji = new Map();
    (sujiRows || []).forEach(r => {
      const rt = String(r["路線"] || "").trim(), ty = String(r["種別"] || "").trim();
      let c = String(r["カラーコード"] || "").trim();
      if (/^#[0-9a-f]{3}$/i.test(c)) c = "#" + c.slice(1).split("").map(x => x + x).join("");
      if (rt && ty && /^#[0-9a-f]{6}$/i.test(c)) suji.set(rt + "\t" + ty, c.toLowerCase());
    });

    // 評価する日。平日／土休日ダイヤは、選んだ日以降で最初に該当する日。臨時ダイヤは、その臨時ダイヤが走る日
    const base = new Date(opts.date.getFullYear(), opts.date.getMonth(), opts.date.getDate());
    let evalDate = base;
    if (pattern === "weekday" || pattern === "holiday") {
      for (let i = 0; i < 14; i++) { const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i); if (isHoliday(d, hol) === (pattern === "holiday")) { evalDate = d; break; } }
    }
    const isDia = pattern.startsWith("dia:");
    let list = await DiagramStatic.routeList(company, route, isDia ? { upcoming: true } : { date: evalDate });
    if (!list) throw new Error("ダイヤを取得できませんでした（路線JSONが読めません）");
    let rows = filterLatestRevision(list.filter(d => String(d["路線"] || "").split(",").map(x => x.trim()).includes(route)));
    const diaNames = [...new Set(rows.map(diaName).filter(Boolean))];
    if (isDia) {
      const name = pattern.slice(4);
      for (let i = 0; i <= 800; i++) { // その臨時ダイヤが走る日（今日から先で最初の日）
        const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
        if (rows.some(r => diaName(r) === name && (!String(r["曜日区分"] || "").trim() || ruleHit(r, d, hol)))) { evalDate = d; break; }
      }
    }
    const actNames = new Set();
    if (!isDia && pattern === "auto") rows.forEach(r => { if (diaName(r) && ruleHit(r, evalDate, hol)) actNames.add(diaName(r)); });
    const runRows = rows.filter(d => rowRuns(d, evalDate, hol, pattern, actNames));

    // 駅の並び（マスタの station タブの並び。via_ は除く）。無ければ列車に出てくる順
    let stations = (stRows || []).filter(r => String(r["路線"] || "").trim() === route && !String(r["駅名"] || "").startsWith("via_")).map(r => String(r["駅名"] || "").trim()).filter(Boolean);

    const units = [], trains = [], warns = [];
    runRows.forEach((d, ri) => {
      const sheet = DiagramStatic.sheet(d["ID"], d["運番"], d["会社"]);
      if (!sheet) { warns.push(`運番${d["運番"] || ""}のシートが読めませんでした`); return; }
      const ts = sheetToTrains(sheet);
      if (!ts.length) return;
      const unit = {
        key: `${d["会社"] || ""}|${d["ID"] || ""}|${d["運番"] || ""}|${ri}`, unban: String(d["運番"] || ""), cars: parseInt(d["両数"], 10) || 0,
        company: d["会社"] || "", diaName: diaName(d), dayRaw: String(d["曜日区分"] || "").trim(),
        depotTxt: String(d["出区"] || "").trim(), inTxt: String(d["入区"] || "").trim(), trains: []
      };
      ts.forEach(t => {
        const first = t.stops.find(s => s.type) || t.stops[0];
        const bounds = []; t.stops.forEach(s => { if (s.bound && !bounds.includes(s.bound)) bounds.push(s.bound); });
        const T = { num: t.num, unban: unit.unban, unit, cars: unit.cars, stops: t.stops, type: first ? first.type : "", bound: (t.stops.find(s => s.bound) || {}).bound || "", bounds, dayRaw: unit.dayRaw, diaName: unit.diaName };
        const c = typeColorOf(suji, route, T.type);
        T.color = c || (RED_TYPES.has(T.type) ? "#d32f2f" : FALLBACK_COLOR);
        T.hasSuji = !!c;
        T.dashed = RED_TYPES.has(T.type);
        const s0 = t.stops[0], sN = t.stops[t.stops.length - 1];
        T.t0 = s0.d != null ? s0.d : s0.a; T.t1 = sN.a != null ? sN.a : sN.d;
        unit.trains.push(T); trains.push(T);
      });
      units.push(unit);
    });

    if (!stations.length) { // マスタに無い路線: 列車に出てくる駅を、出てきた順に並べる
      const seen = new Set();
      trains.forEach(T => T.stops.forEach(s => { const k = canonOf(s.s); if (!seen.has(k)) { seen.add(k); stations.push(s.s); } }));
      warns.push("駅の並びがマスタに無いため、列車に出てくる順にしています");
    }
    const idxByKey = new Map(); stations.forEach((n, i) => { const k = canonOf(n); if (!idxByKey.has(k)) idxByKey.set(k, i); });
    trains.forEach(T => {
      T.stops.forEach(s => { const i = idxByKey.get(canonOf(s.s)); s.i = i == null ? -1 : i; });
      T.mapped = T.stops.filter(s => s.i >= 0);
    });

    // 併結: 同じ列車番号・同じ始発駅・始発時刻の列車が、複数の運番に載っている
    const groups = new Map();
    trains.forEach(T => {
      if (!T.num) return;
      const s0 = T.stops[0], k = `${T.num}|${canonOf(s0.s)}|${s0.d != null ? s0.d : s0.a}`;
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(T);
    });
    groups.forEach(g => {
      const us = []; g.forEach(T => { if (!us.includes(T.unit)) us.push(T.unit); });
      if (us.length < 2) return;
      g.forEach(T => { T.couple = [T.unit.unban, ...us.filter(u => u !== T.unit).map(u => u.unban)]; T.coupleUnits = us.map(u => u.key); });
    });

    // 出区・入区（ダイヤ一覧に「出区」「入区」列があればそれ、無ければ最初の列車の始発・最後の列車の終着）
    units.forEach(u => {
      const a = u.trains[0], z = u.trains[u.trains.length - 1];
      const s0 = a.stops[0], sN = z.stops[z.stops.length - 1];
      u.depot = u.depotTxt || `${s0.s} ${fmt(s0.d != null ? s0.d : s0.a)}`;
      u.inbound = u.inTxt || `${sN.s} ${fmt(sN.a != null ? sN.a : sN.d)}`;
    });

    return { route, company, evalDate, pattern, stations, units, trains, diaNames, warns, suji };
  }

  /* ---------- 列車の詳細モーダル ---------- */
  let styleDone = false;
  function injectStyle() {
    if (styleDone) return; styleDone = true;
    const st = document.createElement("style");
    st.textContent = `
.dv-ctl{background:#fff;border-radius:14px;padding:12px 14px;box-shadow:0 4px 12px rgba(0,0,0,.08);margin-bottom:12px;display:flex;flex-wrap:wrap;gap:8px 10px;align-items:flex-end}
.dv-ctl label{display:block;font-size:11px;font-weight:bold;color:#555;margin-bottom:3px}
.dv-ctl select,.dv-ctl input{padding:7px 9px;border:1.5px solid #ddd;border-radius:8px;font-size:16px;font-family:inherit;background:#fafafa;max-width:46vw}
.dv-ctl button{padding:9px 16px;border:none;border-radius:8px;background:#004C97;color:#fff;font-size:15px;font-weight:bold;cursor:pointer}
.dv-status{font-size:13px;color:#888;text-align:center;padding:18px 0}.dv-status.err{color:#E60012}
.dv-warn{font-size:12px;color:#a15c00;background:#fff6e5;border-radius:8px;padding:6px 10px;margin-bottom:8px}
.dv-legend{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}
.dv-chip{display:inline-flex;align-items:center;gap:5px;font-size:12px;border:1.5px solid #ccc;border-radius:999px;padding:2px 10px;background:#fff;cursor:pointer;user-select:none}
.dv-chip i{display:inline-block;width:14px;height:0;border-top:3px solid}
.dv-chip.off{opacity:.4;text-decoration:line-through}
.dv-ov{display:none;position:fixed;inset:0;z-index:10001;background:rgba(0,0,0,.4);align-items:center;justify-content:center;padding:16px}
.dv-ov.show{display:flex}
.dv-modal{background:#fff;border-radius:14px;max-width:460px;width:100%;max-height:84vh;display:flex;flex-direction:column;overflow:hidden}
.dv-mh{padding:12px 16px;color:#fff;display:flex;justify-content:space-between;align-items:flex-start;gap:8px;font-weight:bold;font-size:15px}
.dv-mh small{display:block;font-weight:normal;font-size:11px;opacity:.9;margin-top:2px}
.dv-mh button{background:none;border:none;color:#fff;font-size:18px;cursor:pointer;line-height:1}
.dv-mb{padding:10px 16px 14px;overflow-y:auto;font-size:13px}
.dv-tags{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.dv-tag{font-size:11px;background:#eef4ff;color:#004C97;border-radius:6px;padding:2px 8px}
.dv-mb table{width:100%;border-collapse:collapse;font-size:12px}
.dv-mb th{text-align:left;color:#888;font-weight:normal;padding:4px 5px;border-bottom:2px solid #eee;white-space:nowrap}
.dv-mb td{padding:5px;border-bottom:1px solid #eee;white-space:nowrap;font-variant-numeric:tabular-nums}
.dv-mb tr.pass td{color:#aaa}.dv-mb tr.out td{color:#999;font-style:italic}
.dv-links{margin-top:10px;display:flex;gap:8px;flex-wrap:wrap}
.dv-links a{font-size:12px;color:#004C97;text-decoration:none;border:1px solid #004C97;border-radius:8px;padding:5px 10px}
`;
    document.head.appendChild(st);
  }
  // links: [{label, href}]
  function openDetail(T, links) {
    injectStyle();
    let ov = document.getElementById("dvOverlay");
    if (!ov) {
      ov = document.createElement("div"); ov.id = "dvOverlay"; ov.className = "dv-ov";
      ov.onclick = e => { if (e.target === ov) ov.classList.remove("show"); };
      document.body.appendChild(ov);
    }
    const rows = T.stops.map(s => {
      const cls = s.i < 0 ? "out" : (s.pass ? "pass" : "");
      const arr = s.a != null ? fmt(s.a) : "", dep = s.d != null ? fmt(s.d) : "";
      return `<tr class="${cls}"><td>${esc(s.s)}</td><td>${s.pass ? "通過" : arr}</td><td>${s.pass ? "" : (dep && dep !== arr ? dep : (s.d != null && s.a != null ? "〃" : ""))}</td></tr>`;
    }).join("");
    const tags = [`運番 ${esc(T.unban)}`, T.cars ? `${T.cars}両` : "", T.couple ? `併結 ${esc(T.couple.join("+"))}` : "", T.diaName ? esc(T.diaName) : "", T.dayRaw ? esc(T.dayRaw) : ""].filter(Boolean);
    const first = T.stops[0], last = T.stops[T.stops.length - 1];
    ov.innerHTML = `<div class="dv-modal"><div class="dv-mh" style="background:${esc(T.color)}"><div>${esc(T.num || "（番号なし）")} ${esc(T.type)}${T.bound ? " " + esc(T.bound) + "行き" : ""}<small>${esc(first.s)} ${fmt(first.d != null ? first.d : first.a)} → ${esc(last.s)} ${fmt(last.a != null ? last.a : last.d)}</small></div><button type="button" aria-label="閉じる">✕</button></div>`
      + `<div class="dv-mb"><div class="dv-tags">${tags.map(t => `<span class="dv-tag">${t}</span>`).join("")}</div>`
      + `<table><tr><th>駅</th><th>着</th><th>発</th></tr>${rows}</table>`
      + ((links && links.length) ? `<div class="dv-links">${links.map(l => `<a href="${esc(l.href)}">${esc(l.label)}</a>`).join("")}</div>` : "")
      + `</div></div>`;
    ov.querySelector(".dv-mh button").onclick = () => ov.classList.remove("show");
    ov.classList.add("show");
  }

  /* ---------- 選択欄（会社・路線・日付・パターン） ---------- */
  // el にHTMLを作る。onGo(state) を、表示ボタン・初回で呼ぶ。state = { company, route, date, pattern }
  async function mountControls(el, onGo) {
    injectStyle();
    const q = new URLSearchParams(location.search);
    let entries = [];
    try { entries = await manifestEntries(); } catch (e) { /* 下で表示 */ }
    const companies = [...new Set(entries.map(e => e.company))];
    const want = { company: q.get("company") || lsGet("dv_company", ""), route: q.get("route") || lsGet("dv_route", "") };
    const todayStr = ymd(serviceDate());
    el.innerHTML = `<div><label>会社</label><select id="dvCo"></select></div><div><label>路線</label><select id="dvRt"></select></div>`
      + `<div><label>日付</label><input type="date" id="dvDate" value="${esc(q.get("date") || todayStr)}"></div>`
      + `<div><label>パターン</label><select id="dvPat"><option value="auto">自動（その日のダイヤ）</option><option value="weekday">平日ダイヤ</option><option value="holiday">土休日ダイヤ</option></select></div>`
      + `<button type="button" id="dvGo">表示</button>`;
    const co = el.querySelector("#dvCo"), rt = el.querySelector("#dvRt"), dt = el.querySelector("#dvDate"), pt = el.querySelector("#dvPat");
    co.innerHTML = companies.map(c => `<option value="${esc(c)}">${esc(c || "（会社なし）")}</option>`).join("");
    if (companies.includes(want.company)) co.value = want.company;
    const fillRoutes = keep => {
      const rs = [...new Set(entries.filter(e => e.company === co.value).map(e => e.route))];
      rt.innerHTML = rs.map(r => `<option value="${esc(r)}">${esc(r)}</option>`).join("");
      if (keep && rs.includes(keep)) rt.value = keep;
    };
    fillRoutes(want.route);
    co.onchange = () => fillRoutes("");
    const state = () => ({ company: co.value, route: rt.value, date: (() => { const m = String(dt.value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : serviceDate(); })(), pattern: pt.value });
    const go = () => { const s = state(); lsSet("dv_company", s.company); lsSet("dv_route", s.route); onGo(s); };
    el.querySelector("#dvGo").onclick = go;
    pt.onchange = go; dt.onchange = go;
    const api = {
      state,
      go,
      setPatterns(names, cur) {
        const sel = pt.value;
        pt.innerHTML = `<option value="auto">自動（その日のダイヤ）</option><option value="weekday">平日ダイヤ</option><option value="holiday">土休日ダイヤ</option>` + names.map(n => `<option value="dia:${esc(n)}">${esc(n)}</option>`).join("");
        pt.value = [...pt.options].some(o => o.value === (cur || sel)) ? (cur || sel) : "auto";
      },
      setPattern(v) { if ([...pt.options].some(o => o.value === v)) pt.value = v; }
    };
    if (q.get("pattern")) { pt.innerHTML += `<option value="${esc(q.get("pattern"))}">${esc(q.get("pattern").replace(/^dia:/, ""))}</option>`; pt.value = q.get("pattern"); }
    if (!entries.length) return Object.assign(api, { empty: true });
    return api;
  }

  // 開発用ログ（diagram_static.js が左下に出す黒いボックス）は本番では出さない。?debug=1 か localStorage dv_debug=1 の時だけ出す
  try {
    if (!/[?&]debug=1/.test(location.search) && lsGet("dv_debug", "") !== "1") {
      const hs = document.createElement("style"); hs.textContent = "#diagLogBox{display:none!important}"; (document.head || document.documentElement).appendChild(hs);
    }
  } catch (e) { /* ignore */ }
  const firstQuery = new URLSearchParams(location.search);

  window.DiaView = { firstQuery, load, openDetail, mountControls, fmt, esc, ymd, serviceDate, RED_TYPES, injectStyle };
})();
