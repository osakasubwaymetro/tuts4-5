/**
 * nav.js — 共通ヘッダー管理ファイル
 * 新しいページを追加するときは NAV_LINKS だけ編集してください
 *
 * version: 1.8.2
 * 1.8.2: 運営の「ダイヤ管理」ポップアップに「Train Navi 車内放送」（navi_conductor.html）を追加し、地点音声と分けた
 * 1.8.1: 運営の「ダイヤ管理」ポップアップに「Train Navi 地点音声」（navi_points.html）を追加
 * 1.8.0: メニューに「箱ダイヤ」（hakodia.html）と「ダイヤグラム」（diagraph.html）を追加
 * 1.7.0: 運営ログイン時だけ、ヘッダーに「ダイヤ管理」ボタンを追加（押すと「ダイヤ管理ページ」「JSONジェネレーター」へのリンクが出る）
 * 1.6.5: (1) メニュー（.nav-dropdown）にmax-height + overflow-y:autoを追加。
 *        ページが増えて縦に長くなった時、スマホの画面高さを超えた分がスクロール
 *        できず「ログアウト」ボタンが見切れて押せなくなる問題を修正。
 *        (2) 管理者メニューに「乗車回数ランキング」（ride_ranking.html）を追加
 * 1.6.4: ヘッダーから降車記録に回答した直後でも、新規乗車記録を投稿すると
 *        答えたはずの降車記録をまた聞かれてしまう不具合を修正。
 *        原因は、投稿直後に強制実行されるnavMaybeRefreshRideDataの
 *        降車データ再取得（サーバーから取得して丸ごと上書き）が、
 *        GAS/スプレッドシート側への書き込みがまだ間に合っていないタイミングで
 *        先に返ってくると、ローカルに楽観的に反映済みだった「回答済み」の記録が
 *        上書きで消えてしまい、_navVerifyDescentFlagsが未回答と誤判定して
 *        pending_descentを作り直していたこと。サーバー取得分とローカルの
 *        既存キャッシュをマージするように変更（上書きではなく追加）して解消
 * 1.6.3: メニューに「時刻表」（timetable.html）を追加
 * 1.6.2: ヘッダーの「降車駅未回答」から回答しても赤ボタンが消えない不具合を修正。
 *        原因は、スプレッドシート側の時刻（"yyyy-MM-dd HH:mm"、スペース区切り）と
 *        ローカルのdatetime-local由来の時刻（"yyyy-MM-ddTHH:mm"、T区切り）の
 *        文字列表記が異なり、_navVerifyDescentFlagsの一致判定が全部falseになって、
 *        回答直後に自動生成ロジックがpending_descentを作り直してしまっていたこと。
 *        show.html側で使われているtimeKeyMatch（文字列一致→ダメならDateとして比較）
 *        と同じ方式の時刻比較に統一した
 * 1.6.1: メニューに「編成表」（formation-chart.html）を追加
 * 1.6.0: どのページを開いても、乗車・降車データを裏で最新化する仕組みを追加。
 *        最終更新から1時間以上経ってたら自動更新、乗車・降車を記録した時は即時更新
 * 1.5.8: フラグが無くても、実際のキャッシュデータ上で最新の乗車記録に降車駅が
 *        記録されていなければ、pending_descentを自動生成するように対応。
 *        投稿直後以外（show.htmlで最新化した時など）でもボタンが正しく出るように
 * 1.5.7: _navVerifyDescentFlagsの「乗車記録が削除された」判定が、投稿直後はまだ
 *        ローカルキャッシュが更新されておらず誤検知して、セットした直後のフラグを
 *        自分で消してしまうバグを修正。この判定は廃止し、「既に降車駅記録済み」の
 *        判定だけ残した
 * 1.5.6: 降車駅未回答ボタンを出す前に、ローカルにキャッシュ済みの乗車・降車データと
 *        突き合わせて検証するように追加。乗車記録が削除された・別端末で既に降車記録
 *        済みだった場合に、古いフラグが残ってボタンが消えないケースに対応
 * 1.5.5: refreshNavDescentButton()を追加。リロード無しで「降車駅未回答」ボタンの
 *        表示・非表示をその場で切り替えられるように
 * 1.5.4: ヘッダーの降車駅未回答ボタンが、投稿直後の自動ポップアップと同じ関数を
 *        使っていたのを分離（openPendingDescentManuallyに変更）
 * 1.5.3: 「降車駅未回答」ボタンが、次の投稿を待たず1件目の投稿直後から出るように変更
 * 1.5.2: 管理者メニューに「入場編成一覧」（maintenance.html）を追加
 * 1.5.1: メニューに「乗車路線マップ確認用」（linemap.html）を追加
 * 1.5.0: お知らせ・お問い合わせページ（contact.html）をメニューに追加。
 *        管理者メニューに「お問い合わせ管理」（inquiries.html）を追加
 * 1.4.1: 管理者専用リンクの対象を「運営」のみに限定（他の特定ユーザー名の許可を削除）
 * 1.4.0: 管理者専用リンクの対象に「運営」を追加（今まで特定ユーザー名のみだった）
 * 1.3.0: 過去分の一括チェック機能を撤去（乗車履歴ページから個別に記録する方式に変更したため）
 */

// ===== ① ナビゲーションのリンク一覧 =====
// ここを編集するだけで全ページのメニューが更新されます
const NAV_LINKS = [
  { href: "index.html",      icon: "📝", label: "新規投稿" },
  { href: "show.html",       icon: "📜", label: "投稿履歴" },
  { href: "statistick.html", icon: "📊", label: "統計情報" },
  { href: "linemap.html",    icon: "🗺", label: "乗車路線マップ確認用" },
  { href: "formation-chart.html", icon: "🚃", label: "編成表" },
  { href: "timetable.html",  icon: "🕐", label: "時刻表" },
  { href: "hakodia.html",    icon: "📦", label: "箱ダイヤ" },
  { href: "diagraph.html",   icon: "📈", label: "ダイヤグラム" },
  { href: "stampbook.html",  icon: "🎫", label: "スタンプ帳" },
  { href: "contact.html",    icon: "📩", label: "お知らせ・お問い合わせ" },
  { href: "settings.html",   icon: "⚙️", label: "設定" },
];

// ===== ② CSS =====
const NAV_CSS = `
  .nav-header {
    background-color: #004C97;
    color: white;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 16px;
    height: 54px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.18);
    position: sticky;
    top: 0;
    z-index: 9999;
  }
  .nav-title {
    font-weight: bold;
    font-size: 15px;
    letter-spacing: 0.05em;
    color: white;
  }
  .nav-right {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .nav-username {
    font-weight: bold;
    font-size: 13px;
    color: #FFD700;
  }
  .nav-descent-btn {
    background: #E60012;
    border: none;
    color: white;
    font-size: 13px;
    font-weight: bold;
    padding: 5px 9px;
    border-radius: 8px;
    cursor: pointer;
    line-height: 1;
    animation: navDescentPulse 1.6s infinite;
  }
  @keyframes navDescentPulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.6; }
  }
  .nav-dia-wrap { position: relative; }
  .nav-dia-btn {
    background: #FFD700;
    border: none;
    color: #004C97;
    font-size: 13px;
    font-weight: bold;
    padding: 6px 9px;
    border-radius: 8px;
    cursor: pointer;
    line-height: 1;
    white-space: nowrap;
  }
  .nav-dia-pop {
    display: none;
    position: absolute;
    top: 42px;
    right: 0;
    background: white;
    border-radius: 12px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.22);
    min-width: 210px;
    padding: 6px 0;
    z-index: 10000;
  }
  .nav-dia-pop.open { display: block; }
  .nav-dia-pop a {
    display: block;
    padding: 11px 18px;
    font-size: 14px;
    color: #222;
    text-decoration: none;
    white-space: nowrap;
  }
  .nav-dia-pop a:hover { background: #F0F4FA; }
  @media (max-width: 460px) { .nav-dia-btn .nav-dia-label { display: none; } }
  .nav-menu-btn {
    background: white;
    border: none;
    color: #004C97;
    font-size: 20px;
    width: 36px;
    height: 36px;
    border-radius: 8px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.2s, color 0.2s;
    line-height: 1;
  }
  .nav-menu-btn:hover { background: #E60012; color: white; }
  .nav-dropdown {
    position: fixed;
    top: 54px;
    right: 16px;
    background: white;
    border-radius: 14px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.18);
    min-width: 220px;
    padding: 10px 0;
    z-index: 9998;
    transform: translateY(-8px) scale(0.97);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.18s ease, transform 0.18s ease;
    /* ページ（管理者用リンク込み）が増えてメニューが縦に長くなっても、
       画面の高さを超えた分はスクロールさせて、ログアウト等が必ず操作できるようにする */
    max-height: calc(100vh - 70px);
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
  }
  .nav-dropdown.open {
    opacity: 1;
    pointer-events: all;
    transform: translateY(0) scale(1);
  }
  .nav-dropdown a, .nav-dropdown button.nav-logout {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 11px 20px;
    font-size: 14px;
    color: #222;
    text-decoration: none;
    background: none;
    border: none;
    width: 100%;
    text-align: left;
    cursor: pointer;
    font-family: inherit;
    transition: background 0.15s;
  }
  .nav-dropdown a:hover, .nav-dropdown button.nav-logout:hover {
    background: #F0F4FA;
  }
  .nav-dropdown a.nav-active {
    color: #004C97;
    font-weight: bold;
    background: #EEF4FF;
  }
  .nav-divider {
    height: 1px;
    background: #eee;
    margin: 6px 0;
  }
  .nav-user-row {
    padding: 10px 20px 8px;
    font-size: 12px;
    color: #999;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .nav-user-name {
    font-weight: bold;
    color: #004C97;
    font-size: 14px;
  }
  .nav-backdrop {
    display: none;
    position: fixed;
    inset: 0;
    z-index: 9997;
  }
  .nav-backdrop.open { display: block; }
`;

// ===== ③ ヘッダーを生成して挿入する関数 =====
/* ----------------------------------------
   全ページ共通：乗車・降車データの裏更新
   最終更新から1時間以上経ってたら（or 強制指定時）、裏で最新を取得してキャッシュを更新する。
   nav.jsはどのページでも読み込まれるので、ここに置くとサイト全体で効く
---------------------------------------- */
const NAV_RIDES_GAS_URL = "https://script.google.com/macros/s/AKfycbyWTr6ejDZKkaw9owEM8yLcl6-6w5pHeyk2hWdX6Lw1INNg5ZxuhvCx7PPfOmxWHC17/exec";
const NAV_TRANSFERS_GAS_URL = "https://script.google.com/macros/s/AKfycbwOzhHMk2WRtcUHvSMfnrimIQxUk-_dZN_43I-m8fpMNVxomE7emhevGGyC3UnLR3ejBw/exec";
const NAV_RIDE_TIME_PREFIX = "乗車_";
function _navStripRideTimePrefix(v) {
  return typeof v === "string" && v.indexOf(NAV_RIDE_TIME_PREFIX) === 0 ? v.slice(NAV_RIDE_TIME_PREFIX.length) : v;
}

// スプシ側の時刻（"yyyy-MM-dd HH:mm"）とローカルのdatetime-local由来の時刻
// （"yyyy-MM-ddTHH:mm"）は文字列表記が違うだけで同じ時刻を指していることがあるため、
// 単純な文字列一致がダメならDateとして比較する（show.htmlのtimeKeyMatchと同じ方式）
function _navTimeKeyMatch(a, b) {
  if (!a || !b) return false;
  if (String(a) === String(b)) return true;
  const da = new Date(a), db = new Date(b);
  return !isNaN(da) && !isNaN(db) && da.getTime() === db.getTime();
}

function navMaybeRefreshRideData(force) {
  const uname = localStorage.getItem("username");
  if (!uname) return;

  const LAST_KEY = "tuts4_last_data_refresh_" + uname;
  const ONE_HOUR = 60 * 60 * 1000;
  const last = Number(localStorage.getItem(LAST_KEY) || 0);
  if (!force && Date.now() - last < ONE_HOUR) return;

  localStorage.setItem(LAST_KEY, String(Date.now())); // 連続実行を防ぐため先に記録しておく

  fetch(NAV_RIDES_GAS_URL)
    .then(r => r.json())
    .then(all => {
      if (!Array.isArray(all)) return;
      const mine = all.filter(r => String(r["ユーザー名"]) === String(uname));
      localStorage.setItem("tuts4_show_cache_" + uname, JSON.stringify(mine));
      if (typeof refreshNavDescentButton === "function") refreshNavDescentButton();
    })
    .catch(() => { /* 失敗時は次回の定期チェックに任せる */ });

  fetch(NAV_TRANSFERS_GAS_URL)
    .then(r => r.json())
    .then(all => {
      if (!Array.isArray(all)) return;
      const mine = all
        .filter(t => String(t["ユーザー名"]) === String(uname))
        .map(t => ({ ...t, "元の乗車時刻": _navStripRideTimePrefix(t["元の乗車時刻"]) }));
      // サーバーから取れた分をそのまま上書きするのではなく、ローカルにだけ先に
      // 反映済み（submitDescentValueが投稿直後に楽観的に書き込んだもの）の分と
      // マージする。GAS/スプレッドシート側への書き込みが遅れていて、まだ
      // サーバー側に反映されていないタイミングでこのfetchが先に返ってくると、
      // 「もう答えたはずの降車記録」がローカルキャッシュから消えてしまい、
      // 次の投稿時に_navVerifyDescentFlagsが「未回答」と誤判定して
      // pending_descentを作り直してしまう（＝答えたのにまた聞かれる）ことがあった
      let existing = [];
      try { existing = JSON.parse(localStorage.getItem("tuts4_transfers_cache_" + uname) || "[]"); } catch (e) { /* ignore */ }
      const merged = [...mine];
      existing.forEach(e => {
        const dup = merged.some(m => String(m["ユーザー名"]) === String(e["ユーザー名"]) && _navTimeKeyMatch(m["元の乗車時刻"], e["元の乗車時刻"]));
        if (!dup) merged.push(e);
      });
      localStorage.setItem("tuts4_transfers_cache_" + uname, JSON.stringify(merged));
      if (typeof refreshNavDescentButton === "function") refreshNavDescentButton();
    })
    .catch(() => { /* 失敗時は次回の定期チェックに任せる */ });
}

function initNav(pageTitle) {
  // CSS を <head> に注入
  const style = document.createElement("style");
  style.textContent = NAV_CSS;
  document.head.appendChild(style);

  // 現在のページファイル名を取得（アクティブ判定用）
  const currentFile = location.pathname.split("/").pop() || "index.html";

  // 現在のユーザー
  const currentUser = localStorage.getItem("username") || "";

  // 管理者のみ表示するリンク
  const ADMIN_USERS = ["運営"];
  const adminLinks = ADMIN_USERS.includes(currentUser)
    ? [
        { href: "log.html", icon: "🔍", label: "ログ管理" },
        { href: "inquiries.html", icon: "📮", label: "お問い合わせ管理" },
        { href: "maintenance.html", icon: "🛠", label: "入場編成一覧" },
        { href: "ride_ranking.html", icon: "📈", label: "乗車回数ランキング" },
      ]
    : [];

  // メニューリンクを生成（通常リンク＋管理者リンク）
  const linkHTML = [...NAV_LINKS, ...adminLinks].map(link => {
    const isActive = link.href === currentFile ? 'class="nav-active"' : '';
    return `<a href="${link.href}" ${isActive}>${link.icon} ${link.label}</a>`;
  }).join("");

  // 未回答の降車記録があるかチェック（ページ問わず localStorage で判定できる）
  if (typeof _navVerifyDescentFlags === "function") _navVerifyDescentFlags();
  const hasPendingDescent = !!localStorage.getItem("tuts4_awaiting_descent_answer") || !!localStorage.getItem("tuts4_pending_descent");
  const descentBtnHTML = hasPendingDescent
    ? `<button class="nav-descent-btn" onclick="_navOpenPendingDescent()" title="前回の降車駅が未回答です">🚏 降車駅未回答</button>`
    : "";

  // 運営だけ：ヘッダーの「ダイヤ管理」ボタン（ダイヤ管理ページ／JSONジェネレーターへ）
  const diaBtnHTML = ADMIN_USERS.includes(currentUser)
    ? `<div class="nav-dia-wrap">
         <button class="nav-dia-btn" onclick="_navDiaToggle(event)" title="ダイヤ管理">🗂<span class="nav-dia-label"> ダイヤ管理</span></button>
         <div class="nav-dia-pop" id="navDiaPop">
           <a href="dia_admin.html">✏️ ダイヤ管理ページ</a>
           <a href="generator.html">⚙️ JSONジェネレーター</a>
           <a href="navi_points.html">📍 Train Navi 地点放送</a>
           <a href="navi_conductor.html">🎤 Train Navi 車内放送</a>
         </div>
       </div>`
    : "";

  // ヘッダー全体のHTML
  const navHTML = `
    <header class="nav-header">
      <div class="nav-title">${pageTitle}</div>
      <div class="nav-right">
        ${descentBtnHTML}
        ${diaBtnHTML}
        <span class="nav-username" id="navUsernameDisplay"></span>
        <button class="nav-menu-btn" onclick="_navToggle()" aria-label="メニュー">☰</button>
      </div>
    </header>

    <div class="nav-backdrop" id="navBackdrop" onclick="_navClose()"></div>
    <div class="nav-dropdown" id="navDropdown">
      <div class="nav-user-row">
        👤 <span class="nav-user-name" id="navMenuUsername"></span> さん
      </div>
      <div class="nav-divider"></div>
      ${linkHTML}
      <div class="nav-divider"></div>
      <button class="nav-logout" onclick="logout()">🚪 ログアウト</button>
    </div>
  `;

  // <body> の先頭に挿入
  document.body.insertAdjacentHTML("afterbegin", navHTML);

  // ユーザー名を表示
  const u = localStorage.getItem("username") || "";
  document.getElementById("navUsernameDisplay").textContent = u;
  document.getElementById("navMenuUsername").textContent = u;

  // どのページを開いても、最終更新から1時間以上経ってたら裏で乗車・降車データを更新する
  navMaybeRefreshRideData(false);
}

// ===== ④ 開閉ロジック =====
function _navDiaToggle(ev) {
  if (ev) ev.stopPropagation();
  const pop = document.getElementById("navDiaPop");
  if (pop) pop.classList.toggle("open");
}
document.addEventListener("click", () => {
  const pop = document.getElementById("navDiaPop");
  if (pop) pop.classList.remove("open");
});

function _navToggle() {
  document.getElementById("navDropdown").classList.toggle("open");
  document.getElementById("navBackdrop").classList.toggle("open");
}

function _navClose() {
  document.getElementById("navDropdown").classList.remove("open");
  document.getElementById("navBackdrop").classList.remove("open");
}

// 投稿・回答のたびに呼ぶと、ページをリロードしなくても「降車駅未回答」ボタンの
// 表示・非表示をその場で切り替えられる
// pending/awaiting の中身が、実際にはもう存在しない（削除済み）・もう答え済み（別端末で
// 記録済み）になってないかを、ローカルにキャッシュ済みの乗車・降車データと突き合わせて確認する。
// おかしければその場でフラグを消す（キャッシュが古い場合までは検知できないが、
// show.html等を開いてキャッシュが更新されていれば、次にヘッダーを描画した時に直る）
function _navVerifyDescentFlags() {
  const uname = localStorage.getItem("username");
  if (!uname) return;

  function readCache(key) {
    try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) { return []; }
  }
  const rides = readCache("tuts4_show_cache_" + uname);
  const transfers = readCache("tuts4_transfers_cache_" + uname);
  if (!rides.length && !transfers.length) return; // キャッシュ自体が無ければ判定材料が無いので何もしない

  ["tuts4_pending_descent", "tuts4_awaiting_descent_answer"].forEach(key => {
    const raw = localStorage.getItem(key);
    if (!raw) return;
    let entry;
    try { entry = JSON.parse(raw); } catch (e) { localStorage.removeItem(key); return; }

    // 既に降車駅が記録されている（別端末で記録済み等）場合だけ消す。
    // 「乗車記録がキャッシュに無いから削除された」という判定は、投稿直後はまだ
    // ローカルキャッシュが更新されておらず誤検知するため行わない
    const alreadyAnswered = transfers.some(t => String(t["ユーザー名"]) === String(entry.username) && _navTimeKeyMatch(t["元の乗車時刻"], entry.rideTime));

    if (alreadyAnswered) {
      localStorage.removeItem(key);
    }
  });

  // フラグが両方とも無い場合、実際のキャッシュデータを見て「一番新しい乗車記録に
  // 降車駅が記録されていない」なら、pending側を自動で作る（投稿直後以外のタイミングで
  // show.htmlを開いて最新化した時にも、ちゃんとボタンが出るようにするため）
  if (!localStorage.getItem("tuts4_awaiting_descent_answer") && !localStorage.getItem("tuts4_pending_descent") && rides.length) {
    const sorted = [...rides].sort((a, b) => new Date(b["時刻"]) - new Date(a["時刻"]));
    const latest = sorted[0];
    if (latest && latest["時刻"]) {
      const answered = transfers.some(t => _navTimeKeyMatch(t["元の乗車時刻"], latest["時刻"]));
      if (!answered) {
        localStorage.setItem("tuts4_pending_descent", JSON.stringify({
          username: uname,
          rideTime: latest["時刻"],
          route: latest["路線"] || "",
          bound: latest["行先"] || "",
          station: latest["乗車駅"] || "",
          sujitype: latest["種別"] || "",
          tripId: uname + "_" + latest["時刻"]
        }));
      }
    }
  }
}

function refreshNavDescentButton() {
  _navVerifyDescentFlags();
  const hasPendingDescent = !!localStorage.getItem("tuts4_awaiting_descent_answer") || !!localStorage.getItem("tuts4_pending_descent");
  const navRight = document.querySelector(".nav-right");
  if (!navRight) return;
  let btn = navRight.querySelector(".nav-descent-btn");
  if (hasPendingDescent && !btn) {
    btn = document.createElement("button");
    btn.className = "nav-descent-btn";
    btn.setAttribute("onclick", "_navOpenPendingDescent()");
    btn.title = "前回の降車駅が未回答です";
    btn.textContent = "🚏 降車駅未回答";
    navRight.insertBefore(btn, navRight.firstChild);
  } else if (!hasPendingDescent && btn) {
    btn.remove();
  }
}

// 未回答の降車駅ボタン：index.html上ならその場でポップアップを開き、
// 他のページからならindex.htmlに遷移してから自動で開く
function _navOpenPendingDescent() {
  const currentFile = location.pathname.split("/").pop() || "index.html";
  if (currentFile === "index.html" && typeof openPendingDescentManually === "function") {
    openPendingDescentManually();
  } else {
    location.href = "index.html?openDescent=1";
  }
}
