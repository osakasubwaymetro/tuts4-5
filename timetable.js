// timetable.js
// version: 1.22.2
// 1.22.2: 列車の詳細の Train Navi ボタンの下に「車掌タブレット」ボタンを追加
//         （trainnavi.js 1.16.20）。自列車で流せる地点放送がある時だけ表示し、
//         押すとその列車で直接車掌モードを開く。走行位置図・時刻表の両方で共通。
// 1.22.1: Train Navi の entry に会社・路線を追加（地点トリガー音声の絞り込み用。trainnavi.js 1.14.0）
// 1.22.0: 同名路線の全会社を合体表示。routeList が複数会社のダイヤを合体して返す時（merged）は会社で絞らず路線だけで絞る。シートは会社込みで引く
// 1.21.0: 臨時列車が別ファイル(extras)になるのに対応。routeList に upcoming を渡し、昨日以降に運転日がある臨時列車を足す（取れなければ従来どおり）
// 1.20.0: ダイヤを静的JSON（diagram_static.js）から読む。無い／壊れてたら従来どおりスプシから直接取る
// 1.19.1: スタフの両数の枠を、実物のスタフに近いデザインに（影つきの白い枠に大きい数字、右下に小さく「両」。前後に縦線）
// 1.19.0: ダイヤ一覧の「両数」列を読み、スタフの「両」の枠に自動で入れる（entry.cars。併結の時は、呼び出し側が足した値を渡す）
// 1.18.0: スタフの「着後」に、同じ運用の次の列車番号（へ乗継）とボタンを出し、押すとその列車のスタフに飛ぶ。前の列車（より乗継）にも飛べる
// 1.17.0: 駅名の表記ゆれに対応（stationaliasシートの正式名称⇄通称。ひらがな・カタカナの違いも無視）。駅名検索で通称（例: なんば）でも正式名称（難波）が出て、ダイヤ・乗車記録の駅名が通称で書いてあっても同じ駅として時刻表に出る
// 1.16.0: 駅名を選んだ後に路線が1つだけなら自動で選び、路線を選んだ後に方向が1つだけなら自動で選ぶ
// 1.15.0: ダイヤ一覧の「曜日区分」の細かい指定（曜日／特定の日／期間／除外）に対応。時刻表の平日／休日タブには、前後1年のうち運転する日の種類（平日の日／休日の日／両方）で振り分ける（dayrule.js を使用）
// 1.14.0: 時刻表の表示を高速化（キャッシュに頼らず、取得のしかたを改善）
//         ①運番シートの取得を「1枚ずつ順番」から「同時にまとめて（16本）」に変更（これが一番の遅さの原因だった）
//         ②取れたシートから順に時刻表を描き直す（全部待たずに途中経過を表示。「読み込み中 12/48」を表示）
//         ③路線を選んだ時点で、その路線のシートを先に取りに行く（方向を選ぶ頃には取れている）。直近60秒以内に
//           取ったものは使い回すが、それより古ければ必ず取り直すので最新性は落ちない
//         ④1枚が遅い・失敗しても止まらないよう、シートごとに20秒のタイムアウトを付けた
//         ⑤ダイヤ一覧の保持時間を1時間→1分にして、追加・変更がほぼすぐ反映されるようにした
//         ⑥結果の並びが毎回同じになるよう、取れた順ではなくダイヤ一覧の順で統合する
// 1.13.0: 列車の詳細に「Train Navi表示」ボタンを追加（trainnavi.js）
// 1.12.0: 「終点駅の行が無くてもいい」仕組みをやめた。同じ列車番号のまとまりの最後の行は、時刻が1個だけなら
//         到着時刻のみ（発車なし）。行先から終点駅を補って足すのもやめ、スタフ・到着時刻の画面はスプシに
//         書いてある最後の駅までを表示する
// 1.11.1: 駅ごとの時刻表で、ダイヤに時刻があっても「種別」「行先」が両方とも空の行は通過とみなして載せないようにした
// 1.11.0: 列車の詳細（各駅の到着時刻）＋スタフ表示を、他ページ（linemap.html の列車位置）からも
//         開けるようにした。ttOpenTrainDetail(entry) を追加。駅名入力欄が無いページに
//         読み込まれても、時刻表ページ用の初期化は何もしないようにした（二重にマスタを取りに行かない）
// 1.10.0: スタフ表示に、右上の現在時刻（秒単位）、GPSのON/OFF切替、現在位置の緑表示を追加。
//         時刻（到着〜発車の間なら停車中、発車〜次の到着の間なら駅間走行中）またはGPS
//         （HeartRailsの最寄り駅＋速度で停車中/走行中を判定）で位置を判断し、停車中はその駅の運転時分欄を緑、
//         駅間走行中は2駅分の行を薄緑にして境目に太い緑線を表示
// 1.9.0: スタフ表示を参考画像に合わせて作り直し。時刻をh.mm表記（秒があれば小さい数字で併記）に、
//        運転時分は「この駅の発車→次の駅の到着」を行の下端に表示、列車/最高速度/速度種別/けん引定数・
//        両数・着線発線/制限速度/記事・着後・注意事項の枠もデザイン上は用意（データが無いので中身は空）。
//        時刻セルの秒（H:MM:SS）もスタフ表示用に読めるようにした
// 1.8.0: ダイヤ由来の列車の詳細に「スタフ表示」ボタンを追加。乗務員用の運転時刻表（スタフ）風の
//        画面で、運転時分・停車場名・着・発（通）を縦に並べて表示する
// 1.7.0: 駅名入力の候補表示を、ブラウザ標準のdatalistから、編成表ページの「形式名で検索」と同じ
//        方式(入力に応じて一致する駅名のボタン一覧→タップで選択)に変更
// 1.6.1: 終着駅の判定を修正。運用シートに終点駅の行が無いことも多いため、列車の最終行でも
//        「駅名が行先と一致する」場合だけ終着駅(発車無し)として扱うようにした。一致しない最終行は
//        途中駅なので、1個の時刻は到着=発車として時刻表に載る
// 1.6.0: ダイヤの時刻セルの「到着/発車」の読み方に対応(2個=到着・発車、1個=同じ、終着駅の1個=到着のみ)。
//        駅ごとの時刻表は発車時刻(終着駅は載せない)、列車を選んだ時の各駅の時間は到着時刻を表示
// 1.5.3: 直通運転で複数路線にまたがる運用（例：JR京都線, JR湖西線, JR北陸本線をまたぐ
//        サンダーバードを1行にまとめて登録した場合）で、京都線内の駅は時刻表に出るのに
//        湖西線・北陸本線内の駅だけ出てこない不具合を修正。原因は、各駅の方向判定が
//        「すぐ隣の停車駅」1つだけを見ていたため、隣の駅がちょうど他路線側（駅マスタに
//        無い駅）だった場合に判定不能になり、その駅がまるごと表から除外されていたこと。
//        隣1駅だけでなく、この路線の駅マスタ上に見つかる駅が出てくるまで列車の停車順を
//        前後にたどって方向判定するように変更した
// 1.5.2: ダイヤ改正前除外（ttFilterLatestRevision）が、路線全体で一番新しい適用開始日を
//        1つだけ選び、それ以外の運番を丸ごと除外してしまうバグを修正。同じ路線に運番の
//        違う複数の列車（特急・普通など）が別々の時期に登録されている場合、片方の適用
//        開始日が新しいだけでもう片方が巻き添えで消えてしまっていた（湖西線・北陸本線の
//        駅で時刻表に出てこない不具合の原因）。「ID＋運番」ごとに独立して最新版だけを
//        残す方式に変更した
// 1.5.1: 種別・行先はどの駅の行でも同じ値になりがちで冗長なので、各駅の行からは外して
//        タイトル下のサブタイトル（種別・行先）だけに戻した（表自体は駅名・発車時刻のみ）
// 1.5.0: 列車詳細モーダルに種別・行先の列を追加。また、終点駅（行先）が運用シート上で
//        発車時刻の入っていない行になっていて表示されないケースがあったため、停車駅の
//        絞り込みを「時刻がある行だけ」から「駅名がある行は全部」に変更し、それでも
//        終点駅の行が運用シートに無い場合は行先データから終点駅を末尾に補うようにした
// 1.4.1: 乗車記録側の「ダイヤ改正前を除外」を、新しく列を作る案ではなく、routeシートに
//        既にある「ダイヤ改正日」列（scripts.jsのloadAndShowHistoryPopupで使っているのと
//        同じ既存の仕組み）を使うように修正。新しい列の追加は不要になった
// 1.4.0: ①ダイヤ改正前の古いデータが混ざる問題に対応。ダイヤ一覧に「適用開始日」列を
//        追加運用する前提で、同じ会社・路線の中で今日時点で有効な一番新しい適用開始日の
//        運用登録だけを使うようにした（適用開始日が無い行は今まで通り常に使う＝後方互換）。
//        乗車記録側は、routeシートの「開始日」列より前の乗車記録（改正前に乗った分）を除外。
//        ②ダイヤから追加された時刻（乗車記録由来は対象外）だけ、クリックするとその列車の
//        運番・列車番号・各駅の発車時刻一覧をモーダルで表示できるようにした。
// 1.3.0: 路線を選んだ後の「方向」の選択肢を、ダイヤ・乗車記録を全部fetchして中身がある
//        方向だけ出す方式から、index.htmlの投稿フォーム（現在地からの方面選択）と同じ、
//        駅マスタの並び順だけを見て即座に組み立てる方式に変更。方向選択がすぐ出るようになった
//        （実際の時刻データの取得は、方向を選んでからttRenderTimetableで行う）
// 1.2.0: 種別（普通／急行／快速急行など）が2種類以上ある路線・方向だけ、時刻の左に
//        小さく種別マークを表示するように対応（1種類しか無い路線では今まで通り非表示）。
//        一番多い種別を無印、それ以外を短縮マークにして凡例も表示する（行先マークと同じ方式）
// 1.1.0: 「ダイヤ」登録分だけだとデータが少なすぎるため、全ユーザーの乗車記録（実際に
//        記録された乗車時刻）もあわせて時刻表に混ぜるように対応。ダイヤと乗車記録で
//        同じ時刻（分単位）が重複した場合はダイヤ側を優先し、乗車記録側は捨てて重複表示
//        を防ぐ。乗車記録には未来の平日/土休日区分が無いので、実際の乗車日の曜日・祝日
//        （holidays-jp API、scripts.jsと同じキャッシュを利用）から都度判定する。
//        方向判定は、行先がその路線の駅マスタに無い（直通運転で他路線に抜ける）場合、
//        駅マスタ上のvia_エントリの実位置を使って簡易的に判定するようにした。
// 1.0.0: 新規追加。乗車記録用の駅・路線マスタと「ダイヤ」スプレッドシートを組み合わせて、
//        駅を選ぶ→その駅がある路線を選ぶ→方向を選ぶ、で時刻表（平日／土休日）を表示する。
//        方向は、各運用シート内で同じ列車番号の行を1本の列車の停車順とみなし、選んだ駅の
//        前後の停車駅が、その路線の駅マスタ上で「進む方向」の索引が増えるか減るかで判定。
//        環状線は route シートの「環状」「環状反転」に対応（内回り／外回りを判定）。
//        行先が複数ある場合は、一番多い行先を無印、それ以外は頭文字を小さくマークとして表示。

const TT_MASTER_BASE = "https://opensheet.elk.sh/1ZooIjdlOwsLZVjQv6KN53h4X2JYUyULYuJTuhbgk95s";
const TT_DIAGRAM_SHEET_ID = "1JzY1wIGbj2Z83ItsMnMrz1xQ-cviEv50P0mOHiyi70A";
// 全ユーザーの乗車記録を返すGAS（nav.jsで既に定義されているものと同じ。nav.jsが先に
// 読み込まれるので、ここで再宣言せずそのまま使う）
// -> NAV_RIDES_GAS_URL

let ttStationData = [];

/* ---------- 駅名の表記ゆれ（stationaliasシート：正式名称・通称。scripts.jsと同じシート） ----------
   例: 正式名称「難波」・通称「なんば」。ひらがな／カタカナ／漢字の違いは、このシートに1行登録しておけば同じ駅として扱う。
   ・駅名の検索は、正式名称・通称のどちらを入力しても出る（ひらがな・カタカナの違いも気にしない）
   ・ダイヤ・乗車記録の駅名が通称で書いてあっても、同じ駅として時刻表に出る */
let ttAliasCanon = new Map();   // 正規化した名前 → 代表（正式名称を正規化したもの）
let ttAliasGroups = new Map();  // 代表 → その駅の全ての名前（正規化済み）
function ttKey(n) {
  return String(n || "").trim().replace(/駅$/, "").replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/ゕ/g, "か").replace(/ゖ/g, "け").replace(/ぁ/g, "あ").replace(/ぃ/g, "い").replace(/ぅ/g, "う").replace(/ぇ/g, "え").replace(/ぉ/g, "お")
    .replace(/っ/g, "つ").replace(/ゃ/g, "や").replace(/ゅ/g, "ゆ").replace(/ょ/g, "よ").replace(/ヶ/g, "ケ").replace(/\s/g, "").toLowerCase();
}
function ttBuildAlias(data) {
  const canon = new Map(), groups = new Map();
  (data || []).forEach(r => {
    const off = ttKey(r["正式名称"]), al = ttKey(r["通称"]);
    if (!off || !al) return;
    const rep = canon.get(off) || off;
    canon.set(off, rep); canon.set(al, rep);
    if (!groups.has(rep)) groups.set(rep, new Set([rep]));
    groups.get(rep).add(off); groups.get(rep).add(al);
  });
  ttAliasCanon = canon; ttAliasGroups = groups;
}
function ttCanon(n) { const k = ttKey(n); return ttAliasCanon.get(k) || k; }
function ttSameStation(a, b) { return a === b || ttCanon(a) === ttCanon(b); }
function ttIndexOfStation(list, name) {
  const i = list.indexOf(name);
  if (i !== -1) return i;
  const c = ttCanon(name);
  return list.findIndex(x => ttCanon(x) === c);
}
// 駅名の検索用：この駅の全ての名前（正式名称・通称・ひらがな化したもの）のどれかに、入力が含まれるか
function ttStationMatchesQuery(name, q) {
  const kq = ttKey(q);
  if (!kq) return false;
  const c = ttCanon(name);
  const names = ttAliasGroups.get(c) || new Set([c]);
  if (ttKey(name).includes(kq)) return true;
  for (const n of names) if (n.includes(kq)) return true;
  return false;
}
let ttRouteData = [];

/* ---------- 共通データ取得（scripts.jsと同じキャッシュキー名を使い、既に他ページで
   取得済みならそれをそのまま使い回せるようにする） ---------- */
function ttFetchCachedMaster(cacheKey, url, handler) {
  const key = "tuts4_master_" + cacheKey;
  try {
    const cached = localStorage.getItem(key);
    if (cached) handler(JSON.parse(cached));
  } catch (e) { /* 壊れたキャッシュは無視 */ }

  fetch(url).then(r => r.json()).then(data => {
    if (!Array.isArray(data)) return;
    handler(data);
    try { localStorage.setItem(key, JSON.stringify(data)); } catch (e) { /* 容量超過等は無視 */ }
  }).catch(() => { /* 失敗時はキャッシュがあればそれを使い続ける */ });
}

/* ---------- ダイヤデータ（scripts.jsのDIAGRAM系と同じキャッシュ規約） ---------- */
const TT_DIAGRAM_CACHE_TTL_MS = 14 * 24 * 60 * 60 * 1000;
const TT_DIAGRAM_LIST_CACHE_TTL_MS = 60 * 1000;
const TT_FETCH_CONCURRENCY = 16;      // 運番シートを同時に取る本数
const TT_SHEET_TIMEOUT_MS = 20000;    // 1枚あたりのタイムアウト
const TT_SHEET_MEMO_MS = 60 * 1000;   // 取ったシートをこの間だけ使い回す（先読みと本検索で重複して取らない）

function ttReadDiagramCache(key, ttlMs) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "null");
    if (!parsed || !Array.isArray(parsed.data) || !parsed.fetchedAt) return null;
    if (Date.now() - parsed.fetchedAt > (ttlMs || TT_DIAGRAM_CACHE_TTL_MS)) return null;
    return parsed.data;
  } catch (e) { return null; }
}
function ttReadDiagramCacheMeta(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "null");
    return (parsed && parsed.fetchedAt) ? parsed : null;
  } catch (e) { return null; }
}
function ttWriteDiagramCache(key, data) {
  try { localStorage.setItem(key, JSON.stringify({ data, fetchedAt: Date.now() })); } catch (e) { /* ignore */ }
}
function ttReadStaleDiagramCache(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "null");
    return (parsed && Array.isArray(parsed.data)) ? parsed.data : null;
  } catch (e) { return null; }
}

async function ttGetDiagramList() {
  const CACHE_KEY = "tuts4_diagram_list_cache";
  const cached = ttReadDiagramCache(CACHE_KEY, TT_DIAGRAM_LIST_CACHE_TTL_MS);
  if (cached) return cached;

  const url = `https://opensheet.elk.sh/${TT_DIAGRAM_SHEET_ID}/${encodeURIComponent("ダイヤ一覧")}`;
  try {
    const res = await fetch(url);
    const data = await res.json();
    if (Array.isArray(data)) { ttWriteDiagramCache(CACHE_KEY, data); return data; }
  } catch (e) { /* ignore */ }
  const stale = ttReadStaleDiagramCache(CACHE_KEY);
  return stale || [];
}

// 同時に動かす本数を制限して、items を fn で処理する
async function ttRunPool(items, limit, fn) {
  let idx = 0;
  const worker = async () => {
    while (idx < items.length) {
      const i = idx++;
      try { await fn(items[i], i); } catch (e) { /* 1件の失敗で止めない */ }
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
}

function ttFetchJsonWithTimeout(url, ms) {
  const ctl = typeof AbortController === "function" ? new AbortController() : null;
  const timer = ctl ? setTimeout(() => ctl.abort(), ms) : null;
  return fetch(url, ctl ? { signal: ctl.signal } : undefined)
    .then(r => r.json())
    .finally(() => { if (timer) clearTimeout(timer); });
}

// 同じシートを60秒以内に取っていれば、その結果（または取得中の通信）を使い回す
const ttSheetMemo = new Map(); // sheetName -> { t, promise }
function ttFetchDiagramSheet(id, unban, listRowLastUpdated, company) {
  const st = window.DiagramStatic && DiagramStatic.sheet(id, unban, company); // 静的JSONで取れていればそれを使う
  if (st) return Promise.resolve(st);
  const sheetName = `${id}_${unban}`;
  const m = ttSheetMemo.get(sheetName);
  if (m && Date.now() - m.t < TT_SHEET_MEMO_MS) return m.promise;
  const promise = ttFetchDiagramSheetRaw(id, unban, listRowLastUpdated);
  ttSheetMemo.set(sheetName, { t: Date.now(), promise });
  return promise;
}

async function ttFetchDiagramSheetRaw(id, unban, listRowLastUpdated) {
  const sheetName = `${id}_${unban}`;
  const CACHE_KEY = "tuts4_diagram_sheet_" + sheetName;

  let forceRefresh = false;
  if (listRowLastUpdated) {
    const updatedAt = new Date(listRowLastUpdated);
    const cachedMeta = ttReadDiagramCacheMeta(CACHE_KEY);
    if (!isNaN(updatedAt) && cachedMeta && updatedAt.getTime() > cachedMeta.fetchedAt) forceRefresh = true;
  }
  if (!forceRefresh) {
    const cached = ttReadDiagramCache(CACHE_KEY, TT_DIAGRAM_CACHE_TTL_MS);
    if (cached) return cached;
  }

  const url = `https://opensheet.elk.sh/${TT_DIAGRAM_SHEET_ID}/${encodeURIComponent(sheetName)}`;
  try {
    const data = await ttFetchJsonWithTimeout(url, TT_SHEET_TIMEOUT_MS);
    if (Array.isArray(data)) { ttWriteDiagramCache(CACHE_KEY, data); return data; }
  } catch (e) { /* ignore */ }
  const stale = ttReadStaleDiagramCache(CACHE_KEY);
  return stale || [];
}

function ttDiagramRowMatchesRoute(row, routeVal) {
  return String(row["路線"] || "").split(",").map(s => s.trim()).includes(routeVal);
}

// ダイヤ一覧の「適用開始日」列を見て、ダイヤ改正前の古い運用登録を除外する。
// 同じ「ID＋運番」（＝同じ列車の登録）の中で、今日時点で有効（適用開始日 <= 今日）な
// 一番新しい適用開始日の行だけを残す。路線全体で1つの日付に絞るわけではないので、
// 同じ路線に運番の違う複数の列車（例: 特急と普通）がそれぞれ別の時期に登録されていても、
// お互いに巻き込まれて消えたりしない。適用開始日が無い行・未来日しか無い運番は
// 後方互換のため常に残す（今まで通りの挙動）
function ttFilterLatestRevision(matches) {
  const today = new Date();
  const groups = {}; // key: "ID_運番" -> 選ばれた行（今のところ一番新しい適用開始日）
  const passthrough = []; // 適用開始日が無い、または有効な日付が1つも無い行

  matches.forEach(d => {
    const key = `${d["会社"] || ""}\t${d["ID"] || ""}_${d["運番"] || ""}`; // 合体表示で会社が違っても ID_運番 がぶつからないよう会社込み
    const raw = String(d["適用開始日"] || "").trim();
    if (!raw) { passthrough.push(d); return; }

    const date = new Date(raw);
    if (isNaN(date) || date > today) return; // 不正な日付・まだ来ていない未来の改正は対象外

    if (!groups[key] || date > groups[key].date) groups[key] = { row: d, date };
  });

  return [...Object.values(groups).map(g => g.row), ...passthrough];
}

/* ---------- 平日／土日祝の判定（scripts.jsと同じキャッシュを共有） ---------- */
let _ttHolidaySetPromise = null;
async function ttGetHolidaySet() {
  if (_ttHolidaySetPromise) return _ttHolidaySetPromise;
  _ttHolidaySetPromise = (async () => {
    const CACHE_KEY = "tuts4_holidays_cache";
    const ONE_WEEK = 7 * 24 * 60 * 60 * 1000;
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Date.now() - parsed.fetchedAt < ONE_WEEK) return new Set(parsed.dates);
      }
    } catch (e) { /* ignore */ }
    try {
      const res = await fetch("https://holidays-jp.github.io/api/v1/date.json");
      const data = await res.json();
      const dates = Object.keys(data);
      localStorage.setItem(CACHE_KEY, JSON.stringify({ fetchedAt: Date.now(), dates }));
      return new Set(dates);
    } catch (e) {
      return new Set();
    }
  })();
  return _ttHolidaySetPromise;
}
function ttDateKey(d) {
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
// true = 土日祝、false = 平日
function ttIsHolidayType(d, holidaySet) {
  const day = d.getDay();
  if (day === 0 || day === 6) return true;
  return holidaySet.has(ttDateKey(d));
}
function ttIsFlaggedExtra(v) {
  return ["true", "TRUE", "1", "はい", "有", "✓"].includes(String(v).trim());
}

/* ---------- 全ユーザーの乗車記録（実際に記録された分）を取得 ---------- */
async function ttGetAllRides() {
  const CACHE_KEY = "tuts4_tt_allrides_cache";
  const TTL = 60 * 60 * 1000; // 1時間
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    if (cached && Array.isArray(cached.data) && Date.now() - cached.fetchedAt < TTL) return cached.data;
  } catch (e) { /* ignore */ }

  try {
    const res = await fetch(NAV_RIDES_GAS_URL);
    const data = await res.json();
    if (Array.isArray(data)) {
      try { localStorage.setItem(CACHE_KEY, JSON.stringify({ data, fetchedAt: Date.now() })); } catch (e) { /* ignore */ }
      return data;
    }
  } catch (e) { /* ignore */ }

  try {
    const stale = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    if (stale && Array.isArray(stale.data)) return stale.data;
  } catch (e) { /* ignore */ }
  return [];
}

/* ---------- 駅マスタ関連ヘルパー ---------- */
function ttIsViaEntry(name) {
  return typeof name === "string" && name.startsWith("via_");
}
function ttViaTargetRoute(name) {
  return name.slice(4).split("#")[0];
}
// via_を除かない、駅マスタ上の生の並び順（直通先の判定に使う）
function ttRouteRawOrder(routeVal) {
  return (ttStationData || []).filter(r => r["路線"] === routeVal).map(r => r["駅名"]);
}

function ttRouteRow(routeVal) {
  return (ttRouteData || []).find(r => r["路線"] === routeVal);
}
function ttIsCircular(routeVal) {
  const row = ttRouteRow(routeVal);
  if (!row) return false;
  const v = row["環状"];
  return v === true || v === 1 || ["true", "TRUE", "1", "はい", "有", "✓"].includes(String(v).trim());
}
function ttIsCircularReversed(routeVal) {
  const row = ttRouteRow(routeVal);
  if (!row) return false;
  const v = row["環状反転"];
  return v === true || v === 1 || ["true", "TRUE", "1", "はい", "有", "✓"].includes(String(v).trim());
}

// 駅マスタ上での、その路線の実駅（via_を除く）の並び順
function ttRouteStationOrder(routeVal) {
  return (ttStationData || [])
    .filter(r => r["路線"] === routeVal && !ttIsViaEntry(r["駅名"]))
    .map(r => r["駅名"]);
}

// 運用シートの行を「列車番号」が続く限り同じ列車の停車順とみなしてグループ化
// ダイヤの時刻セルの読み方（運営ルール）：時刻が2個（改行等区切り）なら1個目＝到着・2個目＝発車。
// 1個だけなら到着＝発車。ただし列車の最終行（終着駅）の1個だけは「到着時刻」で発車は無し。
// group（同じ列車番号の行のまとまり）を渡すと、各行に対応する { arr, dep }（"H:MM" or null）の配列を返す
function ttParseGroupTimes(group) {
  return group.map((r, i) => {
    // "H:MM" または "H:MM:SS"。秒は無ければnull（スタフ表示の小さい数字用）
    const found = [...String(r["発車時刻"] || "").matchAll(/(\d{1,2}):(\d{2})(?::(\d{2}))?/g)]
      .map(m => ({ hm: `${m[1]}:${m[2]}`, sec: m[3] !== undefined ? Number(m[3]) : null }));
    const isLast = i === group.length - 1;
    // 同じ列車番号のまとまりの最後の行は終着駅（スプシに書いてある最後の駅）。時刻が1個だけなら到着時刻のみ
    const isTerminus = isLast;
    let dep = null;
    if (found.length >= 2) dep = found[1];
    else if (found.length === 1) dep = isTerminus ? null : found[0];
    return { arr: found[0] ? found[0].hm : null, arrSec: found[0] ? found[0].sec : null,
             dep: dep ? dep.hm : null, depSec: dep ? dep.sec : null };
  });
}

// "/"区切りのセルを、空要素を除いた配列にする
function splitTT(v) {
  return String(v || "").split("/").map(x => x.trim()).filter(Boolean);
}

function ttGroupByTrainNumber(rows) {
  const groups = [];
  let cur = null, curNum = null;
  rows.forEach(r => {
    const num = r["列車番号"];
    if (cur && num === curNum) { cur.push(r); }
    else { cur = [r]; curNum = num; groups.push(cur); }
  });
  return groups;
}

// fromName→toName の移動が、その路線の並び順で「index増加方向」か「減少方向」かを返す
// (1 / -1)。環状線は短い方の回り方を採用する
function ttDirectionSign(routeVal, orderList, fromName, toName) {
  const i = ttIndexOfStation(orderList, fromName);
  const j = ttIndexOfStation(orderList, toName);
  if (i === -1 || j === -1 || i === j) return null;
  if (!ttIsCircular(routeVal)) return j > i ? 1 : -1;
  const total = orderList.length;
  const fwd = (j - i + total) % total;
  const bwd = (i - j + total) % total;
  return fwd <= bwd ? 1 : -1;
}

// 乗車記録の「行先」から方向を判定する。行先がこの路線の駅マスタに無い場合
// （直通運転で他路線の駅が行先になっている場合）は、駅マスタ上のvia_エントリのうち、
// 直通先の路線にその行先駅がある最初のものを「乗り換え地点」とみなし、その生の並び順の
// 位置で簡易的に方向を判定する（環状線のラップアラウンドは考慮しない簡易版）
function ttResolveRideDirectionSign(routeVal, orderList, rawOrder, stationName, bound) {
  if (!bound) return null;
  const direct = ttDirectionSign(routeVal, orderList, stationName, bound);
  if (direct !== null) return direct;

  const curRawIdx = ttIndexOfStation(rawOrder, stationName);
  if (curRawIdx === -1) return null;

  for (let i = 0; i < rawOrder.length; i++) {
    if (!ttIsViaEntry(rawOrder[i])) continue;
    const targetRoute = ttViaTargetRoute(rawOrder[i]);
    const targetOrder = ttRouteStationOrder(targetRoute);
    if (ttIndexOfStation(targetOrder, bound) === -1) continue;
    if (i === curRawIdx) continue;
    return i > curRawIdx ? 1 : -1;
  }
  return null;
}

// 環状線用：indexが増える方向(sign=1)が外回りか内回りか
function ttCircularDirLabel(routeVal, sign) {
  const reversed = ttIsCircularReversed(routeVal);
  const goForward = sign === 1;
  const wantOuter = reversed ? !goForward : goForward;
  return wantOuter ? "外回り" : "内回り";
}

/* ---------- 選んだ駅・路線について、ダイヤ上のその駅の全出現行を、方向ごとに集める ---------- */
// この路線で使うダイヤ一覧の行（ダイヤ改正前の古い登録は除く）
async function ttGetRouteDiagramRows(routeVal) {
  const routeRow = ttRouteRow(routeVal);
  const companyVal = routeRow ? routeRow["会社"] : "";
  const sList = window.DiagramStatic ? await DiagramStatic.routeList(companyVal, routeVal, { upcoming: true }) : null; // 臨時列車は昨日以降に運転日があるものを全部（日付を決めずに見る画面のため）
  const list = sList || await ttGetDiagramList();
  const rawMatches = list.filter(d => (list.merged || d["会社"] === companyVal) && ttDiagramRowMatchesRoute(d, routeVal)); // 合体表示(merged)の時は同名路線の全会社
  return ttFilterLatestRevision(rawMatches);
}

// 路線を選んだ時点で、その路線の運番シートを先に取りに行く（方向を選ぶ頃には取れている）
let ttPrefetchRoute_ = "";
async function ttPrefetchRoute(routeVal) {
  if (!routeVal) return;
  ttPrefetchRoute_ = routeVal;
  try {
    const matches = await ttGetRouteDiagramRows(routeVal);
    await ttRunPool(matches, TT_FETCH_CONCURRENCY, d => {
      if (ttPrefetchRoute_ !== routeVal) return; // 別の路線に切り替わったら止める
      return ttFetchDiagramSheet(d["ID"], d["運番"], d["最終更新"], d["会社"]);
    });
  } catch (e) { /* 先読みの失敗は無視（本検索でもう一度取る） */ }
}

// 1枚の運用シートから、選んだ駅の出現を [{sign, entry}] で取り出す
let _ttDayRuleHol = null; // 祝日セット（曜日区分の判定用。検索の最初に入れる）
function ttExtractFromSheet(d, rows, stationName, routeVal, orderList) {
  const out = [];
  const isExtra = ["true", "TRUE", "1", "はい", "有", "✓"].includes(String(d["臨時"] || "").trim());
  const dayTypeRaw = String(d["曜日区分"] || "").trim();
  // 平日／土休日だけでなく、曜日・特定の日・期間などの指定は dayrule.js で、平日ダイヤの日／休日ダイヤの日のどちらに運転するかに直す
  let dayType = dayTypeRaw ? (dayTypeRaw.includes("土") || dayTypeRaw.includes("休") ? "holiday" : "weekday") : "both";
  if (window.DayRule && dayTypeRaw) {
    const k = DayRule.kind(dayTypeRaw, _ttDayRuleHol);
    if (k === "none") return out; // 前後1年に運転日が無い（過去の特定日など）
    dayType = k;
  }

  const groups = ttGroupByTrainNumber(rows);
  // スタフの「前の列車・次の列車」用：この運用シートの全列車（シートの並び順）。押された時に初めて中身を作る
  const seq = groups.map(group => ({
    trainNumber: group[0]["列車番号"] || "", unban: d["運番"] || "",
    build() { const e = ttBuildSeqEntry(d["運番"] || "", group, parseInt(d["両数"], 10) || 0); e.company = d["会社"] || ""; e.route = d["路線"] || routeVal || ""; return e; }
  }));
  groups.forEach((group, gi) => {
    // この列車にその駅が無ければ、時刻の解析などを丸ごと飛ばす
    if (!group.some(r => ttSameStation(r["駅名"], stationName))) return;
    const groupTimes = ttParseGroupTimes(group);
    group.forEach((row, idx) => {
      if (!ttSameStation(row["駅名"], stationName)) return;
      // 駅ごとの時刻表は「発車時刻」を載せる（終着駅は載せない）
      const hm = groupTimes[idx].dep ? groupTimes[idx].dep.match(/^(\d{1,2}):(\d{2})$/) : null;
      if (!hm) return;

      // 時刻があっても、種別・行先が両方とも書いてない行は「通過」なので時刻表に載せない
      if (!splitTT(row["種別"]).length && !splitTT(row["行先"]).length) return;

      // 直通運転で複数路線にまたがる運用の場合、すぐ隣の停車駅がこの路線の駅マスタに
      // 無い（＝他路線の駅）ことがあるので、この路線の駅が出てくるまで前後を辿って方向を判定する
      let sign = null;
      for (let j = idx + 1; j < group.length && sign === null; j++) {
        sign = ttDirectionSign(routeVal, orderList, stationName, group[j]["駅名"]);
      }
      if (sign === null) {
        for (let j = idx - 1; j >= 0 && sign === null; j--) {
          const back = ttDirectionSign(routeVal, orderList, group[j]["駅名"], stationName);
          if (back !== null) sign = back;
        }
      }
      if (sign === null) return; // どちら向きか判定できない場合は表に出さない

      const bounds = String(row["行先"] || "").split("/").map(s => s.trim()).filter(Boolean);
      const bound = bounds[0] || "";
      const types = String(row["種別"] || "").split("/").map(s => s.trim()).filter(Boolean);
      const type = types[0] || "";

      // クリックした時に各駅の時刻を出せるよう、この列車（同じ列車番号のグループ）の停車駅を丸ごと持たせる
      const stops = group
        .map((r2, k) => ({ r2, arr: groupTimes[k].arr, dep: groupTimes[k].dep, arrSec: groupTimes[k].arrSec, depSec: groupTimes[k].depSec }))
        .filter(({ r2 }) => r2["駅名"])
        .map(({ r2, arr, dep, arrSec, depSec }) => ({
          station: r2["駅名"],
          time: arr || "", // 列車詳細には「到着時刻」を載せる
          arr: arr || "",
          dep: dep || "", // スタフ表示用（終着駅は発車無し）
          arrSec: arrSec, depSec: depSec,
          type: String(r2["種別"] || "").split("/").map(s => s.trim()).filter(Boolean)[0] || "",
          bound: String(r2["行先"] || "").split("/").map(s => s.trim()).filter(Boolean)[0] || ""
        }));

      out.push({ sign, entry: {
        hour: Number(hm[1]), minute: Number(hm[2]), bound, type, dayType, isExtra, source: "diagram",
        unban: d["運番"] || "", trainNumber: row["列車番号"] || "", stops, seq, seqIdx: gi, cars: parseInt(d["両数"], 10) || 0,
        company: d["会社"] || "", route: d["路線"] || routeVal || ""
      } });
    });
  });
  return out;
}

// 1つの列車（同じ列車番号の行のまとまり）から、スタフ・列車詳細用のデータを作る
function ttBuildSeqEntry(unban, group, cars) {
  const gt = ttParseGroupTimes(group);
  const stops = group
    .map((r2, k) => ({ r2, g: gt[k] }))
    .filter(({ r2 }) => r2["駅名"])
    .map(({ r2, g }) => ({
      station: r2["駅名"], time: g.arr || "", arr: g.arr || "", dep: g.dep || "", arrSec: g.arrSec, depSec: g.depSec,
      type: String(r2["種別"] || "").split("/").map(s => s.trim()).filter(Boolean)[0] || "",
      bound: String(r2["行先"] || "").split("/").map(s => s.trim()).filter(Boolean)[0] || ""
    }));
  const f = stops.find(s => s.bound) || stops[0] || {};
  return { unban, trainNumber: group[0]["列車番号"] || "", type: f.type || "", bound: f.bound || "", stops, cars: cars || 0 };
}

// 乗車記録（全ユーザー分）から、選んだ駅の出現を [{sign, entry}] で取り出す
function ttExtractFromRides(allRides, holidaySet, stationName, routeVal, orderList, companyVal, routeRow) {
  const out = [];
  const rawOrder = ttRouteRawOrder(routeVal);
  const revisionRaw = routeRow ? routeRow["ダイヤ改正日"] : "";
  const revisionDate = revisionRaw ? new Date(revisionRaw) : null;
  const hasValidRevisionDate = revisionDate && !isNaN(revisionDate);
  allRides.forEach(r => {
    if (r["路線"] !== routeVal || !ttSameStation(r["乗車駅"], stationName)) return;
    if (companyVal && r["会社"] && r["会社"] !== companyVal) return;

    const timeRaw = String(r["時刻"] || "").trim();
    const d = new Date(timeRaw.replace(" ", "T"));
    if (isNaN(d)) return;
    if (hasValidRevisionDate && d < revisionDate) return; // ダイヤ改正日より前の記録は除外（scripts.jsと同じ判定）

    const bound = String(r["行先"] || "").split("/")[0].trim();
    const sign = ttResolveRideDirectionSign(routeVal, orderList, rawOrder, stationName, bound);
    if (sign === null) return;

    const type = String(r["種別"] || "").split("/")[0].trim();
    const dayType = ttIsHolidayType(d, holidaySet) ? "holiday" : "weekday";
    const isExtra = ttIsFlaggedExtra(r["臨時"]);
    out.push({ sign, entry: { hour: d.getHours(), minute: d.getMinutes(), bound, type, dayType, isExtra, source: "ride" } });
  });
  return out;
}

// 取れた分（シートの順番どおり）を統合して、方向ごとの entries を作る。
// ダイヤと乗車記録で同じ時刻（分単位）が重複したら、ダイヤ側を優先して片方だけ残す
function ttMergeEntries(partials, ridePartial) {
  const entries = { 1: [], "-1": [] };
  function pushEntry(sign, entry) {
    const dup = entries[sign].some(e =>
      e.hour === entry.hour && e.minute === entry.minute &&
      (e.dayType === "both" || entry.dayType === "both" || e.dayType === entry.dayType)
    );
    if (dup) return;
    entries[sign].push(entry);
  }
  partials.forEach(p => { if (p) p.forEach(x => pushEntry(x.sign, x.entry)); });
  if (ridePartial) ridePartial.forEach(x => pushEntry(x.sign, x.entry));
  return entries;
}

// onProgress(entries, done, total) は、シートが取れるたびに（間引いて）呼ばれる。isCancelled() が true になったら中断
async function ttCollectStationEntries(stationName, routeVal, onProgress, isCancelled) {
  const routeRow = ttRouteRow(routeVal);
  const companyVal = routeRow ? routeRow["会社"] : "";
  const orderList = ttRouteStationOrder(routeVal);
  const matches = await ttGetRouteDiagramRows(routeVal);

  try { _ttDayRuleHol = await ttGetHolidaySet(); } catch (e) { _ttDayRuleHol = null; }

  // 乗車記録は、シートの取得と同時に取りに行く
  let ridePartial = null;
  const ridesPromise = Promise.all([ttGetAllRides(), ttGetHolidaySet()]).then(([rides, hol]) => {
    ridePartial = ttExtractFromRides(rides, hol, stationName, routeVal, orderList, companyVal, routeRow);
  }).catch(() => { ridePartial = []; });

  const partials = new Array(matches.length).fill(null);
  let done = 0, lastEmit = 0;
  const emit = force => {
    if (!onProgress) return;
    const now = Date.now();
    if (!force && now - lastEmit < 350) return;
    lastEmit = now;
    onProgress(ttMergeEntries(partials, ridePartial), done, matches.length);
  };

  await ttRunPool(matches, TT_FETCH_CONCURRENCY, async (d, i) => {
    if (isCancelled && isCancelled()) return;
    const rows = await ttFetchDiagramSheet(d["ID"], d["運番"], d["最終更新"], d["会社"]);
    partials[i] = ttExtractFromSheet(d, rows, stationName, routeVal, orderList);
    done++;
    emit(false);
  });
  await ridesPromise;
  return ttMergeEntries(partials, ridePartial);
}

/* ---------- マーク（行先の頭文字）割り当て ---------- */
function ttAssignMarks(entries) {
  const counts = {};
  entries.forEach(e => { if (e.bound) counts[e.bound] = (counts[e.bound] || 0) + 1; });
  const sorted = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
  const marks = {};
  const used = new Set([""]);
  sorted.forEach((b, idx) => {
    if (idx === 0) { marks[b] = ""; return; }
    let n = 1, m = b.slice(0, n);
    while (used.has(m) && n < b.length) { n++; m = b.slice(0, n); }
    if (used.has(m)) m = b; // 最終手段：全部
    used.add(m);
    marks[b] = m;
  });
  return marks;
}

// 種別が2種類以上ある路線だけ、種別マークを表示する（1種類しか無ければ null を返し、非表示にする）
function ttAssignTypeMarks(entries) {
  const counts = {};
  entries.forEach(e => { if (e.type) counts[e.type] = (counts[e.type] || 0) + 1; });
  const keys = Object.keys(counts);
  if (keys.length <= 1) return null;

  const sorted = keys.sort((a, b) => counts[b] - counts[a]);
  const marks = {};
  const used = new Set([""]);
  sorted.forEach((t, idx) => {
    if (idx === 0) { marks[t] = ""; return; } // 一番多い種別（だいたい普通）は無印
    let n = 1, m = t.slice(0, n);
    while (used.has(m) && n < t.length) { n++; m = t.slice(0, n); }
    if (used.has(m)) m = t;
    used.add(m);
    marks[t] = m;
  });
  return marks;
}

/* ---------- 時刻表描画 ---------- */
function ttRenderDaytypeTable(entries, marks, typeMarks, cssClass, label) {
  if (!entries.length) {
    return `<div class="tt-daytype-header ${cssClass}">${label}</div><div class="empty-msg">この方向・区分のダイヤ登録がありません</div>`;
  }

  const byHour = {};
  entries.forEach(e => {
    if (!byHour[e.hour]) byHour[e.hour] = [];
    byHour[e.hour].push(e);
  });

  // 表示順：5,6,...,23,0,1,2,3,4（始発〜終電っぽい並びにする）
  const hourOrder = Object.keys(byHour).map(Number).sort((a, b) => {
    const na = a < 5 ? a + 24 : a;
    const nb = b < 5 ? b + 24 : b;
    return na - nb;
  });

  let rowsHTML = "";
  hourOrder.forEach(h => {
    const mins = byHour[h].slice().sort((a, b) => a.minute - b.minute);
    const minsHTML = mins.map(e => {
      const mark = e.bound ? (marks[e.bound] || "") : "";
      const sup = mark ? `<sup>${mark}</sup>` : "";
      const typeMark = typeMarks && e.type ? (typeMarks[e.type] || "") : "";
      const typeTag = typeMark ? `<span class="tt-type-tag">${escapeHtmlTT(typeMark)}</span>` : "";

      // ダイヤから追加されたものに限り、クリックで各駅の発車時刻・運番・列車番号を見れるようにする
      let cls = "tt-min" + (e.isExtra ? " extra" : "");
      let clickAttr = "";
      if (e.source === "diagram") {
        cls += " clickable";
        const idx = ttTrainDetailRegistry.push(e) - 1;
        clickAttr = ` data-tt-idx="${idx}" onclick="ttShowTrainDetail(${idx})"`;
      }
      return `<span class="${cls}"${clickAttr}>${typeTag}${String(e.minute).padStart(2, "0")}${sup}</span>`;
    }).join("");
    rowsHTML += `<tr><td class="tt-hour">${h}</td><td class="tt-minutes">${minsHTML}</td></tr>`;
  });

  const primaryBound = Object.keys(marks).find(b => !marks[b]);
  const legendItems = Object.entries(marks).filter(([, m]) => m);
  const legendParts = [];
  if (primaryBound) legendParts.push(`無印: ${escapeHtmlTT(primaryBound)}行き`);
  legendItems.forEach(([b, m]) => legendParts.push(`<span class="mark">${escapeHtmlTT(m)}</span>: ${escapeHtmlTT(b)}行き`));
  const legendHTML = legendParts.length ? `<div class="tt-legend">${legendParts.join("　")}</div>` : "";

  let typeLegendHTML = "";
  if (typeMarks) {
    const primaryType = Object.keys(typeMarks).find(t => !typeMarks[t]);
    const typeLegendItems = Object.entries(typeMarks).filter(([, m]) => m);
    const parts = [];
    if (primaryType) parts.push(`無印: ${escapeHtmlTT(primaryType)}`);
    typeLegendItems.forEach(([t, m]) => parts.push(`<span class="tt-type-tag">${escapeHtmlTT(m)}</span>: ${escapeHtmlTT(t)}`));
    if (parts.length) typeLegendHTML = `<div class="tt-legend">${parts.join("　")}</div>`;
  }

  return `<div class="tt-daytype-header ${cssClass}">${label}</div><table class="tt-table">${rowsHTML}</table>${typeLegendHTML}${legendHTML}`;
}

function escapeHtmlTT(s) {
  return String(s || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// ダイヤ由来のマスに割り振ったクリック用の番号→エントリの対応表（描画のたびにリセットする）
let ttTrainDetailRegistry = [];

function ttShowTrainDetail(idx) {
  const e = ttTrainDetailRegistry[idx];
  if (!e || !e.stops || !e.stops.length) return;

  const rowsHTML = e.stops.map(s =>
    `<tr><td>${escapeHtmlTT(s.station)}</td><td>${escapeHtmlTT(s.time)}</td></tr>`
  ).join("");

  const title = [e.unban ? `運番${escapeHtmlTT(e.unban)}` : "", e.trainNumber ? `列車番号${escapeHtmlTT(e.trainNumber)}` : ""]
    .filter(Boolean).join("　");
  const subtitle = [e.type, e.bound ? `${e.bound}行き` : ""].filter(Boolean).join("　");

  document.getElementById("ttTrainDetailTitle").innerHTML = (title || "列車詳細") + (subtitle ? `<span class="sub">${escapeHtmlTT(subtitle)}</span>` : "");
  document.getElementById("ttTrainDetailBody").innerHTML = `
    <button type="button" class="tt-staff-btn" onclick="ttShowStaff(${idx})">📋 スタフ表示</button>
    ${typeof ttShowNavi === "function" ? `<button type="button" class="tt-staff-btn tt-navi-btn" onclick="ttShowNavi(${idx})">🚃 Train Navi表示</button>` : ""}
    ${typeof ttShowConductor === "function" ? `<button type="button" class="tt-staff-btn tt-cond-btn" id="ttCondBtn" data-idx="${idx}" style="display:none" onclick="ttShowConductor(${idx})">🎤 車掌タブレット</button>` : ""}
    <table class="tt-detail-table">
      <tr><th>駅名</th><th>到着時刻</th></tr>
      ${rowsHTML}
    </table>
  `;
  document.getElementById("ttTrainDetailOverlay").classList.add("show");
  // 車掌タブレットボタンは、自列車で流せる地点放送がある時だけ出す（判定は非同期）
  if (typeof ttCheckConductor === "function") ttCheckConductor(idx);
}

// ===== スタフ表示（乗務員用の運転時刻表風の画面） =====
// 時刻は「h.mm」表記。秒がある時だけ、右下に小さい数字で秒を付ける。
// 時の部分は、最初の時刻・時が変わった時・終着駅の到着だけに付け、他は分だけにする。
function ttToSec(hm, sec) {
  const m = String(hm || "").match(/^(\d{1,2}):(\d{2})$/);
  return m ? (Number(m[1]) * 60 + Number(m[2])) * 60 + (sec || 0) : null;
}
function ttStaffTimeHTML(hm, sec, showHour) {
  const m = String(hm || "").match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return "";
  const hourPart = showHour ? `${Number(m[1])}.` : "";
  const secPart = sec ? `<sub>${String(sec).padStart(2, "0")}</sub>` : "";
  return `${hourPart}${m[2]}${secPart}`;
}

let ttStaffEntry = null; // いま開いているスタフの列車（前後に飛ぶ時に使う）
function ttShowStaff(idx) {
  ttRenderStaff(ttTrainDetailRegistry[idx]);
}
// 同じ運用の前（delta=-1）／次（+1）の列車のスタフに飛ぶ
function ttStaffGo(delta) {
  const cur = ttStaffEntry;
  if (!cur || !cur.seq) return;
  const i = cur.seqIdx + delta;
  const it = cur.seq[i];
  if (!it) return;
  const e = it.build();
  e.seq = cur.seq; e.seqIdx = i;
  ttRenderStaff(e);
  const b = document.getElementById("ttStaffBody");
  if (b) { b.scrollTop = 0; if (b.parentElement) b.parentElement.scrollTop = 0; }
  const ov = document.getElementById("ttStaffOverlay"); if (ov) ov.scrollTop = 0;
}
function ttRenderStaff(e) {
  if (!e || !e.stops || !e.stops.length) return;
  ttStaffEntry = e;

  const stops = e.stops;
  let lastHour = null;
  const rowsHTML = stops.map((st, i) => {
    const isFirst = i === 0;
    const isLast = i === stops.length - 1;
    // 着の欄は、到着と発車が違う時間の駅と終着駅だけに出す（始発駅・通常の停車駅は発の欄だけ）
    const showArr = !!st.arr && (isLast || (!!st.dep && (st.arr !== st.dep || (st.arrSec || 0) !== (st.depSec || 0))));

    const hourOf = hm => Number(String(hm).split(":")[0]);
    function timeCell(hm, sec, force) {
      if (!hm) return "";
      const h = hourOf(hm);
      const show = force || lastHour === null || h !== lastHour;
      lastHour = h;
      return ttStaffTimeHTML(hm, sec, show);
    }
    const arrHTML = showArr ? timeCell(st.arr, st.arrSec, isLast) : "";
    const depHTML = st.dep ? timeCell(st.dep, st.depSec, isFirst) : (isLast ? "" : "");

    // 運転時分：この駅の発車から、次の駅の到着までの時間。行の下端（次の駅との境目）に出す
    let run = "";
    if (!isLast) {
      const from = ttToSec(st.dep || st.arr, st.dep ? st.depSec : st.arrSec);
      const next = stops[i + 1];
      const to = ttToSec(next.arr || next.dep, next.arr ? next.arrSec : next.depSec);
      if (from !== null && to !== null) {
        const d = ((to - from) % 86400 + 86400) % 86400;
        const mm = Math.floor(d / 60), ss = d % 60;
        run = `${mm}${ss ? `<sub>${String(ss).padStart(2, "0")}</sub>` : ""}`;
      }
    }
    return `<tr data-i="${i}">
      <td class="run"><span>${run}</span></td>
      <td class="st"><span>${escapeHtmlTT(st.station)}</span></td>
      <td class="arr">${arrHTML}</td>
      <td class="dep">${depHTML}</td>
      <td class="ln"></td>
      <td class="spd"></td>
      <td class="note"></td>
    </tr>`;
  }).join("");

  const seqLabel = i => { const it = e.seq && e.seq[i]; return it ? (it.trainNumber || (it.unban ? `運番${it.unban}（${i + 1}本目）` : `${i + 1}本目`)) : ""; };
  const prevLabel = e.seq ? seqLabel(e.seqIdx - 1) : "";
  const nextLabel = e.seq ? seqLabel(e.seqIdx + 1) : "";
  const num = e.trainNumber ? escapeHtmlTT(e.trainNumber) : (e.unban ? escapeHtmlTT(e.unban) : "");
  const sub = [e.type, e.bound ? `${e.bound}行き` : ""].filter(Boolean).join("　");
  document.getElementById("ttStaffTitle").textContent = e.trainNumber || (e.unban ? `運番 ${e.unban}` : "スタフ");
  document.getElementById("ttStaffBody").innerHTML = `
    <table class="tt-staff-meta">
      <thead><tr><th>列　車</th><th>最高速度<br>(Km / h)</th><th>速度種別</th><th>けん引定数</th></tr></thead>
      <tbody><tr><td class="num">${num}<small>${escapeHtmlTT(sub)}</small></td><td></td><td></td><td></td></tr></tbody>
    </table>
    <div class="tt-staff-cars"><span class="carswrap"><span class="box"><b>${e.cars ? escapeHtmlTT(e.cars) : ""}</b><small>両</small></span></span>${prevLabel ? `<a class="carsnote" href="javascript:void(0)" onclick="ttStaffGo(-1)" style="color:#0a6b1f;text-decoration:underline;">${escapeHtmlTT(prevLabel)}より乗継</a>` : ""}</div>
    <table class="tt-staff-table">
      <thead><tr>
        <th>運転<br>時分</th><th>停車場名</th><th class="hl">着</th><th>発（通）</th>
        <th>着線<br>発線</th><th>制限<br>速度</th><th>記事</th>
      </tr></thead>
      <tbody>${rowsHTML}</tbody>
    </table>
    <div class="tt-staff-after">着後${nextLabel ? `<div style="margin:8px 0 2px;font-size:12px;color:#444;">${escapeHtmlTT(nextLabel)}へ乗継</div>` : ""}
      ${nextLabel ? `<button type="button" onclick="ttStaffGo(1)" style="display:block;width:100%;margin:6px 0;padding:12px 8px;border:0;border-radius:8px;background:#0a6b1f;color:#fff;font-size:17px;font-weight:bold;box-shadow:0 2px 4px rgba(0,0,0,.25);cursor:pointer;">${escapeHtmlTT(nextLabel)}の時刻表へ</button>` : ""}
      ${prevLabel ? `<button type="button" onclick="ttStaffGo(-1)" style="display:block;width:100%;margin:6px 0;padding:10px 8px;border:2px solid #0a6b1f;border-radius:8px;background:#fff;color:#0a6b1f;font-size:15px;font-weight:bold;cursor:pointer;">前の列車　${escapeHtmlTT(prevLabel)}の時刻表へ</button>` : ""}
    </div>
  `;
  document.getElementById("ttStaffOverlay").classList.add("show");
  ttStaffStart(stops);
}
function ttCloseStaff() {
  document.getElementById("ttStaffOverlay").classList.remove("show");
  ttStaffStop();
}

// ===== スタフ表示：現在時刻・現在位置（時刻 or GPS） =====
let ttStaffState = null; // { stops, timer, gpsOn, watchId, pos, lastPos, speed, nearest, lastQueryAt, lastQueryPos, lastStopIdx }

function ttStaffStart(stops) {
  ttStaffStop();
  ttStaffState = { stops, timer: null, gpsOn: false, watchId: null, pos: null, lastPos: null, speed: null,
                   nearest: null, nearestAt: 0, lastQueryAt: 0, lastQueryPos: null, lastStopIdx: null, querying: false };
  ttStaffSetGpsUI(false, "");
  ttStaffTick();
  ttStaffState.timer = setInterval(ttStaffTick, 1000);
}
function ttStaffStop() {
  if (!ttStaffState) return;
  clearInterval(ttStaffState.timer);
  if (ttStaffState.watchId !== null && navigator.geolocation) navigator.geolocation.clearWatch(ttStaffState.watchId);
  ttStaffState = null;
}

function ttStaffSetGpsUI(on, msg) {
  const box = document.getElementById("ttStaffGps");
  if (box) {
    box.querySelector(".on").classList.toggle("active", on);
    box.querySelector(".off").classList.toggle("active", !on);
  }
  const m = document.getElementById("ttStaffGpsMsg");
  if (m) m.textContent = msg || "";
}

function ttStaffToggleGps() {
  const st = ttStaffState;
  if (!st) return;
  if (st.gpsOn) {
    st.gpsOn = false;
    if (st.watchId !== null) navigator.geolocation.clearWatch(st.watchId);
    st.watchId = null; st.nearest = null; st.pos = null; st.lastPos = null; st.speed = null; st.lastStopIdx = null;
    ttStaffSetGpsUI(false, "");
    ttStaffTick();
    return;
  }
  if (!navigator.geolocation) { ttStaffSetGpsUI(false, "この端末ではGPSが使えません（時刻で判定します）"); return; }
  st.gpsOn = true;
  ttStaffSetGpsUI(true, "GPSで測位中…（取れるまでは時刻で判定します）");
  st.watchId = navigator.geolocation.watchPosition(
    p => ttStaffOnPosition(p),
    err => {
      if (!ttStaffState) return;
      ttStaffSetGpsUI(true, err && err.code === 1 ? "位置情報が許可されていません（時刻で判定します）" : "GPSを取得できません（時刻で判定します）");
    },
    { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 }
  );
}

function ttDistM(a, b) {
  const R = 6371000, rad = x => x * Math.PI / 180;
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function ttNormStation(n) {
  return String(n || "").replace(/駅$/, "").replace(/ヶ/g, "ケ").replace(/ッ/g, "ツ").replace(/\s/g, "");
}

function ttStaffOnPosition(p) {
  const st = ttStaffState;
  if (!st) return;
  const cur = { lat: p.coords.latitude, lon: p.coords.longitude, t: p.timestamp || Date.now() };
  // 速度（m/s）：端末が教えてくれればそれを使い、無ければ直前の位置との差から推定する
  let speed = (typeof p.coords.speed === "number" && !isNaN(p.coords.speed)) ? p.coords.speed : null;
  if (speed === null && st.pos && cur.t > st.pos.t) speed = ttDistM(st.pos, cur) / ((cur.t - st.pos.t) / 1000);
  st.lastPos = st.pos; st.pos = cur; st.speed = speed;
  ttStaffSetGpsUI(true, "GPS測位中");

  // 最寄り駅の問い合わせ（HeartRails。新規投稿の「近くの駅」と同じAPI）：8秒以上空け、位置が20m以上動いた時だけ
  const now = Date.now();
  const moved = !st.lastQueryPos || ttDistM(st.lastQueryPos, cur) > 20;
  if (!st.querying && now - st.lastQueryAt > 8000 && (moved || now - st.lastQueryAt > 30000)) {
    st.querying = true; st.lastQueryAt = now; st.lastQueryPos = cur;
    fetch(`https://express.heartrails.com/api/json?method=getStations&x=${cur.lon}&y=${cur.lat}`)
      .then(r => r.json())
      .then(data => {
        if (ttStaffState !== st) return;
        const list = (data.response && data.response.station) || [];
        const first = list[0];
        st.nearest = first ? { name: first.name, dist: parseInt(String(first.distance), 10) || 0 } : null;
        st.nearestAt = Date.now();
      })
      .catch(() => {})
      .finally(() => { st.querying = false; ttStaffTick(); });
  }
  ttStaffTick();
}

// 時刻だけで判定した現在位置：{ type: "stop"|"run", idx } or null
function ttStaffStateByTime(stops, nowSec) {
  const ev = []; // 各駅の [到着, 発車]（秒、日付またぎは連続するよう+86400して展開）
  let prev = -1;
  stops.forEach((s, i) => {
    const a0 = ttToSec(s.arr || s.dep, s.arr ? s.arrSec : s.depSec);
    const d0 = ttToSec(s.dep || s.arr, s.dep ? s.depSec : s.arrSec);
    if (a0 === null) { ev.push(null); return; }
    let a = a0, d = d0;
    while (a < prev) a += 86400;
    while (d < a) d += 86400;
    prev = d;
    ev.push({ a, d, i });
  });
  const timed = ev.filter(Boolean);
  if (!timed.length) return null;
  for (const n of [nowSec, nowSec + 86400]) {
    for (let k = 0; k < timed.length; k++) {
      const e = timed[k], next = timed[k + 1];
      // 停車中：到着〜発車（発車が到着と同じ駅も、最低20秒は停車扱い。次の駅に着くまで）
      const stopEnd = Math.min(Math.max(e.d, e.a + 20), next ? next.a : e.a + 60);
      if (n >= e.a && n <= stopEnd && (e.d > e.a || n <= e.a + 20 || !next)) return { type: "stop", idx: e.i };
      if (next && n > Math.max(e.d, e.a + 20) && n < next.a) return { type: "run", idx: e.i };
    }
  }
  return null;
}

// GPSで判定した現在位置（取れていなければnull）
function ttStaffStateByGps(st, timeState) {
  if (!st.gpsOn || !st.pos || !st.nearest || Date.now() - st.nearestAt > 40000) return null;
  const speed = st.speed === null ? 0 : st.speed;
  const cands = [];
  st.stops.forEach((s, i) => { if (ttNormStation(s.station) === ttNormStation(st.nearest.name)) cands.push(i); });
  if (cands.length && st.nearest.dist <= 250 && speed < 1.5) {
    // 同じ駅名が複数ある（折り返し等）時は、時刻判定に一番近いものを選ぶ
    let idx = cands[0];
    if (timeState) idx = cands.reduce((b, c) => Math.abs(c - timeState.idx) < Math.abs(b - timeState.idx) ? c : b, cands[0]);
    st.lastStopIdx = idx;
    return { type: "stop", idx };
  }
  if (st.lastStopIdx !== null && st.lastStopIdx < st.stops.length - 1) return { type: "run", idx: st.lastStopIdx };
  return null;
}

function ttStaffTick() {
  const st = ttStaffState;
  if (!st) return;
  const d = new Date();
  const p2 = n => String(n).padStart(2, "0");
  const clock = document.getElementById("ttStaffClock");
  if (clock) clock.textContent = `${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`;

  const nowSec = (d.getHours() * 60 + d.getMinutes()) * 60 + d.getSeconds();
  const byTime = ttStaffStateByTime(st.stops, nowSec);
  const state = ttStaffStateByGps(st, byTime) || byTime;

  document.querySelectorAll("#ttStaffBody tr[data-i]").forEach(tr => {
    tr.classList.remove("cur-stop", "cur-run", "cur-run-next");
  });
  if (!state) return;
  const row = document.querySelector(`#ttStaffBody tr[data-i="${state.idx}"]`);
  if (!row) return;
  if (state.type === "stop") {
    row.classList.add("cur-stop");
  } else {
    row.classList.add("cur-run");
    const next = document.querySelector(`#ttStaffBody tr[data-i="${state.idx + 1}"]`);
    if (next) next.classList.add("cur-run-next");
  }
}
function ttCloseTrainDetail() {
  document.getElementById("ttTrainDetailOverlay").classList.remove("show");
}

let ttRenderToken = 0;
async function ttRenderTimetable(stationName, routeVal, sign) {
  const statusEl = document.getElementById("ttStatus");
  const resultEl = document.getElementById("ttResult");
  const token = ++ttRenderToken;
  const cancelled = () => token !== ttRenderToken; // 別の駅・路線・方向を選び直したら、古い検索は捨てる
  resultEl.innerHTML = "";
  statusEl.classList.remove("error");
  statusEl.textContent = "読み込み中...";

  // 今ある分で時刻表を描く（取れたシートから順に描き直すので、全部待たずに途中経過が見える）
  function draw(allEntries, loadingText) {
    if (cancelled()) return false;
    const entries = allEntries[sign] || [];
    if (!entries.length) {
      resultEl.innerHTML = "";
      statusEl.textContent = loadingText || "この駅・方向のダイヤ登録が見つかりませんでした。";
      return false;
    }
    ttTrainDetailRegistry = [];
    const marks = ttAssignMarks(entries);
    const typeMarks = ttAssignTypeMarks(entries);
    const weekday = entries.filter(e => e.dayType === "weekday" || e.dayType === "both");
    const holiday = entries.filter(e => e.dayType === "holiday" || e.dayType === "both");

    const dirLabel = ttIsCircular(routeVal)
      ? `${ttCircularDirLabel(routeVal, sign)}`
      : (() => {
          const order = ttRouteStationOrder(routeVal);
          const terminal = sign === 1 ? order[order.length - 1] : order[0];
          return `${terminal || ""}方面`;
        })();

    statusEl.textContent = loadingText || "";
    resultEl.innerHTML = `
      <div class="tt-block">
        <div class="tt-block-title">${escapeHtmlTT(stationName)}（${escapeHtmlTT(routeVal)}）<span class="sub">${escapeHtmlTT(dirLabel)}</span></div>
        ${ttRenderDaytypeTable(weekday, marks, typeMarks, "weekday", "平日 Weekdays")}
        ${ttRenderDaytypeTable(holiday, marks, typeMarks, "holiday", "土曜・休日 Saturdays/Sundays/Holidays")}
      </div>
    `;
    return true;
  }

  try {
    const finalEntries = await ttCollectStationEntries(stationName, routeVal,
      (partial, done, total) => draw(partial, `読み込み中… ${done}/${total}`), cancelled);
    if (cancelled()) return;
    draw(finalEntries, "");
  } catch (e) {
    if (cancelled()) return;
    console.error(e);
    statusEl.classList.add("error");
    statusEl.textContent = "時刻表の取得に失敗しました。時間をおいて再度お試しください。";
  }
}

/* ---------- UIの初期化・連動 ---------- */
// 駅名の候補を出す仕組みは編成表ページの「形式名で検索」(runModelSearch)と同じ：
// 入力に応じて、部分一致する駅名のボタン一覧を出し、タップしたものを選択する
function ttStationNames() {
  return [...new Set((ttStationData || []).filter(r => !ttIsViaEntry(r["駅名"])).map(r => r["駅名"]))].filter(Boolean);
}

function ttRunStationSearch() {
  const q = document.getElementById("ttStationInput").value.trim();
  const box = document.getElementById("ttStationResults");
  if (!q) { box.innerHTML = ""; return; }

  const names = ttStationNames().filter(n => ttStationMatchesQuery(n, q));
  if (!names.length) {
    box.innerHTML = '<p class="section-desc">見つかりませんでした</p>';
    return;
  }
  box.innerHTML = `<div class="search-results">${names.map(n => `<button type="button" data-n="${escapeHtmlTT(n)}">${escapeHtmlTT(n)}</button>`).join("")}</div>`;
  box.querySelectorAll("button").forEach(btn => {
    btn.onclick = () => {
      document.getElementById("ttStationInput").value = btn.dataset.n;
      box.innerHTML = "";
      ttOnStationChosen(btn.dataset.n);
    };
  });
}

// 駅名が決まった（候補をタップした）時、または入力が変わって駅が未確定になった時の後処理
function ttOnStationChosen(name) {
  const routeSel = document.getElementById("ttRouteSelect");
  const dirSel = document.getElementById("ttDirSelect");
  document.getElementById("ttResult").innerHTML = "";
  document.getElementById("ttStatus").textContent = "";
  dirSel.innerHTML = '<option value="">まず路線を選んでください</option>';
  dirSel.disabled = true;
  if (!name) {
    routeSel.innerHTML = '<option value="">まず駅名を選んでください</option>';
    routeSel.disabled = true;
    return;
  }
  ttPopulateRouteSelect(name);
}

function ttPopulateRouteSelect(stationName) {
  const routeSel = document.getElementById("ttRouteSelect");
  const routes = [...new Set(
    (ttStationData || [])
      .filter(r => ttSameStation(r["駅名"], stationName))
      .map(r => r["路線"])
  )].filter(Boolean);

  if (!routes.length) {
    routeSel.innerHTML = '<option value="">この駅名は見つかりませんでした</option>';
    routeSel.disabled = true;
    return;
  }
  routeSel.innerHTML = '<option value="">選択してください</option>' + routes.map(r => `<option value="${escapeHtmlTT(r)}">${escapeHtmlTT(r)}</option>`).join("");
  routeSel.disabled = false;
  // 路線が1つだけなら、自動で選ぶ
  if (routes.length === 1) { routeSel.value = routes[0]; routeSel.dispatchEvent(new Event("change")); }
}

// route シートの「環状方向限定」列（片方向のみ運行の環状線）。scripts.jsのgetCircularFixedDirectionと同じ
function ttGetCircularFixedDirection(routeVal) {
  const row = ttRouteRow(routeVal);
  if (!row) return null;
  const v = String(row["環状方向限定"] || "").trim();
  if (v.includes("外回り")) return "外回り";
  if (v.includes("内回り")) return "内回り";
  return null;
}

// index.htmlの投稿フォーム（startStationPopupFlow）と同じ考え方で、駅マスタのデータだけを
// 見て方向の選択肢を即座に組み立てる（ダイヤ・乗車記録のfetchを待たないので高速）
function ttComputeDirectionOptions(stationName, routeVal) {
  if (ttIsCircular(routeVal)) {
    const fixedDir = ttGetCircularFixedDirection(routeVal);
    if (fixedDir) {
      // 環状反転を考慮して、指定された方向に対応する実際のsignを求める
      const sign = ttCircularDirLabel(routeVal, 1) === fixedDir ? 1 : -1;
      return [{ sign, label: fixedDir }];
    }
    return [1, -1].map(sign => ({ sign, label: ttCircularDirLabel(routeVal, sign) }));
  }

  const order = ttRouteStationOrder(routeVal);
  const idx = order.indexOf(stationName);
  if (idx === -1 || order.length < 2) return [];

  const opts = [];
  if (idx < order.length - 1) opts.push({ sign: 1, label: `${order[order.length - 1]}方面` });
  if (idx > 0) opts.push({ sign: -1, label: `${order[0]}方面` });
  return opts;
}

function ttPopulateDirSelect(stationName, routeVal) {
  const dirSel = document.getElementById("ttDirSelect");
  document.getElementById("ttResult").innerHTML = "";
  document.getElementById("ttStatus").textContent = "";

  const opts = ttComputeDirectionOptions(stationName, routeVal);
  if (!opts.length) {
    dirSel.innerHTML = '<option value="">方向を判定できませんでした</option>';
    dirSel.disabled = true;
    return;
  }

  dirSel.innerHTML = '<option value="">選択してください</option>' + opts.map(o => `<option value="${o.sign}">${escapeHtmlTT(o.label)}</option>`).join("");
  dirSel.disabled = false;
  // 方向が1つだけなら、自動で選ぶ
  if (opts.length === 1) { dirSel.value = String(opts[0].sign); dirSel.dispatchEvent(new Event("change")); }
}

// 他ページ（linemap.html の列車位置）から、時刻表と同じ「列車の詳細」を開く。
// entry = { unban, trainNumber, type, bound, stops:[{station, time, arr, dep, arrSec, depSec, type, bound}] }
function ttOpenTrainDetail(entry) {
  ttTrainDetailRegistry = [entry];
  ttShowTrainDetail(0);
}

document.addEventListener("DOMContentLoaded", () => {
  if (!document.getElementById("ttStationInput")) return; // 時刻表ページ以外では初期化しない
  ttFetchCachedMaster("station", `${TT_MASTER_BASE}/station`, data => {
    ttStationData = data;
  });
  ttFetchCachedMaster("route", `${TT_MASTER_BASE}/route`, data => {
    ttRouteData = data;
  });
  ttFetchCachedMaster("stationalias", `${TT_MASTER_BASE}/stationalias`, data => {
    ttBuildAlias(data);
    ttRunStationSearch(); // 入力済みなら、通称が読み込めた分を候補に反映する
  });

  const stationInput = document.getElementById("ttStationInput");
  const routeSel = document.getElementById("ttRouteSelect");
  const dirSel = document.getElementById("ttDirSelect");

  // 入力するたびに候補を出し直す。入力が変わったら、前に選んだ駅の路線・方向は無効にする
  stationInput.addEventListener("input", () => {
    ttRunStationSearch();
    ttOnStationChosen("");
  });

  routeSel.addEventListener("change", () => {
    const name = stationInput.value.trim();
    const routeVal = routeSel.value;
    document.getElementById("ttResult").innerHTML = "";
    document.getElementById("ttStatus").textContent = "";
    if (!routeVal) {
      dirSel.innerHTML = '<option value="">まず路線を選んでください</option>';
      dirSel.disabled = true;
      return;
    }
    ttPopulateDirSelect(name, routeVal);
    ttPrefetchRoute(routeVal); // 方向を選ぶ前に、この路線のダイヤを先に取りに行く
  });

  dirSel.addEventListener("change", () => {
    const name = stationInput.value.trim();
    const routeVal = routeSel.value;
    const sign = dirSel.value;
    if (!name || !routeVal || !sign) return;
    ttRenderTimetable(name, routeVal, Number(sign));
  });
});
