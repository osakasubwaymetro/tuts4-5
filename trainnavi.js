// trainnavi.js v1.16.33
// 1.16.33: 車掌モード一覧の駅バー「発車前」ボタンは、停車中放送が
//        設定されている駅だけに出す（ユーザー指示）。停車中放送の
//        ない駅ではボタンを出さない。
// 1.16.32: 地点独自順（parts）の本編・乗換で、英語等の表示が
//        「英：本編」になっていたのを修正（ユーザー報告）。表示は
//        従来どおり全言語とも日本語文（本編は textJa、乗換は
//        textTransferJa）を出す。
// 1.16.31: 任意放送を再生順では言語ごとに分けた（ユーザー要望、
//        navi_conductor.html 1.4.12）。任意放送パーツは言語ごとに
//        1パーツ（lang＋その言語の音声だけ）になり、再生順の位置で
//        その言語だけ鳴る。旧形式（1パーツに4言語分）は従来どおり
//        その位置で日英中韓の順に展開する。
// 1.16.30: 車掌タブ一覧の扉方向切替を場面別に限定（ユーザー報告）。
//        1行を変更しても、デフォルトのままの他行が一緒に動かないよう、
//        クリック時に doorDefault と端末全体の前回設定を上書きしない。
//        初期デフォルト（保存済み doorDefault／地点 doorSide／旧会社設定）
//        と場面個別設定の保存・復元は従来どおり。
// 1.16.29: 任意放送・再生順・扉が開く側を地点側へ（ユーザー訂正、
//        navi_conductor.html 1.4.11）。扉が開く側は地点ごとの設定
//        point.doorSide（left/right）を、場面ごとの切替の次に優先
//        する（未設定の場面は前回設定、それも無ければ会社別設定
//        doorSide の旧データ、無ければ「無し」）。再生順は2系統で、
//        地点独自順（parts）＞会社のデフォルト設定（condConfig.order）
//        は従来どおり。会社任意音声の旧データもデフォルト順で従来
//        どおり鳴る。
// 1.16.28: 会社別設定の任意音声＋扉左右の既定（ユーザー指示、
//        navi_conductor.html 1.4.10）。condConfig.companies[会社] の
//        customs [{id,label,text,audio:{ja,en,zh,ko}}] を、再生順
//        トークン "custom:<id>:<lang>" の位置で鳴らす（地点ごとの
//        パーツ構成が無い地点のみ。parts がある地点は従来どおり
//        地点設定が優先）。場面行の扉開（左／右／無し）は、場面ごとに
//        設定していない場面では前回設定（最後に押した値。端末に保持）を
//        初期値とし、前回設定が無ければ会社別設定 doorSide（到着場面）、
//        それも無ければ「無し」。場面ごとの切替が最優先。
// 1.16.27: 任意音声パーツの4言語化（ユーザー指示、navi_conductor.html
//        1.4.9）。パーツ構成の「任意音声」は言語選択が無く、1パーツに
//        4言語分の音声 audio:{ja,en,zh,ko} を持つ。再生計画ではその
//        位置で放送言語ONの言語を日英中韓の順に展開する。旧形式
//        （単一 audioUrl＋lang）の任意音声はその言語分として鳴らす。
//        本編・乗換・扉・初期設定啓発パーツと parts の無い地点は不変。
// 1.16.26: 地点ごとのパーツ構成（ユーザー指示）。各地点（地点放送／停車中
//        放送）が独立した parts 配列 [{id,kind,lang,label,text,audioUrl,
//        spotId}] を持ち、スポットではない任意音声（本編の追加分・到着案内
//        等）も含めて好きな順番で組み立てられる。全体共通／会社別設定では
//        ない。優先順位は 地点ごとのパーツ順序設定 ＞ 会社設定の再生順。
//        parts がある地点はその順序で再生し（放送言語ON/OFF・乗換有無・
//        扉左右の設定判定は従来どおり各パーツに効く）、地点ごとに何も
//        設定していない地点は会社設定（condConfig.order）の順序で鳴る。旧 audioUrl・
//        言語別／乗換音声・spotIds は互換用に残し、parts の無い地点の
//        再生は変えない。地点で自動再生する時も parts の順序で鳴る。
// 1.16.25: 停車中放送（ユーザー指示）。地点放送で手前駅＝次駅＝同駅名の
//        ポイントを、その駅の停車中／発車前放送として扱う。登録項目は通常の
//        地点放送と同じ（会社・路線・種別／行先条件・remainM・言語別／乗換
//        音声・初期設定啓発）。区間放送（発車後／到着前）の割当や GPS 地点
//        判定には入れず、その駅の発車前場面へ自動で割り当てる。複数登録
//        された場合は remainM の大きい順（駅から遠い順）に続けて再生する。
//        車掌モードでは発車前場面に出て手動／自動で再生でき、車掌モード外
//        でも停車中・発車90秒前（鳴らし切れない時は発車直後）に自動再生する
//        （保存設定が無い列車でも鳴る）。手動で選んだ発車前放送より、
//        登録済みの停車中放送を優先する。旧単一 audioUrl の既存地点も
//        そのまま再生できる。
// 1.16.24: 保存設定が無い列車でも、日英分割音声（audioJaUrl/audioEnUrl）の
//        地点放送を自動再生する（実機報告。PiPでフェーズ放送は鳴るのに
//        地点放送だけ鳴らなかった）。従来は単一 audioUrl しか見ず、分割音声の
//        地点は端末読み上げ（speechSynthesis）に落ちていたため、PiP／
//        バックグラウンドでは無音になっていた。分割音声は既存の
//        pointPlayItems 経路で日→英の順に再生する（音量均等化あり、
//        頭・末尾の無音は削らない）。単一 audioUrl の地点と、テキストしか
//        無い地点の読み上げフォールバックは従来どおり。
// 1.16.23: 車掌モードの放送方法「自動」を位置連動にした（ユーザー指示）。
//        デフォルトは手動（手動は従来どおり場面タップ→再生画面で再生ボタン待ち）。
//        自動では一覧画面のまま位置を見て、割り当て場面（発車後／到着前）の
//        地点放送の発火位置（remainM、先頭基準Dで判定＝号車オフセット込み）に
//        達したら、その場面を自動で選んで再生画面へ遷移し再生を開始する。
//        発車前は停車中・発車90秒前で自動開始する（既存の発車前自動再生と
//        同じタイミング。車掌モード中はそちらは止まるので二重にならない）。
//        自動を有効にした時点で既に発火位置を過ぎていた場面は鳴らさない
//        （発火位置の手前で見ていた場面だけ。地点放送の armed と同じ考え方）。
//        再生中に次の場面の位置に達した場合は、再生終了後に続けて開く。
//        放送方法は列車別設定保存（会社＋路線＋列車番号）に含めて復元する。
//        割り当て分の地点自動再生抑制・中間分の自動再生は従来どおり。
// 1.16.22: 車掌モード設定の端末保存・自動再生反映・発車前放送（ユーザー指示）。
//        追加スポット・各駅の扉方向・乗換ありなし（駅ごと）・放送言語・
//        追加スポット言語を、会社＋路線＋列車番号ごとに localStorage へ保存し、
//        次回同じ列車を開いた時に復元する（サーバーへは送らない）。直通で
//        列車番号が変わる場合に備え、始発駅＋始発時刻＋種別＋行先のパターン
//        キーにも同じ内容を保存し、番号キーに無ければそちらから復元する。
//        保存設定がある列車では、Train Navi の GPS 地点放送の自動再生も
//        車掌モードと同じ計画（言語・乗換・扉案内・初期設定啓発・追加
//        スポット）で鳴らす。車掌モード中は従来どおり割り当て分の自動再生を
//        止めて二重に鳴らさない。
//        駅ごとに発車前放送を設定できる。駅バーの「発車前」ボタンから開き、
//        その区間に適用できる地点放送（会社・路線・区間・方向・種別・行先
//        条件は従来どおり）か、登録音声のある会社別スポットを選ぶ。設定は
//        上記の端末保存に含まれ、自動再生では停車中・発車90秒前から
//        （車掌モード外のみ）鳴らす。発車前に選んだ地点放送は GPS 地点では
//        鳴らさない（発車前で鳴らすため）。
// 1.16.21: スポット放送の内蔵文を削除（ユーザー指示）。内蔵スポットは
//        名前とカテゴリだけ残し、合成読み上げ用の文は持たない。
//        登録音声（会社別スポット・扉パーツ）があるスポット／言語だけ
//        鳴らし、音声未登録のスポットは選択一覧に出さない。初期設定
//        啓発（spotIds）や扉開スポットでも未登録言語は鳴らさない。
// 1.16.20: 走行位置図（列車の詳細）の Train Navi ボタンの下に「車掌タブレット」
//        ボタンを追加（ユーザー指示）。押すと開始画面（音声URL入力）を飛ばして
//        その列車で直接車掌モードを開く。表示条件は従来の車掌ボタンと同じで、
//        自列車で流せる地点放送が1個以上ある時だけ（判定は地点データ取得後の
//        非同期なので、詳細を開いた直後は非表示→判定できたら表示）。
//        Train Navi 内の車掌ボタンは従来どおり残す。
// 1.16.19: 車掌モードの無音をフル再生（ユーザー指示）。1.16.18では頭の
//        無音を最大0.25秒・末尾の無音を最大0.8秒まで残してそれ以上を
//        削っていたが、上限をやめて区間 [from, to) の頭・末尾の無音も
//        全部そのまま再生する。言語セグメント（英語開始フラグの手前等）
//        の内側の無音も同様で、総時間表示にもフル無音を含める。
//        頭40ms・末尾60msのフェードはノイズフロアの段差対策として残す。
//        地点放送の自動再生とフェーズ放送は従来どおり前後の無音を
//        15ms残して削る（トリガー位置の校正を崩さないため）。
// 1.16.18: 登録音声の音量均等化（ユーザー要望）。ファイルごとに録音レベルが
//        違うため、再生側でデコード済みバッファの再生区間を解析し、
//        ゲート付きRMS（100msブロック、絶対ゲート-50dBFS・相対ゲート
//        -10dB）が目標-16dBFSになるようゲインを掛ける。ゲインは
//        -6〜+12dBに制限し、持ち上げた時のピークはソフトクリップ
//        （WaveShaper）で受ける。車掌モード（本編・乗換・扉案内・
//        スポット・追加スポット）と地点放送の自動再生の両方に適用。
//        合成音声パーツ・端末音声には掛けない（短いパーツ単位で均すと
//        自然な強弱が壊れるため）。音量スライダーは従来どおり掛け算。
//        解析は先読み時に済ませ、結果はバッファ単位でキャッシュするので
//        再生開始は遅れない。実測（登録音声19件）では中央値-15.5dBFS、
//        東海道新幹線系だけ-27〜-31dBFSと離れていた。
//        あわせて車掌モードのパーツ移行のつぎはぎ感対策（ユーザー報告:
//        放送ファイルの末尾無音で扉開スポットへの拍を調整しているのに
//        つぎはぎ感が出る）。従来は前後の無音を15ms残して全部削っていた
//        ため、拍として入れた無音が消えて次パーツがすぐ始まっていた。
//        車掌モードでは頭の無音を最大0.25秒・末尾の無音を最大0.8秒まで
//        残し（それ以上は削る）、再生の頭40ms・末尾60msに短いフェードを
//        入れてノイズフロアの段差を和らげる。残す量とフェード長は
//        COND_HEAD_KEEP 等の定数で調整できる。地点放送の自動再生と
//        フェーズ放送の無音の扱いは従来どおり。
// 1.16.17: スポット放送カテゴリに「列車案内」「啓発案内等」を追加し4つに
//        した（ユーザー指示）。並びは 到着・発車→列車案内→接続案内等→
//        啓発案内等。内蔵スポットは遅延案内を列車案内へ、混雑案内を
//        啓発案内等へ移した。会社別スポットの既存カテゴリ値（arrdep/conn）
//        はそのまま読める。保存側 Worker 1.8.6、登録ページ
//        navi_conductor.html 1.4.4 も同じ4カテゴリ。
// 1.16.16: 内蔵音声（合成文読み上げ）しかない場面は一覧に出さない
//        （ユーザー指示。JR難波発車前など始発駅の発車前場面や、地点放送の
//        ない区間の発車後・到着前も非表示）。登録音声（地点放送）が
//        割り当てられた場面だけを一覧に出す。車掌ボタン自体の表示条件
//        （自列車で流せる地点放送が1個以上ある時だけ表示）は従来どおり。
//        現在位置が非表示場面を指す場合は、次の表示場面（無ければ最後の
//        表示場面）を赤い行にする。
// 1.16.15: 区間に自列車で流せる地点放送が1個だけの時は、到着前放送だけを
//        一覧に出し、発車後放送（内蔵合成音声になる場面）は出さない
//        （ユーザー報告。今宮→新今宮で1か所しかないのに発車後が出ていた）。
//        2個以上は従来どおり手前＝発車後・後方＝到着前。地点放送の再読込で
//        件数が変わったら場面一覧も作り直す。
// 1.16.14: 車掌モード再生画面のテキスト表示を、再生中の言語・内容の1行だけに
//        した（ユーザー指摘）。従来は日・英などを並べて再生中をハイライトして
//        いたため、次に再生される英語行まで見えていた。本編・乗換・扉案内・
//        初期設定啓発・追加スポット・単独スポットとも、再生中項目だけを
//        「日：…」「英：…」の形で表示し、切り替わったら表示も切り替える。
// 1.16.13: 右下スポット放送の左／右扉開案内で、会社別に登録した扉開扉
//        方向案内パーツの音声を再生する（ユーザー報告）。扉パーツは
//        condConfig.door に別保存のため、スポット一覧の内蔵項目へ
//        取り込んでいなかった。単独・追加スポットとも登録音声を優先し、
//        未登録の言語は従来の内蔵文読み上げへフォールバックする。
// 1.16.12: 再生中の設定変更を反映（ユーザー報告）。乗換パーツは設定に
//        関係なく計画へ入っていたため、再生直前に現在の乗換ON/OFF・
//        扉開（左/右/無し）・追加スポット言語で判定して飛ばす／入れる
//        ようにした。総時間表示も切替に合わせて増減する。
// 1.16.11: 日本語文未登録の車内放送でプレースホルダ文「地点放送の音声を
//        再生します。」を表示していたのをやめ、路線・区間・種別／行先条件
//        （例：JR大和路線 JR難波→今宮（普通・王寺行き））を表示する。
//        日本語文が登録されていれば従来どおり「日：日本語文」。
// 1.16.10: 再生表示を日本語文中心にシンプル化（ユーザー要望、
//        navi_conductor.html 1.4.0）。登録は「日本語で文を1つ＋各言語音声」
//        の形になり、再生画面は「日：日本語文」「英：日本語文」のように
//        言語ラベル＋日本語文で表示する（英語音声の再生中も日本語文）。
//        再生中の言語のハイライトは従来どおり。乗換・扉・啓発・追加
//        スポットの再生中表示も日本語文で出す。既存の他言語テキストは
//        読み上げ用に保持するが表示には使わない。
// 1.16.9: スポット放送まわりの仕様変更（ユーザー要望）。
//        ・扉開案内／ドアの手動扱い／半自動ドア発車／段差注意喚起／
//          半自動扉開案内はスポットの「到着・発車」カテゴリに入れた。
//        ・追加スポット放送の言語ボタンは未追加の間は全言語OFFがデフォルトで、
//          初めてスポットを追加したら日本語と英語がONになる（手で触っていた
//          場合はその設定を尊重する）。
//        ・スポット放送は基本放送（日・英・中・韓）が終わった後に順番に流し、
//          追加で再生時間表示の総時間も増える。
//        ・再生順は会社ごとに設定できる（navi_conductor.html の会社別設定。
//          既定は JR西日本式：言語ごとに 本編→乗換→扉開扉方向案内→初期設定
//          啓発 を日本語・英語・中国語・韓国語の順、その後に追加スポット）。
//        ・乗換は区間ごとに言語別音声／テキスト（audioTransferJaUrl 等）、
//          扉開扉方向案内は会社ごとに言語別パーツ、初期設定啓発は区間登録時に
//          会社別スポット放送から選ぶ（spotIds）。スポット放送の内容自体も
//          会社ごとに追加できる（condConfig）。未登録のパーツは飛ばすので、
//          既存76件の鳴り方は登録するまで変わらない。
// 1.16.8: 追加スポット放送の言語設定を基本放送から分離（ユーザー指摘）。
//        再生画面「追加するスポット放送」の言語ボタンが一覧画面「放送言語」
//        と同じ nv.cond.langs を共有していて、片方を変えるともう片方も
//        変わっていた。追加スポット用に nv.cond.spotLangs を別に持ち、
//        追加スポットの再生（日本語文）は spotLangs.ja で出し入れする。
//        基本放送の言語選択は従来どおり nv.cond.langs のみで決まる。
// 1.16.7: 車内放送の言語別音声＋言語別テキスト表示（ユーザー要望）。
//        日本語・英語・中国語・韓国語の音声をそれぞれ自由に追加でき
//        （navi_conductor.html 1.2.0）、言語別音声がある言語はセット音声の
//        その言語区間より優先して鳴らす（無い言語はセット音声のフラグ区間で
//        補う）。各言語のテキスト（textJa／textEn／textZh／textKo）が
//        登録されていれば、再生画面に言語ごとの内容を並べ、再生中の言語を
//        ハイライトする（分割音声は再生中のファイル、フラグ方式は再生中の
//        区間に対応）。追加スポット放送の再生中はその内容を表示する。
// 1.16.6: 車内放送音源を別Cloudflareアカウント（navi-audio Worker）へ移行。
//        しょていていもく自前音声URLも新ホストへ切り替え。
// 1.16.5: 車内放送の4言語対応（ユーザー要望）。英語開始フラグに加えて
//        中国語開始（zhStartSec）・韓国語開始（koStartSec）フラグを持てる。
//        1本物はフラグ位置で言語区間に分け、車掌画面の放送言語ON/OFFで
//        鳴らす区間を選ぶ（順序は登録されたフラグ位置順。未設定の言語区間は
//        無いものとして扱う）。言語別分割音声（audioJaUrl／audioEnUrl／
//        audioZhUrl／audioKoUrl）もONの言語だけ順に再生する。
//        地点放送（地点で自動再生）の方は従来どおり変更なし。
// 1.16.4: 車内放送の英語開始フラグ（enStartSec）と、スポット追加時の時間カウント
// 1.16.4: 車内放送の英語開始フラグ（enStartSec）と、スポット追加時の時間カウント
//        停止バグ修正（ユーザー要望）。日英セット音声は物理分割せず、音声内の
//        「ここからは英語」の位置（秒）を地点データに持たせる。車掌モードで
//        英語OFFならフラグ位置で止め、英語ONなら最後まで再生する。日本語OFF・
//        英語ONならフラグ位置から再生する。フラグ未設定は従来どおり全再生。
//        登録・フラグ設定は車内放送ページ（navi_conductor.html）で行い、
//        地点放送ページ（navi_points.html）とは分ける（UIは共通のまま）。
//        バグ修正: 再生中に「スポット放送を追加」を押すと画面が spot になり、
//        タイマーが「play/spotplay 以外」で自分を止めて経過時間が止まっていた。
//        spot（追加選択中）でもタイマーを回し続けるようにし、選択画面から
//        戻った時にもタイマーを再開する。再生中に追加したスポットも、
//        地点音源の後に続けて再生し、合計時間にも足す。
// 1.16.3: 車掌モードの基本放送の音源に地点放送を使う（ユーザー要望）。その走行区間で
//        自列車に適用できる地点放送（会社・路線・区間・種別／行先条件が一致）が
//        2個以上あったら、手前（remainM が大きい方）を発車後放送、後方（remainM が
//        小さい方）を到着前放送にする。1個だけなら到着前放送のみに使う（発車後は
//        従来の合成文）。3個以上は手前1個＋後方1個だけを車掌放送に割り当て、
//        中間分は従来どおり地点で自動再生する。割り当てた地点放送は車掌モード中は
//        地点で自動再生しない（二重再生防止。車掌画面でタップして鳴らす）。
//        自列車に適用できる地点放送が1個もない列車では車掌ボタン自体を非表示にする。
//        割り当てのない場面（発車前・地点放送のない区間など）は従来どおり合成／端末音声。
//        追加スポット放送は地点放送の後に従来どおり合成で続ける。扉開・乗り換え案内は
//        地点放送を使う場面の基本放送には適用しない（録音済み音源のため）。
//        日英分割音声（audioJaUrl／audioEnUrl）が登録された地点では、車掌画面の
//        英語ON/OFF（放送言語）で英語部を付けるかどうかを選べる。未分割の
//        audioUrl は従来どおりそのまま再生する（別系統Cloudflareへの移行・分割は未実施）。
// 1.16.2: 最終フェーズ「しょていていもく」パーツだけ、ユーザーが用意した自前音声に
//        差し替え（ユーザー要望）。音声は地点放送と同じ Cloudflare KV（navi-audio/）に
//        置き、合成サーバーや旧キャッシュより優先して読み込む。両数「n」は従来どおり
//        合成音声。取得に失敗した時だけ従来の合成／端末音声へフォールバックする。
// 1.16.1: 号車オフセットの二重適用を修正（ユーザー指摘）。判定距離 D は GPS 残り距離から
//        （号車−1）×20m を引いた先頭基準の値なので、地点放送のしきい値は remainM そのまま。
//        GPS 残り距離で見れば発火位置は remainM＋（号車−1）×20m（例 remainM=500:
//        1号車=GPS残り500m / 2号車=520m / 3号車=540m）で、先頭が常に remainM 地点で鳴る。
//        従来はしきい値側でも引いていたため、自分の号車が地点を通過するまで遅れていた。
//        フェーズ判定・次駅残り距離表示は従来どおり先頭基準 D のまま（変更なし）。
// 1.16.0: 車掌モードを作り直し（ユーザー要望。参考動画が差し替わり、JR西日本の
//        タブレット放送アプリ TrainAnnounce 再現動画の画面に合わせた）。
//        一覧画面（黒地：乗務列車選択・列車番号 種別／行先・放送方法・放送言語、
//        青い駅バーと赤＝次の放送／オレンジ＝到着前／ピンク＝発車前・発車後／
//        済んだ放送は淡色、行ごとに左扉開・右扉開・無し＋自動、乗り換え案内、
//        スポット放送、乗務終了、音量、音量・輝度）と、放送場面を押すと開く
//        再生画面（薄青地：放送文・経過／全体時間・一時停止、扉開スポット放送、
//        追加するスポット放送の言語と最大2つの追加・削除、乗り換え案内、
//        黄色い停止・音量・音量・輝度）、スポット放送選択（マゼンタの一覧）と
//        スポット再生画面（一回放送／繰り返し放送・閉じる・音量変更）。
//        現在位置で次の放送（赤）が自動追従し、自動モードでは場面タップで
//        すぐ放送して終わると一覧へ戻る（手動モードは再生ボタン待ち）。
//        車掌モード中はフェーズ放送を止め、地点放送は従来どおり別系統で鳴る。
// 1.15.0: 車掌モードを追加（参考動画の差し替えにより 1.16.0 で作り直し）。
// 1.14.9: 最終フェーズの生成単位を変更（ユーザー要望）。「しょていていもくn」を1文で生成せず、
//        「しょていていもく」で1パーツ、「n」（両数）で1パーツとして別々に生成して組み立てる。
//        パーツ間は PART_GAP（0.5秒）、連呼の間は従来どおり0.3秒/2秒の交互。両数未設定時は「停車」連呼のまま。
// 1.14.8: 地点放送とフェーズ放送の重なりを許可（ユーザー要望。車内放送を鳴らす用途）。
//        地点放送は別系統（pointSrc / pointSpeaking）で再生し、フェーズ放送の再生中でも
//        保留せず到達即再生する。フェーズ放送同士の排他（playParts / sayDefault が前の
//        フェーズを止める・nv.speaking / sayTok）は従来どおり維持し、地点放送はそれに
//        触れない。逆にフェーズ放送の開始・停車時の停止でも地点放送は止めない
//        （音声OFF・Train Naviを閉じた時だけ地点放送も止める）。
//        地点放送同士は従来どおり1件ずつ（保留キュー）。大きく過ぎた分（1500m超）の破棄は残す。
// 1.14.7: Train Navi 起動中に登録した地点音声を即座に反映する（ユーザー要望）。
//        ポイントを15秒ごとに再読込し、タブへ戻った時とデバッグパネルの「地点音声を再読込」
//        ボタンでも即座に読み直す。再読込では armed／保留／発火済み（spoken）を保持するので
//        二重発火せず、取得失敗時は前のポイントのまま運転を続ける。新規ポイントの音声は
//        再読込時に先読みし、現在区間で地点を少し過ぎた直後（1500m以内）に見つかった
//        新規ポイントも保留に入れて鳴らす（開始時点で既に過ぎていた既存ポイントは従来どおり鳴らさない）。
// 1.14.6: 地点音声が鳴らない不具合の再修正（実機報告：D1902H 京橋→守口市、1.14.5 でも無音）。
//        地点が京橋の約228m先（remainM 5025 / 駅間5221m）で発車アナウンスとほぼ同時のため、
//        保留中に発車アナウンスが鳴っている間に「地点を300m過ぎたら破棄」に掛かっていた
//        （デバッグ自動走行×8では実時間約2秒で300m進むため確実に破棄される）。
//        対策：①既存アナウンス再生中・競合フェーズ中は破棄しない（絶対上限は地点から1500m）。
//        ②手前駅に停車している間から armed にする（区間開始直後の地点でも拾う）。
//        ③デバッグ自動走行をONにした時にポイントを再読込する（登録後に開き直さなくてよい）。
//        ④デバッグ表示に地点音声の状態（件数・armed/保留・直近イベント・エラー）を出す。
// 1.14.5: 地点音声の Google ドライブ共有リンク（/file/d/…/view）を直リンクに変換して取得する修正。
//        view リンクは HTML が返り CORS でも弾かれるため、音声ファイルが無音になっていた
//        （実機報告：京阪快速急行 D1902H・京橋→守口市、text 空・Drive view リンク）。
//        drive.usercontent.google.com/download?id=…&export=download&confirm=t に寄せると
//        audio/mpeg + Access-Control-Allow-Origin:* で取れる（確認済み）。
// 1.14.4: 次駅右下の残りキロ程を m 単位・単位なしの整数表示に変更（ユーザー要望。例 2.8km → 2800）。
//        小窓（PiP）も同じ文字列を使うため同時に変わる。距離計算はそのまま。
// 1.14.3: 地点トリガー音声に種別・行先の条件オプションを追加（ユーザー要望）。ポイントに types / bounds
//        （配列、任意）がある時は、現在の列車の種別・行先（区間の停車行＋列車メタ）が条件のどれかに
//        当てはまる時だけ再生する。条件なし（空・未設定）は従来どおり全列車で再生。表記ゆれ対策として
//        種別は先頭の「特急」を落として部分一致（例「特急はるか」⇔「はるか」、「快速」で区間快速も含む）、
//        行先は末尾の「行き/行/駅」を落として一致判定する。
// 1.14.2: 表示3点の変更（ユーザー要望・JR車内表示風）。①停車中（始発待ち含む）は次駅表示を空欄にし、
//        発車検知後（走行判定になってから）次駅を表示。②次駅名の右下に小さく残りキロ程（例 2.8km）を表示
//        （GPS・シミュレーションは残り距離D、時刻判定は駅間距離×残り時間比の推定。停車中・ブレーキ／
//        ホーム中は出さない）。③両数表示の「両」を消す（黄色帯・ホーム中の種別エリア・小窓。音声の「n両」はそのまま）。
// 1.14.1: GPS復帰時に次駅表示が前の駅へ巻き戻る不具合の修正（実機報告：新大阪→大阪うめきた地下で
//        GPSが切れ、発車後・福島付近で復帰しても次駅が「大阪」のまま。京阪京橋でも同じ）。
//        原因は、GPSが切れている間は時刻判定で表示だけ進み、区間（seg）が切断前のまま凍結していたこと。
//        復帰した最初の判定で、現在位置を候補区間（切断前の区間〜時刻判定の次の区間）に射影して
//        区間を再判定し、seg を合わせる。走行中は発車アナウンスを言い直さないよう速度基準を現在速度に置く。
// 1.14.0: 地点トリガー音声を追加（ユーザー要望）。運営が navi_points.html のマップで打ったポイント
//        （会社・路線・手前駅→次駅の方向・地点・次駅までの残り距離 remainM）を Worker の
//        GET /navi-points.json から読み、現在区間が一致する時に、残り距離 D が
//        remainM −（号車−1）×20m を上から下へ越えたら再生する（後ろの号車ほど遅く鳴る）。
//        既存音声ファイル（audioUrl）があればそれを優先し、無ければ読み上げ文を合成（先読み対象）、
//        合成が間に合わない時は端末の音声。既存フェーズが最優先で、地点音声は割り込みで既存を止めない
//        （再生中・ブレーキ／停止位置直前／最終フェーズ・出発アナウンス前は保留し、
//        地点を300m以上過ぎたら破棄）。開始時点で既に地点を過ぎていたら鳴らさない。
//        GPSが使えない時刻判定では駅間距離×残り時間比で残り距離を推定する。
// 1.13.3: 最終フェーズ連呼の間を0.3秒/2秒の交互に。読み違え防止のため「所定停目n」をひらがな「しょていていもくn」に（ユーザー要望）。
// 1.13.2: 最終フェーズの連呼を「n両」から「所定停目n」に変更（ユーザー要望）。両数未設定の時は従来どおり「停車」。
// 1.13.1: 停止位置付近（最終フェーズ）の両数連呼の間を、0.3秒→0.5秒→0.3秒…の交互に（ユーザー要望）。
//        1回で16回分を予約再生し、終わったらすぐ次を続ける。停車したら従来どおり止まる。
// 1.13.0: 発車アナウンス「次は/□/停車」の発動条件を、時間（発車後30秒以内）から速度に変更（ユーザー要望）。
//        停車中に観測した最低速度（ほぼ0）から10km/h上がったら発動する。絶対値の10km/hではないので、
//        停車接近時などに誤って発車扱いしない。発車直後の信号停止で30秒過ぎて言い逃すこともなくなる。
//        あわせて停車確定の条件を追加：次駅まで500m以内で速度ゼロ（2m/s未満）が3秒続いたら、駅座標点から
//        200m以上離れた位置で止まっていても停車と確定する（長いホームで座標点に届かず「停車」が
//        点滅し続けた実機報告への対処）。駅間の信号停止は500m条件の外なので誤爆しない。
// 1.12.1: 停止位置直前の「n両/停車」を2サイクル（n両/停車/n両/停車）に。パーツ間の間（PART_GAP）はサイクル間も同じ。パーツは使い回しなので先読みへの影響なし。
// 1.12.0: 音声サーバーURLの初期値を https://desktop-cts1ihv.tail6b4aa7.ts.net に（毎回入力しなくて済むように）。
//        保存済みのURLがある（入力欄で変更した・空にした）時はそちらを優先。入力欄で変えられる挙動は今まで通り。
// 1.11.4: パーツ間の間を 1秒 → 0.5秒（実機で1秒は長すぎたため）。ブレーキの「停車」4コールなど、他は変更なし。
// 1.11.3: パーツ間の間を 0.35秒 → 1秒（全パーツ共通）。ブレーキの「停車/停車」を「停車」4回（4コール）に。
//        停止位置付近の「n両/n両」の繰り返しは今まで通り。
// 1.11.2: パーツのつなぎ目（「/」）の間を 0.06秒 → 0.35秒 に（実機で、ほぼ無間隔で続けて聞こえて違和感があったため）。
//        前後の無音は今まで通り詰めたうえで入れるので、間は PART_GAP どおりの長さになる。フェーズ内の全パーツ間が対象。
// 1.11.1: 先読みを「いま居る区間から先」だけにした（途中駅から起動した時、それより前の駅名パーツは作らない）。
//        それまでは、いまの区間から先を作り終えると、手前の区間まで一周して作っていた（起動直後は先頭の駅から全部）。
//        開始位置は、起動時に時刻（GPSが使えれば開始ボタンを押した時のGPS）から判定した区間。GPSの補正などで手前に戻った時だけ、
//        その分を後から足す（それまでは端末の音声で代用）。
// 1.11.0: アナウンスの作り方を「文を丸ごと生成」から「パーツを生成して、再生時に順番につなぐ」方式に変更（suntras式・ユーザー要望）。
//        フェーズごとの区切り（/がパーツの境目、□は駅名）: 出発後「次は/□/停車」、ブレーキ「停車/停車」、停止位置直前「n両/停車」、
//        停止位置付近の繰り返し「n両/n両」（両数未設定の時は「停車」で代用）。
//        同じパーツ（「次は」「停車」「n両」・駅名）は1回だけ生成して全フェーズで使い回す（生成・キャッシュ・デコードもパーツ単位）。
//        先読み・開始画面の読み込みもパーツ単位。再生はAudioContextの時刻で隙間なく予約するので、バックグラウンドでも途切れにくい。
//        パーツ前後の無音は自動で詰める。パーツが1つでも用意できない時だけ、従来どおり端末の音声で文全体を読む。
// 1.10.1: 1.10.0 で小窓に入れなくなった不具合の修正（InvalidStateError: video element is not ready / play: AbortError）。
//        原因: 小窓ボタンを押した時に、動画の srcObject を音声トラック付きに差し替えていた → 動画が読み込み直しになって準備が崩れた。
//        修正: 音声トラックは「動画を準備する時（ナビ開始時）」に、最初から入れておく。小窓ボタンでは srcObject を一切触らず、
//        ミュートを外すだけ（再生は止まっている時だけ呼ぶ）。小窓の動画の準備ができていなければ、小窓に入る前に少し待つ。
// 1.10.0: 小窓（PiP）でホームに戻る・他アプリに切り替えると無音になる問題の対策（実機報告）。原因は、音を出していた AudioContext と
//        端末の音声が、Safariがバックグラウンドに行くとiOSに止められること（小窓の動画は無音だったので、音の保護になっていなかった）。
//        対策: 合成音声を MediaStreamDestination 経由で小窓の動画の音声トラックに流し、小窓の動画の音として鳴らす（動画は小窓中は
//        ミュート解除）。ごく小さい無音も流し続けて音声トラックを生かす。小窓の間だけこの経路を使い、普通の時は今まで通り。
//        iOSの「再生中のメディア」にも出す（mediaSession）。止められた時は戻り次第 resume。端末の音声（読み上げ）は
//        バックグラウンドでは鳴らせないので、小窓の間は合成音声（読み込み済み）が必須。
// 1.9.0: 開始フローを変更（ユーザーの要望）。列車を選ぶと、いきなりナビ画面ではなく、まず音声サーバーのURLを入れる画面を出す。
//        「音声を読み込んで開始」→ その列車で使うアナウンス文を全部、先に生成＋デコードしてから（進み具合を表示）、ナビ画面に進む。
//        「URLを入れずに開始」→ その回は端末の音声だけ（保存済みURLは消さない）。
//        小窓（PiP）で音が出なかった対策も兼ねる: 開始のタップで AudioContext を起こし、全音声をデコード済みにしておくことで、
//        再生の瞬間にキャッシュ読みやデコードを挟まないようにした。小窓に切り替える時も AudioContext の resume を試みる。
//        ※2026-11-28、claude.aiにログインできないため Muse が実装（ユーザーがファイル編集を許可）。後日 claudeくんへファイルごと共有する。
// trainnavi.js v1.8.2
// 1.8.2: 号車設定（1.8.0）で後ろの号車（例: 7両目）にしていると、駅に停車中に「次は○○」を連呼する不具合の修正。
//        原因は「駅を出たか」の判定に号車オフセットを足していたこと。停車確定の判定（駅座標から200m以内）と重なる範囲ができ、
//        停車中も「出発した」と誤判定→停車に再確定（発声済みフラグが消える）→また誤判定…を繰り返していた。
//        出発の判定は停車確定と同じ実距離（駅座標から200m超）に統一した。次駅までの距離 D へのオフセット（本来の目的）はそのまま。
//        ※2026-11-28、claude.aiにログインできなかったため Muse が暫定修正。後日 claudeくんへファイルごと共有する。
// trainnavi.js v1.8.1
// 1.8.1: 画面の左下に出ていた黒い枠（小窓用の video 要素）を、見えないようにした。小窓の機能はそのまま使える。
//        display:none / visibility:hidden にすると、iPhone等で小窓にできなくなったり映像が止まることがあるため、大きさ・位置・描画はそのままで、透明（opacity:0）にして、タップも通す（pointer-events:none）。
// trainnavi.js v1.8.0
// 1.8.0: 「⚙ 設定」に「乗っている号車（前から何両目）」を追加（localStorage tuts4_navi_carpos、既定1両目）。位置の判定を（号車−1）×20mだけ前へずらし、
//        常に自分が先頭にいる扱いにする（1両目+0m／2両目+20m／3両目+40m）。GPSの判定（次の停車駅までの距離 D、駅を出たかの判定）に反映。時刻だけの判定・デバッグ走行は変えない。
// trainnavi.js v1.7.0
// 1.7.0: 背景（小窓・ホーム画面・他アプリ表示中）でアナウンスが端末の音声に落ちるのを直した。
//        ①列車を選んだ時点で、その列車の全駅ぶんのアナウンス文を先に生成してキャッシュを温める（これまでは4区間先まで）。
//          生成は近い順。AudioContext が無い（まだタップされていない）間もキャッシュ保存だけ先に進める。生成のタイムアウトは10→25秒（先行生成は急がないため）。
//        ②再生時、デコード済みが無くてもキャッシュ（Cache Storage）に音声があれば、それを読んで合成音声で再生する。
//          AudioContext が止まっていたら resume を最大1.5秒待つ。それでも鳴らせない／キャッシュにも無い時だけ端末の音声。
// trainnavi.js v1.6.0
// 1.6.0: アナウンス音声を、外部の合成音声API（Colab等）に接続できるようにした。ベースURLは Train Navi 画面の「⚙ 音声設定」で入力し、localStorage（tuts4_navi_ttsurl）に保存する。空なら従来どおり speechSynthesis だけ。
//        設定がある時だけ: 開いた瞬間に GET /health（待たない）→200で音声OK。4分おきに /health（非表示の間は止める）。アナウンス文は POST /tts {"text"} → audio/wav で生成し、Cache Storage（キー＝文のハッシュ）に保存。
//        先頭3駅分（以後は再生位置の数駅先まで）を裏で先行生成（同時1本・不要になった要求は破棄）。API未準備・エラー・10秒タイムアウト・生成が間に合わない時は、その回だけ speechSynthesis で言う（先行生成は続ける）。
//        再生は AudioContext（最初のタップで resume）。
// 1.5.0: ダイヤ一覧の「両数」から、両数を自動で設定する（列車詳細から渡される entry.cars。無い時は今まで通り、手で入れた値）。タップで手動変更もできる
// 1.4.0: ④「n両、n両」の開始を速度検知型に変更。駅の手前200m以内で、速度が25km/h以下になり、かつ③（ホーム進入の「n両、停車。」）を言い終えたら始める（一度始めたら停車まで続ける）。速度が取れない時は従来どおり45mで開始
// 1.3.1: iPhoneで小窓にできなかったのを修正（動画を先に用意してボタンを押した直後に小窓を要求／iPhone独自方式を先に試す／失敗した理由を表示）
// 1.3.0: ピクチャ・イン・ピクチャ（📺 小窓）を追加。画面をcanvasに描いてvideoにして小窓表示するので、他のアプリを開いても小さく出したままにできる。停止制動の位置を駅の500m手前に固定
// 1.2.0: 家でデバッグできるように「🛠 デバッグ」を追加（GPSなしのシミュレーション：自動走行／倍速／駅間スライダー／速度指定／駅の前後移動／判定の数値表示）
// Train Navi表示：運転台のモニター風の画面（列車種別／次駅／列車番号／両数）を出し、
// GPSで現在位置を判定して、合成音声（女声）で停車駅ごとに4回注意喚起する。
//   ① 発車直後          ：種別＋次駅を表示、「次は、○○、停車。」
//   ② 停止制動の開始位置：「停車」を赤白点滅、「停車、停車、停車。」
//   ③ 入駅（ホーム端）  ：「N両」を表示、「N両、停車。N両、停車。」
//   ④ ホーム中間付近    ：速度が25km/h以下になったら「N両」を表示、「N両、N両。」を停車まで繰り返す
// GPSが取れない間（地下など）は、ダイヤの時刻で代わりに判定する。
// timetable.js の ttTrainDetailRegistry / ttToSec / escapeHtmlTT / ttNormStation を共用する。
(function () {
  "use strict";
  const CAR_KEY = "tuts4_navi_cars";
  const CARPOS_KEY = "tuts4_navi_carpos"; // 乗っている号車（前から何両目）
  const CAR_LEN = 20;                     // 1両の長さ（m）
  const getCarPos = () => { const v = parseInt(lsGet(CARPOS_KEY, "1"), 10); return isFinite(v) && v >= 1 ? Math.min(v, 30) : 1; };
  const carOffset = () => (getCarPos() - 1) * CAR_LEN; // 判定位置を前へずらす量（m）
  const VOICE_KEY = "tuts4_navi_voice";
  const TTS_KEY = "tuts4_navi_ttsurl";
  const TTS_DEFAULT_URL = "https://desktop-cts1ihv.tail6b4aa7.ts.net"; // 初期値（保存済みの値が無い時だけ）
  const POINTS_URL = "https://tuts4-gen.osakasubwaymetro.workers.dev/navi-points.json"; // 地点トリガー音声（運営登録）
  const nv = { stops: null, ev: null, timer: null, voiceOn: true, cars: "", spoken: new Set(), audio: null, lastPhase: "", flash: false, flashTimer: null, watchId: null, pos: null, speed: 0, fixAt: 0, acc: 9999, seg: null, src: "time", sim: { on: false, run: false, k: 0, mode: "stop", D: 0, v: 0, dwell: 0, mult: 1, t: 0, kmh: 72, timer: null }, speaking: false, lastMid: 0, midK: -1, spokenAnything: false, token: 0, setup: false, ttsOff: false, preloadAbort: false, zeroSince: 0, stopMinV: null, points: [], pointArmed: new Set(), pointPending: [], pointAudio: new Map(), gpsWasFresh: false, pointTimer: null, pointLoading: false, pointSeen: new Set(), pointFresh: new Set(), pointsLoaded: false, pointSig: "", pointSpeaking: false, pointSrc: null, pointTok: 0, cond: null, condWanted: false };

  function esc(s) { return typeof escapeHtmlTT === "function" ? escapeHtmlTT(s) : String(s || ""); }
  function lsGet(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  // ---------- DOM（初回に作る） ----------
  function ensureDom() {
    if (document.getElementById("tnOverlay")) return;
    const css = document.createElement("style");
    css.textContent = `
      #tnOverlay { display:none; position:fixed; inset:0; z-index:10002; background:#000; color:#fff;
        font-family:"Hiragino Sans","Meiryo",sans-serif; user-select:none; -webkit-user-select:none; }
      #tnOverlay.show { display:flex; }
      #tnOverlay .tn-main { flex:1; display:flex; min-width:0; }
      #tnOverlay .tn-left { flex:1; display:flex; flex-direction:column; min-width:0; }
      #tnOverlay .tn-type { flex:1; background:#000; display:flex; align-items:center; justify-content:center;
        font-weight:bold; font-size:min(18vw,26vh); line-height:1; white-space:nowrap; position:relative; overflow:hidden; }
      #tnOverlay .tn-bound { position:absolute; left:10px; bottom:6px; font-size:min(4vw,6vh); font-weight:normal; color:#bbb; }
      #tnOverlay .tn-next { flex:1; background:#fff; color:#000; display:flex; align-items:center; justify-content:center;
        font-weight:bold; font-size:min(15vw,22vh); line-height:1.05; text-align:center; position:relative; padding:0 8px; overflow:hidden; }
      #tnOverlay .tn-next small { position:absolute; left:10px; top:4px; font-size:min(3.6vw,5.5vh); font-weight:normal; color:#555; }
      #tnOverlay .tn-next .tn-km { position:absolute; right:10px; bottom:4px; font-size:min(3.6vw,5.5vh); font-weight:normal; color:#555; font-variant-numeric:tabular-nums; }
      #tnOverlay .tn-next.fit { font-size:min(10vw,16vh); }
      #tnOverlay .tn-num { width:30%; background:#ffec1a; color:#000; display:flex; flex-direction:column; align-items:center;
        justify-content:space-around; padding:6px 0; }
      #tnOverlay .tn-num .no { font-size:min(6vw,9vh); }
      #tnOverlay .tn-num .cars { font-size:min(22vw,38vh); font-weight:bold; line-height:1; cursor:pointer; }
      #tnOverlay .tn-num .cars small { font-size:.28em; }
      #tnOverlay .tn-side { width:92px; background:#cfcfcf; display:flex; flex-direction:column; gap:8px; padding:8px; }
      #tnOverlay .tn-side button { border:none; border-radius:6px; color:#fff; font-weight:bold; font-size:14px; padding:12px 2px; cursor:pointer; }
      #tnOverlay .tn-clock { color:#333; font-size:13px; text-align:center; font-variant-numeric:tabular-nums; }
      #tnOverlay .b-voice { background:#5b8fd6; } #tnOverlay .b-voice.off { background:#888; } #tnOverlay .b-voice.wait { background:#d6a05b; font-size:11px; line-height:1.3; } #tnOverlay .b-cfg { background:#6b6b8a; font-size:12px; }
      #tnTtsCfg { display:none; position:absolute; inset:0; z-index:5; background:rgba(0,0,0,.82); align-items:center; justify-content:center; padding:16px; }
      #tnTtsCfg.show { display:flex; } #tnTtsCfg .box { background:#222; border:1px solid #666; border-radius:12px; padding:16px; width:min(460px,100%); color:#fff; font-size:14px; }
      #tnTtsCfg input { width:100%; box-sizing:border-box; padding:10px; border-radius:6px; border:1px solid #888; background:#111; color:#fff; font-size:14px; margin:8px 0; }
      #tnTtsCfg .row { display:flex; gap:8px; flex-wrap:wrap; } #tnTtsCfg button { flex:1; padding:10px; border:none; border-radius:6px; color:#fff; font-weight:bold; background:#5b8fd6; cursor:pointer; } #tnTtsCfg button.sub { background:#666; }
      #tnTtsCfg .st { font-size:12px; color:#bbb; margin-top:8px; white-space:pre-wrap; }
      #tnStart { display:none; position:absolute; inset:0; z-index:6; background:rgba(0,0,0,.92); align-items:center; justify-content:center; padding:16px; }
      #tnStart.show { display:flex; }
      #tnStart .box { background:#1c1c22; border:1px solid #666; border-radius:12px; padding:18px; width:min(480px,100%); color:#fff; font-size:14px; max-height:92%; overflow:auto; }
      #tnStart .ttl { font-size:20px; font-weight:bold; }
      #tnStart .sub { font-size:13px; color:#ccc; margin-top:4px; }
      #tnStart label { display:block; margin-top:14px; font-weight:bold; }
      #tnStart input { width:100%; box-sizing:border-box; padding:10px; border-radius:6px; border:1px solid #888; background:#111; color:#fff; font-size:14px; margin:8px 0; }
      #tnStart .note { font-size:12px; color:#bbb; white-space:pre-wrap; }
      #tnStart .row { display:flex; gap:8px; margin-top:10px; }
      #tnStart button { flex:1; padding:12px; border:none; border-radius:6px; color:#fff; font-weight:bold; background:#5b8fd6; cursor:pointer; font-size:14px; }
      #tnStart button.sub { background:#666; }
      #tnStart .bar { height:14px; background:#333; border-radius:7px; overflow:hidden; margin:12px 0 6px; }
      #tnStart .bar i { display:block; height:100%; width:0; background:#5b8fd6; transition:width .2s; }
      #tnOverlay .tn-gpsmsg { color:#333; font-size:11px; text-align:center; line-height:1.3; }
      #tnOverlay .tn-led { display:flex; justify-content:center; gap:6px; padding:4px 0; background:#000; }
      #tnOverlay .tn-led i { width:22px; height:8px; background:#5a2a2a; display:block; }
      #tnOverlay .tn-led.blink i { background:#e60012; animation:tnled .5s steps(1) infinite; }
      #tnOverlay .tn-led.blink i:nth-child(even) { animation-delay:.25s; }
      #tnOverlay .b-dbg { background:#6a4c93; }
      #tnDbg { display:none; position:absolute; left:0; right:92px; bottom:0; background:rgba(20,20,30,.93); color:#eee; font-size:12px; padding:8px 10px; z-index:2; max-height:62%; overflow:auto; }
      #tnDbg.show { display:block; }
      #tnDbg .row { display:flex; flex-wrap:wrap; align-items:center; gap:6px; margin:4px 0; }
      #tnDbg button { border:none; border-radius:5px; background:#4a5a8a; color:#fff; padding:6px 9px; font-size:12px; cursor:pointer; }
      #tnDbg button.on { background:#2e9d4a; }
      #tnDbg input[type=range] { flex:1; min-width:120px; }
      #tnDbg .info { font-family:monospace; color:#9fe29f; white-space:pre-wrap; }
      @keyframes tnled { 50% { background:#5a2a2a; } }
      #tnOverlay .b-close { background:#c0392b; }
      #tnOverlay .b-cond { background:#8a5a2b; } #tnOverlay .b-cond.on { background:#c0392b; }
      /* 車掌モード（1.16.0）: JR西日本タブレット放送 TrainAnnounce 再現動画の画面 */
      #tnCond { display:none; flex:1; min-width:0; min-height:0; background:#11141d; color:#fff; }
      #tnOverlay.cond .tn-main { display:none; }
      #tnOverlay.cond #tnCond { display:block; }
      #tnCond .ta-main { position:relative; height:100%; display:flex; flex-direction:column; overflow:hidden;
        font-family:"Hiragino Sans","Meiryo",sans-serif; }
      #tnCond button { font-family:inherit; cursor:pointer; }
      /* 一覧画面（黒地） */
      #tnCond .ta-dark { background:#11141d; color:#fff; }
      #tnCond .ta-head { padding:6px 10px 4px; }
      #tnCond .ta-head1 { display:flex; align-items:center; gap:10px; }
      #tnCond .ta-trainsel { background:#2a3040; color:#cfe3ff; border:none; border-radius:4px;
        font-size:12px; font-weight:bold; padding:4px 10px; white-space:nowrap; }
      #tnCond .ta-train { flex:1; text-align:center; font-size:clamp(14px,2.6vw,22px); font-weight:bold; white-space:nowrap; overflow:hidden; }
      #tnCond .ta-head2 { display:flex; align-items:flex-end; gap:14px; margin-top:2px; }
      #tnCond .ta-hgroup { display:flex; flex-direction:column; align-items:center; gap:1px; }
      #tnCond .ta-hgroup .lbl { font-size:10px; color:#ddd; }
      #tnCond .ta-hgroup.right { margin-left:auto; }
      #tnCond .ta-seg { display:flex; border:1px solid #888; border-radius:3px; overflow:hidden; }
      #tnCond .ta-seg button { border:none; background:transparent; color:#fff; font-size:12px; padding:3px 12px; }
      #tnCond .ta-seg button.on { background:#d9043d; font-weight:bold; }
      #tnCond .ta-langs { display:flex; gap:4px; }
      #tnCond .ta-langs button { border:1px solid #888; border-radius:3px; background:transparent; color:#ddd; font-size:11px; padding:3px 8px; }
      #tnCond .ta-langs button.on { background:#d9043d; border-color:#d9043d; color:#fff; font-weight:bold; }
      #tnCond .ta-list { flex:1; min-height:0; overflow-y:auto; overflow-x:hidden; position:relative; scrollbar-width:thin; }
      #tnCond .ta-list-inner { position:relative; }
      #tnCond .ta-vline { position:absolute; left:11%; top:0; bottom:0; width:5px; margin-left:-2px; background:#2440e6; z-index:1; }
      #tnCond .ta-stbar { position:relative; background:#2440e6; color:#fff; font-weight:bold;
        font-size:clamp(13px,2.2vw,19px); padding:3px 10px 3px 14%; line-height:1.25; }
      #tnCond .ta-stbar .dot { position:absolute; left:11%; top:50%; width:13px; height:13px; margin:-6px 0 0 -6px;
        border-radius:50%; background:#e60033; z-index:2; }
      #tnCond .ta-scene { position:relative; display:flex; align-items:center; gap:8px; width:100%; box-sizing:border-box;
        border:none; text-align:left; color:#fff; font-weight:bold; font-size:clamp(14px,2.5vw,21px);
        padding:10px 10px 10px 14%; cursor:pointer; }
      #tnCond .ta-scene.arr { background:#e07b39; }
      #tnCond .ta-scene.pre, #tnCond .ta-scene.post { background:#d97aa8; }
      #tnCond .ta-scene.next { background:#e60033; }
      #tnCond .ta-scene.done { background:#aebfd0; color:#eef3f8; }
      #tnCond .ta-scene .nm { flex:1; min-width:0; white-space:nowrap; overflow:hidden; text-shadow:1px 1px 0 rgba(0,0,0,.25); }
      #tnCond .ta-door { display:flex; border:1px solid rgba(255,255,255,.85); border-radius:3px; overflow:hidden; flex:none; }
      #tnCond .ta-door button { border:none; background:transparent; color:#fff; font-size:clamp(10px,1.7vw,14px); padding:4px 10px; }
      #tnCond .ta-door button.on { background:#bfe9f7; color:#335; font-weight:bold; }
      #tnCond .ta-auto { font-size:clamp(10px,1.7vw,14px); font-weight:normal; flex:none; }
      #tnCond .ta-foot { padding:8px 10px 10px; display:flex; flex-direction:column; gap:8px; }
      #tnCond .ta-foot-row { display:flex; align-items:center; gap:10px; }
      #tnCond .ta-foot .lbl { font-size:clamp(12px,2vw,17px); white-space:nowrap; }
      #tnCond .ta-prebtn { float:right; border:1px solid rgba(255,255,255,.85); border-radius:3px; background:transparent; color:#fff; font-size:11px; padding:2px 10px; }
      #tnCond .ta-presel { display:flex; flex-wrap:wrap; gap:6px; }
      #tnCond .ta-presel button { border:1px solid #888; border-radius:3px; background:#f4f9fc; color:#333; font-size:13px; padding:6px 12px; }
      #tnCond .ta-presel button.on { background:#d9043d; border-color:#d9043d; color:#fff; font-weight:bold; }
      #tnCond .ta-transfer { display:flex; border:1px solid #888; border-radius:3px; overflow:hidden; }
      #tnCond .ta-transfer button { border:none; background:transparent; color:#fff; font-size:clamp(12px,2vw,17px); padding:6px 26px; }
      #tnCond .ta-transfer button.on { background:#bfe9f7; color:#335; font-weight:bold; }
      #tnCond .ta-spotbtn { margin-left:auto; background:#e600c8; color:#fff; border:none; border-radius:3px;
        font-size:clamp(13px,2.2vw,19px); font-weight:bold; padding:9px 34px; }
      #tnCond .ta-endbtn, #tnCond .ta-volbtn { background:#6f8aa5; color:#fff; border:none; border-radius:3px;
        font-size:clamp(12px,2vw,17px); padding:10px 30px; }
      #tnCond .ta-volbtn { margin-left:auto; }
      #tnCond .ta-vol { flex:1; text-align:center; font-size:clamp(12px,2vw,17px); }
      /* 再生画面（薄青地） */
      #tnCond .ta-light { background:#e8f2f8; color:#222; }
      #tnCond .ta-play { flex:1; min-height:0; overflow-y:auto; padding:8px 18px; box-sizing:border-box; }
      #tnCond .ta-play-head { position:relative; text-align:center; }
      #tnCond .ta-close { position:absolute; left:0; top:0; border:none; background:transparent; color:#335;
        font-size:13px; padding:2px 4px; }
      #tnCond .ta-title { font-weight:bold; font-size:clamp(15px,2.6vw,22px); }
      #tnCond .ta-langlbl { text-align:left; font-size:11px; color:#444; margin-top:2px; }
      #tnCond .ta-bars { display:flex; gap:6px; justify-content:center; margin-top:-12px; }
      #tnCond .ta-bars i { width:64px; height:14px; background:#e67e5a; display:block; }
      #tnCond .ta-script { margin:14px 4px 8px; font-size:clamp(13px,2.2vw,19px); line-height:1.7; min-height:3.4em; }
      #tnCond .ta-script .en { color:#334; }
      #tnCond .ta-script .langrow { white-space:pre-wrap; border-radius:6px; padding:2px 8px; margin:2px -8px; }
      #tnCond .ta-script .langrow.now { opacity:1; background:#fff; box-shadow:inset 0 0 0 2px #e67e5a; font-weight:bold; }
      #tnCond .ta-script .langrow .lbl { color:#b25b00; font-size:.82em; margin-right:.5em; }
      #tnCond .ta-time { text-align:center; font-size:clamp(13px,2.2vw,19px); margin:18px 0 8px; font-variant-numeric:tabular-nums; }
      #tnCond .ta-pause-row { display:flex; justify-content:center; gap:56px; }
      #tnCond .ta-pause-wrap { text-align:center; font-size:12px; color:#333; }
      #tnCond .ta-pause { display:flex; flex-direction:column; align-items:center; gap:2px; margin-top:3px;
        background:#f4f9fc; border:1px solid #7a8aa0; border-radius:6px; color:#2244aa;
        font-size:12px; padding:8px 20px; min-width:92px; }
      #tnCond .ta-pause .ic { font-size:20px; font-weight:bold; line-height:1; }
      #tnCond .ta-pause.repeat-on { background:#ffe3f7; border-color:#e600c8; color:#a0008a; }
      #tnCond .ta-optrow { display:flex; align-items:center; gap:14px; margin:20px 4px 0; flex-wrap:wrap; }
      #tnCond .ta-optrow .lbl { font-size:clamp(12px,2vw,17px); min-width:9.5em; }
      #tnCond .ta-door2 { display:flex; border:1px solid #888; border-radius:3px; overflow:hidden; }
      #tnCond .ta-door2 button { border:none; background:#f4f9fc; color:#333; font-size:clamp(12px,2vw,17px); padding:7px 30px; }
      #tnCond .ta-door2 button.on { background:#d9043d; color:#fff; font-weight:bold; }
      #tnCond .ta-langs2 { display:flex; gap:6px; }
      #tnCond .ta-langs2 button { border:1px solid #888; border-radius:3px; background:#f4f9fc; color:#333; font-size:13px; padding:5px 16px; }
      #tnCond .ta-langs2 button.on { background:#d9043d; border-color:#d9043d; color:#fff; font-weight:bold; }
      #tnCond .ta-added { background:#f7fbfd; border:1px solid #d5e2ec; margin:10px 4px 0; padding:8px 12px; }
      #tnCond .ta-add { border:none; background:transparent; color:#224; font-size:clamp(13px,2.2vw,18px); padding:4px 0; }
      #tnCond .ta-add .plus { color:#2e9d4a; font-weight:bold; margin-right:8px; }
      #tnCond .ta-added-item { display:flex; align-items:center; font-size:clamp(12px,2vw,17px); padding:5px 0; }
      #tnCond .ta-added-item .nm { flex:1; }
      #tnCond .ta-del { border:1px solid #e0a0b8; background:#fdeef4; color:#c04; border-radius:3px; font-size:11px; padding:2px 10px; }
      #tnCond .ta-transfer2 { display:flex; border:1px solid #888; border-radius:3px; overflow:hidden; }
      #tnCond .ta-transfer2 button { border:none; background:#f4f9fc; color:#333; font-size:clamp(12px,2vw,17px); padding:7px 34px; }
      #tnCond .ta-transfer2 button.on { background:#d9043d; color:#fff; font-weight:bold; }
      #tnCond .ta-play-foot { display:flex; align-items:center; gap:10px; padding:10px 14px 14px; }
      #tnCond .ta-stop { background:#eaff00; color:#222; border:none; border-radius:3px;
        font-size:clamp(14px,2.4vw,20px); font-weight:bold; padding:12px 64px; }
      #tnCond .ta-volchange { margin-left:auto; background:#5a6570; color:#fff; border:none; border-radius:3px;
        font-size:clamp(12px,2vw,17px); padding:12px 40px; }
      /* スポット放送選択（マゼンタ） */
      #tnCond .ta-overlay { position:absolute; inset:0; background:rgba(10,14,24,.55); z-index:3;
        display:flex; align-items:flex-start; justify-content:center; padding-top:9%; box-sizing:border-box; }
      #tnCond .ta-panel { width:min(88%,760px); max-height:82%; display:flex; flex-direction:column;
        background:#141824; border:2px solid #e600c8; border-radius:4px; padding:10px 12px; box-sizing:border-box; }
      #tnCond .ta-panel h3 { margin:0 0 8px; color:#fff; font-size:clamp(13px,2.2vw,18px); }
      #tnCond .ta-tabs { display:flex; gap:6px; margin-bottom:8px; }
      #tnCond .ta-tabs button { flex:1; border:1px solid #556; background:#2a3040; color:#cfe3ff;
        font-size:13px; padding:6px 0; border-radius:3px; }
      #tnCond .ta-tabs button.on { background:#46506a; color:#fff; font-weight:bold; }
      #tnCond .ta-spotlist { overflow-y:auto; display:flex; flex-direction:column; gap:6px; }
      #tnCond .ta-spotitem { background:#e600c8; color:#fff; border:1px solid #ffb3f2; border-radius:3px;
        text-align:left; font-size:clamp(13px,2.2vw,18px); font-weight:bold; padding:11px 14px; }
      #tnCond .ta-spotitem:disabled { opacity:.45; }
      /* 音量・輝度 */
      #tnCond .ta-volpanel { width:min(88%,420px); background:#1c2230; border:1px solid #667; border-radius:6px;
        padding:16px; color:#fff; box-sizing:border-box; }
      #tnCond .ta-volpanel h3 { margin:0 0 12px; font-size:17px; }
      #tnCond .ta-volpanel .row { display:flex; align-items:center; gap:12px; margin:10px 0; font-size:15px; }
      #tnCond .ta-volpanel .row .lbl { min-width:4.5em; }
      #tnCond .ta-volpanel button { border:none; border-radius:4px; background:#46506a; color:#fff;
        font-size:16px; padding:7px 18px; }
      #tnCond .ta-volpanel input[type=range] { flex:1; }
      #tnCond .ta-volpanel .close { width:100%; margin-top:10px; background:#6f8aa5; }
      #tnOverlay .b-pip { background:#1e8a8a; }
      #tnOverlay .tn-stop-card { color:#000; }
      #tnOverlay.brake .tn-type { background:#e60012; color:#fff; }
      #tnOverlay.brake.flash .tn-type { background:#fff; color:#e60012; }
      #tnOverlay.brake .tn-next, #tnOverlay.platform .tn-next { display:none; }
      #tnOverlay.platform .tn-type { background:#fff; color:#1a237e; font-size:min(30vw,44vh); }
      @media (orientation:portrait){ #tnOverlay .tn-main { flex-direction:column; } #tnOverlay .tn-num { width:auto; height:30%; flex-direction:row; }
        #tnOverlay .tn-type { font-size:min(26vw,16vh);} #tnOverlay .tn-next { font-size:min(18vw,12vh);} #tnOverlay .tn-num .cars{font-size:min(24vw,20vh);}
        #tnOverlay { flex-direction:column; } #tnOverlay .tn-side { width:auto; flex-direction:row; align-items:center; } #tnOverlay .tn-side button { flex:1; } }
    `;
    document.head.appendChild(css);
    const d = document.createElement("div");
    d.id = "tnOverlay";
    d.innerHTML = `
      <div class="tn-main">
        <div class="tn-left">
          <div class="tn-type" id="tnType"><span id="tnTypeTxt">普通</span><span class="tn-bound" id="tnBound"></span></div>
          <div class="tn-next" id="tnNext"><small id="tnNextLbl">次は</small><span id="tnNextTxt"></span><span class="tn-km" id="tnNextKm"></span></div>
          <div class="tn-led" id="tnLed"><i></i><i></i><i></i><i></i><i></i><i></i></div>
        </div>
        <div class="tn-num">
          <div class="no" id="tnNo"></div>
          <div class="cars" id="tnCars" title="タップで両数を設定"></div>
        </div>
      </div>
      <div id="tnCond"></div>
      <div class="tn-side">
        <button type="button" class="b-voice" id="tnVoiceBtn">🔊 音声</button>
        <button type="button" class="b-cond" id="tnCondBtn">🎤 車掌</button>
        <button type="button" class="b-cfg" id="tnCfgBtn">⚙ 設定</button>
        <div class="tn-gpsmsg" id="tnGpsMsg"></div>
        <button type="button" class="b-dbg" id="tnDbgBtn">🛠 デバッグ</button>
        <div class="tn-clock" id="tnClock"></div>
        <button type="button" class="b-pip" id="tnPipBtn">📺 小窓</button>
        <button type="button" class="b-close" id="tnCloseBtn">閉じる</button>
      </div>`;
    document.body.appendChild(d);
    document.getElementById("tnVoiceBtn").onclick = () => { nv.voiceOn = !nv.voiceOn; lsSet(VOICE_KEY, nv.voiceOn ? "1" : "0"); renderBtns(); if (!nv.voiceOn) { cancelSpeech(); stopPointSpeech(); if (nv.cond) nv.cond.paused = true; } else unlockAudio(); };
    document.getElementById("tnCloseBtn").onclick = closeNavi;
    document.getElementById("tnCondBtn").onclick = () => setConductor(!nv.cond.on);
    document.getElementById("tnCond").addEventListener("click", condClick);
    // 音声API設定
    const cfg = document.createElement("div");
    cfg.id = "tnTtsCfg";
    cfg.innerHTML = `<div class="box"><b>乗っている号車</b>
      <div style="font-size:12px;color:#bbb;margin-top:4px">前から何両目か。位置の判定を（号車−1）×20mだけ前へずらして、いつも自分が先頭にいる扱いにします（1両目＝ずらさない）。</div>
      <div class="row" style="align-items:center;gap:6px"><input id="tnCarPos" type="number" inputmode="numeric" min="1" max="30" step="1" style="width:5em"> 両目 <span id="tnCarPosSt" style="font-size:12px;color:#bbb"></span></div>
      <hr style="border:0;border-top:1px solid #444;margin:10px 0">
      <b>音声APIの設定</b>
      <div style="font-size:12px;color:#bbb;margin-top:4px">合成音声APIのベースURL（例: https://xxxx.trycloudflare.com）。空にすると、端末の音声（speechSynthesis）だけで案内します。</div>
      <input id="tnTtsUrl" type="url" inputmode="url" placeholder="https://..." autocomplete="off">
      <div class="row"><button id="tnTtsSave">保存</button><button id="tnTtsClear" class="sub">空にして無効化</button><button id="tnTtsClose" class="sub">閉じる</button></div>
      <div class="st" id="tnTtsSt"></div></div>`;
    d.appendChild(cfg);
    const carPosSt = () => { const e = document.getElementById("tnCarPosSt"); if (e) e.textContent = `（判定を ${carOffset()}m 前へ）`; };
    document.getElementById("tnCarPos").onchange = e => {
      let v = parseInt(e.target.value, 10); if (!isFinite(v) || v < 1) v = 1; v = Math.min(v, 30);
      e.target.value = v; lsSet(CARPOS_KEY, String(v)); carPosSt();
    };
    document.getElementById("tnCfgBtn").onclick = () => { document.getElementById("tnCarPos").value = getCarPos(); carPosSt(); document.getElementById("tnTtsUrl").value = tts.base; ttsCfgStatus(); cfg.classList.add("show"); };
    document.getElementById("tnTtsClose").onclick = () => cfg.classList.remove("show");
    document.getElementById("tnTtsSave").onclick = () => {
      const u = ttsNormUrl(document.getElementById("tnTtsUrl").value);
      if (document.getElementById("tnTtsUrl").value.trim() && !u) { document.getElementById("tnTtsSt").textContent = "http:// か https:// で始まるURLを入れてください"; return; }
      ttsSetBase(u); cfg.classList.remove("show");
    };
    document.getElementById("tnTtsClear").onclick = () => { ttsSetBase(""); document.getElementById("tnTtsUrl").value = ""; cfg.classList.remove("show"); };
    // 開始画面（URL入力→音声読み込み→ナビ画面）1.9.0
    const st = document.createElement("div");
    st.id = "tnStart";
    st.innerHTML = `<div class="box">
      <div class="ttl">Train Navi</div>
      <div class="sub" id="tnStartInfo"></div>
      <div id="tnStartPhaseUrl">
        <label>音声サーバーのURL</label>
        <input id="tnStartUrl" type="url" inputmode="url" placeholder="https://....trycloudflare.com" autocomplete="off">
        <div class="note" id="tnStartNote"></div>
        <div class="row"><button id="tnStartGo">音声を読み込んで開始</button></div>
        <div class="row"><button id="tnStartSkip" class="sub">URLを入れずに開始（端末の音声）</button></div>
      </div>
      <div id="tnStartPhaseLoad" style="display:none">
        <div id="tnLoadMsg" style="margin-top:12px;font-weight:bold">音声を読み込んでいます…</div>
        <div class="bar"><i id="tnLoadBar"></i></div>
        <div class="note" id="tnLoadSub"></div>
        <div class="row"><button id="tnLoadSkip" class="sub">読み込みを待たずに開始</button><button id="tnStartClose" class="sub">やめる</button></div>
      </div>
    </div>`;
    d.appendChild(st);
    document.getElementById("tnStartGo").onclick = () => {
      unlockAudio();
      const raw = document.getElementById("tnStartUrl").value;
      const u = ttsNormUrl(raw);
      if (raw.trim() && !u) { document.getElementById("tnStartNote").textContent = "http:// か https:// で始まるURLを入れてください"; return; }
      if (!u) { enterNavi(); return; }
      nv.ttsOff = false;
      ttsSetBase(u);
      startLoad();
    };
    document.getElementById("tnStartSkip").onclick = () => { unlockAudio(); nv.ttsOff = true; enterNavi(); };
    document.getElementById("tnLoadSkip").onclick = () => { nv.preloadAbort = true; enterNavi(); };
    document.getElementById("tnStartClose").onclick = () => { nv.preloadAbort = true; closeNavi(); };
    document.getElementById("tnPipBtn").onclick = togglePip;
    // デバッグパネル
    const dbg = document.createElement("div");
    dbg.id = "tnDbg";
    dbg.innerHTML = `
      <div class="row"><b>🛠 シミュレーション（GPSなし）</b><button id="dbgOn">OFF</button></div>
      <div class="row"><button id="dbgPlay">▶ 自動走行</button><button id="dbgPrev">◀ 前の駅間</button><button id="dbgNext">次の駅間 ▶</button>
        <span>倍速</span><button data-m="1" class="mu on">×1</button><button data-m="3" class="mu">×3</button><button data-m="8" class="mu">×8</button></div>
      <div class="row"><span id="dbgSegLbl"></span></div>
      <div class="row"><span>次の駅まで</span><input type="range" id="dbgD" min="0" max="1500" step="5" value="1500"><span id="dbgDv">1500m</span></div>
      <div class="row"><span>速度</span><input type="range" id="dbgV" min="0" max="130" step="5" value="72"><span id="dbgVv">72km/h</span></div>
      <div class="row"><button id="dbgReloadPoints">🔄 地点音声を再読込</button><span>登録したての地点をすぐ反映（15秒ごとに自動でも再読込）</span></div>
      <div class="row info" id="dbgInfo"></div>`;
    d.appendChild(dbg);
    document.getElementById("tnDbgBtn").onclick = () => dbg.classList.toggle("show");
    document.getElementById("dbgOn").onclick = () => simSetOn(!nv.sim.on);
    document.getElementById("dbgPlay").onclick = () => { if (!nv.sim.on) simSetOn(true); nv.sim.run = !nv.sim.run; simUi(); };
    document.getElementById("dbgPrev").onclick = () => simJump(-1);
    document.getElementById("dbgNext").onclick = () => simJump(1);
    dbg.querySelectorAll(".mu").forEach(b => b.onclick = () => { nv.sim.mult = Number(b.dataset.m); simUi(); });
    document.getElementById("dbgD").oninput = e => { if (!nv.sim.on) simSetOn(true); nv.sim.run = false; nv.sim.mode = "run"; nv.sim.D = Number(e.target.value); nv.sim.v = nv.sim.kmh / 3.6; nv.sim.t = nv.sim.D > nv.sim.L - 400 ? 5 : 60; simUi(); tick(); };
    document.getElementById("dbgV").oninput = e => { nv.sim.kmh = Number(e.target.value); nv.sim.v = nv.sim.kmh / 3.6; simUi(); tick(); };
    document.getElementById("dbgReloadPoints").onclick = () => { loadPoints(nv.token, true); };
    document.addEventListener("visibilitychange", () => { // 登録画面のタブから戻ったら即座に読み直す（1.14.7）
      if (!document.hidden && nv.stops) loadPoints(nv.token);
    });
    document.getElementById("tnCars").onclick = () => {
      const v = prompt("編成両数を入力（数字のみ。空欄で未設定）", nv.cars || "");
      if (v === null) return;
      nv.cars = String(v).replace(/[^0-9]/g, "").slice(0, 2);
      lsSet(CAR_KEY, nv.cars);
      renderCars();
    };
  }
  // ---------- 車掌モード（1.16.0） ----------
  // JR西日本タブレット放送 TrainAnnounce 再現動画の画面。
  // 一覧（黒地）→ 放送場面タップ → 再生画面（薄青地）。スポット放送は
  // マゼンタの一覧から選び、基本放送へ最大2つ追加するか、そのまま再生する。
  // スポット放送。tab は下の4カテゴリ（1.16.17）。
  const COND_SPOT_TABS = [["arrdep", "到着・発車"], ["train", "列車案内"],
    ["conn", "接続案内等"], ["aware", "啓発案内等"]];
  const condSpotTab = t => COND_SPOT_TABS.some(([k]) => k === t) ? t : "arrdep";
  // 内蔵スポットは名前とカテゴリだけ（内蔵文は削除済み。1.16.21）。
  // 会社別スポット（condConfig、navi_conductor.html で会社ごとに追加）が
  // 同じ id であればそちらが優先される。登録音声が無いスポットは
  // 選択一覧に出さず、鳴らさない。
  const COND_SPOTS = [
    { id: "left",    tab: "arrdep", name: "左扉開案内" },
    { id: "right",   tab: "arrdep", name: "右扉開案内" },
    { id: "manual",  tab: "arrdep", name: "ドアの手動扱い" },
    { id: "semiDep", tab: "arrdep", name: "半自動ドア発車" },
    { id: "step",    tab: "arrdep", name: "段差注意喚起" },
    { id: "semiOpen",tab: "arrdep", name: "半自動扉開案内" },
    { id: "transfer",tab: "conn",  name: "乗り換え案内" },
    { id: "delay",   tab: "train",  name: "遅延案内" },
    { id: "crowd",   tab: "aware",  name: "混雑案内" },
  ];
  const COND_LANGS = [["ja", "日本語"], ["en", "英語"], ["zh", "中国語"], ["ko", "韓国語"]];
  function condInit() {
    return { on: false, screen: "list", sel: null, spotSel: null, spotFrom: "main", spotTab: "arrdep",
      method: "manual", transfer: true, autoArmed: new Set(), autoFired: new Set(), autoPending: null, langs: { ja: true, en: true, zh: false, ko: false },
      // 追加スポット放送専用（1.16.8、基本放送と分離）。未追加の間は全言語OFFが
      // デフォルトで、初めてスポットを追加したら日本語と英語がONになる（1.16.9）。
      // 手で言語ボタンを触ったら spotLangTouched を立て、自動ONはしない。
      spotLangs: { ja: false, en: false, zh: false, ko: false }, spotLangTouched: false,
      doors: {}, added: {}, transfers: {}, pre: {}, restored: false,
      // 扉開の前回設定（1.16.28）。場面ごとに未設定の場面の初期値。
      // 端末全体で保持し、列車ごとの保存にも含める
      doorDefault: ["left", "right", "none"].includes(lsGet("tuts4_cond_door_default", ""))
        ? lsGet("tuts4_cond_door_default", "") : null,
      done: new Set(), volume: 5, bright: 1, volOpen: false,
      playing: false, paused: false, repeat: false, elapsed: 0, total: 0, timer: null,
      src: null, tok: 0, loading: false, nowLang: null, nowText: "", nowSegs: null,
      sig: "", scenesFor: null, scenesPointSig: null, scenes: null, curIdx: -1 };
  }
  nv.cond = condInit();
  // 放送場面の一覧。駅ごとに 到着前（オレンジ）→ 駅バー（青）→ 発車後（ピンク）。
  // 登録音声（地点放送）が割り当てられた場面だけを出す（1.16.16）。
  // 内蔵音声（合成文読み上げ）しかない場面（始発駅の発車前、地点放送の
  // ない区間の発車後・到着前、区間に1個だけの時の発車後など）は出さない。
  // 駅バーは全駅分を従来どおり出す。
  function condScenes() {
    if (nv.cond.scenesFor === nv.ev && nv.cond.scenesPointSig === nv.pointSig && nv.cond.scenes)
      return nv.cond.scenes;
    const scenes = [], items = [];
    (nv.ev || []).forEach((e, k) => {
      const arr = { id: "arr:" + k, kind: "arr", k, name: e.name, label: e.name + "到着前" };
      if (condPointForScene(arr)) { scenes.push(arr); items.push({ scene: arr }); }
      items.push({ station: e.name, k });
      if (k < nv.ev.length - 1) {
        const pre = { id: "pre:" + k, kind: "pre", k, name: e.name, label: e.name + "発車前" };
        if (condPreSelection(pre)) { scenes.push(pre); items.push({ scene: pre }); }
        const post = { id: "post:" + k, kind: "post", k, name: e.name, label: e.name + "発車後" };
        if (condPointForScene(post)) { scenes.push(post); items.push({ scene: post }); }
      }
    });
    nv.cond.scenesFor = nv.ev;
    nv.cond.scenesPointSig = nv.pointSig;
    nv.cond.scenes = { scenes, items };
    return nv.cond.scenes;
  }
  function condSceneById(id) {
    const found = condScenes().scenes.find(x => x.id === id);
    if (found) return found;
    const m = /^(arr|post|pre):(\d+)$/.exec(id || ""); // 未設定の発車前も設定画面を開ける
    if (m && nv.ev && nv.ev[Number(m[2])]) {
      const k = Number(m[2]);
      const suffix = m[1] === "arr" ? "到着前" : m[1] === "pre" ? "発車前" : "発車後";
      return { id, kind: m[1], k, name: nv.ev[k].name, label: nv.ev[k].name + suffix };
    }
    return null;
  }
  // ---------- 車掌設定の端末保存（1.16.22） ----------
  // キーは会社＋路線＋列車番号。直通で番号が変わる場合に備え、始発駅＋
  // 始発時刻＋種別＋行先のパターンキーにも保存し、番号キーに無ければ
  // そちらから復元する。場面は駅名＋種別（arr/post/pre）で同定するので、
  // 停車駅の増減や順序変更があっても駅ごとに引き継げる。
  const COND_CFG_PREFIX = "tuts4_cond_cfg_v1:";
  function condCfgKeys() {
    if (!nv.meta || !nv.ev || !nv.ev.length) return [];
    const m = nv.meta, first = nv.ev[0], last = nv.ev[nv.ev.length - 1];
    const keys = [];
    if (m.number) keys.push(COND_CFG_PREFIX + [m.company, m.route, m.number].join("|"));
    keys.push(COND_CFG_PREFIX + [m.company, m.route, "pat", first.name, first.d, m.type, m.bound || last.name].join("|"));
    return keys;
  }
  const condSceneKey = scene => scene.kind + ":" + scene.name;
  function condSceneIdForKey(key, hintK) {
    const m = /^(arr|post|pre):(.+)$/.exec(key || "");
    if (!m || !nv.ev) return null;
    if (typeof hintK === "number" && nv.ev[hintK] && nv.ev[hintK].name === m[2]) return m[1] + ":" + hintK;
    const k = nv.ev.findIndex(e => e.name === m[2]);
    return k >= 0 ? m[1] + ":" + k : null;
  }
  function condSaveSettings() {
    const keys = condCfgKeys();
    if (!keys.length || !nv.cond) return;
    const byScene = obj => {
      const out = {};
      for (const [id, v] of Object.entries(obj || {})) {
        const sc = condSceneById(id);
        if (sc && v != null && (!Array.isArray(v) || v.length)) out[condSceneKey(sc)] = { k: sc.k, v };
      }
      return out;
    };
    const data = { v: 1, method: nv.cond.method, langs: nv.cond.langs, spotLangs: nv.cond.spotLangs,
      spotLangTouched: nv.cond.spotLangTouched, transfer: nv.cond.transfer,
      doors: byScene(nv.cond.doors), doorDefault: nv.cond.doorDefault || null,
      added: byScene(nv.cond.added),
      transfers: byScene(nv.cond.transfers), pre: nv.cond.pre || {} };
    const text = JSON.stringify(data);
    keys.forEach(k => lsSet(k, text));
    nv.cond.restored = true;
  }
  function condRestoreSettings() {
    if (!nv.cond) return;
    let data = null;
    for (const k of condCfgKeys()) {
      try { const t = lsGet(k, ""); if (t) { data = JSON.parse(t); break; } } catch (e) {}
    }
    if (!data || data.v !== 1) { nv.cond.restored = false; return; }
    const langs = o => { const r = {}; COND_LANGS.forEach(([l]) => r[l] = !!(o && o[l])); return r; };
    if (data.method === "auto" || data.method === "manual") nv.cond.method = data.method;
    if (data.langs) nv.cond.langs = langs(data.langs);
    if (data.spotLangs) nv.cond.spotLangs = langs(data.spotLangs);
    nv.cond.spotLangTouched = !!data.spotLangTouched;
    if (typeof data.transfer === "boolean") nv.cond.transfer = data.transfer;
    const apply = (src, dst) => {
      for (const [key, ent] of Object.entries(src || {})) {
        const id = condSceneIdForKey(key, ent && ent.k);
        if (id) dst[id] = ent.v;
      }
    };
    apply(data.doors, nv.cond.doors);
    if (["left", "right", "none"].includes(data.doorDefault))
      nv.cond.doorDefault = data.doorDefault;
    apply(data.added, nv.cond.added);
    apply(data.transfers, nv.cond.transfers);
    if (data.pre && typeof data.pre === "object") nv.cond.pre = data.pre;
    nv.cond.restored = true;
  }
  // 駅ごとの発車前放送の選択。地点放送はその区間に適用できるものだけ
  // （会社・路線・区間・方向・種別・行先条件は地点放送の既存判定どおり。
  // nv.points は読み込み時にその条件で絞り込み済み）。会社別スポットは
  // 登録音声があるものだけ。条件に合わなくなった選択は適用しない。
  function condPreCandidates(scene) {
    return { points: condSegmentPoints(scene.k),
             stopPoints: condStopPoints(scene.k),
             spots: condAllSpots().filter(condSpotHasAudio) };
  }
  function condPreSelection(scene) {
    if (!scene || scene.kind !== "pre" || !nv.cond) return null;
    // 停車中放送（手前駅＝次駅）は登録自体がその駅の発車前割当（1.16.25）。
    // 端末側で手動選択した発車前放送より優先する。
    const stopPoints = condStopPoints(scene.k);
    if (stopPoints.length) return { type: "stop", points: stopPoints, point: stopPoints[0] };
    const sel = (nv.cond.pre || {})[scene.name];
    if (!sel) return null;
    if (sel.type === "point") {
      const p = condSegmentPoints(scene.k).find(x => String(x.id) === String(sel.id));
      return p ? { type: "point", point: p } : null;
    }
    if (sel.type === "spot") {
      const sp = condSpotById(sel.id);
      return sp && condSpotHasAudio(sp) ? { type: "spot", spot: sp } : null;
    }
    return null;
  }
  // ---------- 車掌放送の音源＝地点放送（1.16.3） ----------
  // nv.points は読み込み時に会社・路線・区間・種別／行先条件で自列車用に絞り込み済み。
  // ここでは区間ごとに remainM の大きい順（手前＝先に通過する地点から）に並べる。
  function pointEffectiveRemainM(p, k) {
    if (typeof p.remainM === "number" && isFinite(p.remainM)) return p.remainM;
    const b = nv.ev && nv.ev[k + 1];
    if (b && b.c && isFinite(p.lat) && isFinite(p.lon)) return dist({ lat: p.lat, lon: p.lon }, b.c);
    return null;
  }
  function condSegmentPoints(k) {
    if (!nv.ev || k < 0 || k + 1 >= nv.ev.length) return [];
    return (nv.points || [])
      .filter(p => !isStopPoint(p) && pointSegIndex(p) === k && pointCondOk(p, k))
      .sort((a, b) => (pointEffectiveRemainM(b, k) ?? -1) - (pointEffectiveRemainM(a, k) ?? -1));
  }
  // 停車中放送（1.16.25）: 手前駅と次駅が同じ駅名のポイント。
  function isStopPoint(p) {
    return !!(p && p.fromStation && p.toStation &&
      normName(p.fromStation) === normName(p.toStation));
  }
  function pointStationIndex(p) {
    if (!nv.ev || !p) return -1;
    return nv.ev.findIndex(e => normName(e.name) === normName(p.fromStation));
  }
  function condStopPoints(k) {
    if (!nv.ev || k < 0 || k >= nv.ev.length) return [];
    return (nv.points || [])
      .filter(p => isStopPoint(p) && pointStationIndex(p) === k && pointCondOk(p, k))
      .sort((a, b) => {
        const ra = typeof a.remainM === "number" && isFinite(a.remainM) ? a.remainM : -1;
        const rb = typeof b.remainM === "number" && isFinite(b.remainM) ? b.remainM : -1;
        return rb - ra;
      });
  }
  // 場面に割り当てる地点放送。発車後（post:k）は区間 k の手前、到着前（arr:k）は
  // 区間 k-1 の後方。区間に1個だけなら到着前のみ。割り当てが無い場面は
  // 一覧自体に出さない（1.16.16。内蔵音声のみの場面は非表示）。
  // 3個以上は手前1個＋後方1個だけ割り当て、中間分は地点で自動再生のまま。
  function condPointForScene(scene) {
    if (scene && scene.kind === "pre") {
      const sel = condPreSelection(scene);
      return sel && (sel.type === "point" || sel.type === "stop") ? sel.point : null;
    }
    if (!scene || (scene.kind !== "post" && scene.kind !== "arr")) return null;
    const k = scene.kind === "post" ? scene.k : scene.k - 1;
    const pts = condSegmentPoints(k);
    if (!pts.length) return null;
    const assigned = pts.length === 1 ? (scene.kind === "arr" ? pts[0] : null)
      : scene.kind === "post" ? pts[0] : pts[pts.length - 1];
    // 発車前に選んだ地点放送は発車前へ移した扱いで、発車後／到着前には出さない
    const preSel = nv.ev[k] ? condPreSelection({ kind: "pre", k, name: nv.ev[k].name }) : null;
    if (assigned && preSel && preSel.type === "point" &&
        String(preSel.point.id) === String(assigned.id)) return null;
    return assigned;
  }
  // 車掌放送に割り当て済みの地点（区間つきキー）。車掌モード中は地点で自動再生しない。
  function condAssignedPointKeys() {
    const keys = new Set();
    if (!nv.ev) return keys;
    for (let k = 0; k + 1 < nv.ev.length; k++) {
      const pts = condSegmentPoints(k);
      if (pts.length === 1) keys.add("point:" + pts[0].id + ":" + k);
      else if (pts.length >= 2) {
        keys.add("point:" + pts[0].id + ":" + k);
        keys.add("point:" + pts[pts.length - 1].id + ":" + k);
      }
      const preSel = condPreSelection({ kind: "pre", k, name: nv.ev[k].name });
      if (preSel && preSel.type === "point") keys.add("point:" + preSel.point.id + ":" + k);
      condStopPoints(k).forEach(p => keys.add("point:" + p.id + ":" + k));
    }
    return keys;
  }
  // 自列車に適用できる地点放送が1個もなければ車掌ボタン自体を出さない（1.16.3）。
  function condHasPoints() { return (nv.points || []).length > 0; }
  function updateCondBtn() {
    const b = document.getElementById("tnCondBtn");
    if (b) b.style.display = condHasPoints() ? "" : "none";
    if (!condHasPoints() && nv.cond && nv.cond.on) setConductor(false);
  }
  // 現在位置から「次の放送」の場面番号を決める（赤い行）。
  function condAutoIdx(loc, phase) {
    const { scenes } = condScenes();
    if (!scenes.length) return -1;
    const find = id => {
      const i = scenes.findIndex(x => x.id === id);
      if (i >= 0) return i;
      // 非表示場面（内蔵音声のみ。1.16.16）を指す場合は、その位置以降で
      // 最初の表示場面を指す。後ろに表示場面が無ければ最後の表示場面。
      // 位置の順序は 到着前(k) → 発車前(始発のみ) → 発車後(k) → 到着前(k+1)。
      const rank = (kind, k) => kind === "arr" ? k * 10 : kind === "pre" ? k * 10 + 1 : k * 10 + 2;
      const m = /^(arr|pre|post):(\d+)$/.exec(id);
      if (m) {
        const target = rank(m[1], Number(m[2]));
        const j = scenes.findIndex(x => rank(x.kind, x.k) >= target);
        if (j >= 0) return j;
        return scenes.length - 1;
      }
      return 0;
    };
    if (!loc) return 0;
    const last = nv.ev.length - 1;
    if (loc.kind === "wait") return Math.max(0, find("arr:0"));
    if (loc.kind === "stop") {
      if (loc.k >= last) return Math.max(0, find("arr:" + last));
      return Math.max(0, find("pre:" + loc.k));
    }
    if (phase === "brake" || phase === "pfend" || phase === "mid")
      return Math.max(0, find("arr:" + Math.min(loc.k + 1, last)));
    return Math.max(0, find("post:" + loc.k));
  }
  function condCurrentIdx(loc, phase) {
    const { scenes } = condScenes();
    let i = condAutoIdx(loc, phase);
    while (i < scenes.length - 1 && nv.cond.done.has(scenes[i].id)) i++;
    return i;
  }
  function condDoor(scene) {
    if (nv.cond.doors[scene.id]) return nv.cond.doors[scene.id];
    // 地点ごとの扉が開く側（1.16.29。3.ポイントの内容で設定）。
    // 場面ごとの切替が最優先で、次にこの地点の設定。
    const pt = condPointForScene(scene);
    if (pt && (pt.doorSide === "left" || pt.doorSide === "right")) return pt.doorSide;
    if (scene.kind === "pre") {
      const stop = condStopPoints(scene.k).find(x => x.doorSide === "left" || x.doorSide === "right");
      if (stop) return stop.doorSide;
    }
    // 未設定の場面は保存済みの初期デフォルトを使う（1.16.28／1.16.30）。
    // 場面別切替ではこのデフォルト自体を変更しないため、他場面は動かない。
    // デフォルトが無ければ会社別設定の扉左右（到着場面のみ。旧データ）、
    // それも無ければ「無し」
    if (["left", "right", "none"].includes(nv.cond.doorDefault))
      return nv.cond.doorDefault;
    if (scene.kind === "arr") {
      const cfg = condCfg();
      if (cfg && (cfg.doorSide === "left" || cfg.doorSide === "right"))
        return cfg.doorSide;
    }
    return "none";
  }
  // 乗換ありなしは駅（場面）ごと。未設定の場面は全体設定に従う（1.16.22）
  function condTransfer(scene) {
    if (scene && nv.cond.transfers && nv.cond.transfers[scene.id] != null)
      return !!nv.cond.transfers[scene.id];
    return !!nv.cond.transfer;
  }
  // ---------- 会社別設定（1.16.9） ----------
  // navi-points.json の condConfig.companies[会社] = { order, door, spots }。
  // order は再生順トークンの列（"ja"＝本編日本語、"transfer:ja"＝乗換日本語、
  // "door:ja"＝扉開扉方向案内日本語、"spot:ja"＝初期設定啓発日本語、…）。
  // 既定は JR西日本式（言語ごとに 本編→乗換→扉→啓発）。
  const COND_ORDER_DEFAULT = COND_LANGS.flatMap(([lang]) =>
    [lang, "transfer:" + lang, "door:" + lang, "spot:" + lang]);
  const condCap = lang => lang[0].toUpperCase() + lang.slice(1);
  function condCompany() { return (nv.meta && nv.meta.company) || ""; }
  function condCfg(company) {
    const all = nv.condConfig && nv.condConfig.companies;
    return (all && all[company || condCompany()]) || null;
  }
  function condCompanyCustoms(company) {
    const c = condCfg(company);
    return c && Array.isArray(c.customs) ? c.customs : [];
  }
  const condCustomTokenRe = /^custom:([^:]+):(ja|en|zh|ko)$/;
  function condOrder(company) {
    const c = condCfg(company);
    const customs = condCompanyCustoms(company);
    let o = c && Array.isArray(c.order) ? c.order.filter(t =>
      COND_ORDER_DEFAULT.includes(t) ||
      (condCustomTokenRe.test(t) &&
       customs.some(x => x.id === condCustomTokenRe.exec(t)[1]))) : [];
    o = [...new Set(o)];
    if (!o.some(t => COND_ORDER_DEFAULT.includes(t))) o = [...COND_ORDER_DEFAULT, ...o];
    // 音声のある会社任意音声で順序に無いものは末尾（管理ページと同じ。1.16.28）
    for (const cu of customs)
      for (const [lang] of COND_LANGS) {
        const token = "custom:" + cu.id + ":" + lang;
        if (cu.audio && cu.audio[lang] && !o.includes(token)) o.push(token);
      }
    return o;
  }
  function condCompanySpots(company) {
    const c = condCfg(company);
    return c && Array.isArray(c.spots) ? c.spots : [];
  }
  // 内蔵スポット＋会社別スポット（同じ id は会社別が優先）。
  // 左／右扉開案内は、会社別設定の扉パーツ（condConfig.door）を
  // スポット項目へ取り込む（1.16.13）。登録音声がある言語だけ鳴らし、
  // 未登録の言語は鳴らさない（内蔵文は削除済み。1.16.21）。
  function condAllSpots(company) {
    const cfg = condCfg(company);
    const doorSpot = sp => {
      const parts = cfg && cfg.door && cfg.door[sp.id];
      if (!parts) return sp;
      const audio = {}, texts = {};
      for (const [lang] of COND_LANGS) {
        const part = parts[lang];
        if (!part) continue;
        if (part.audioUrl) audio[lang] = part.audioUrl;
        if (part.text) texts[lang] = part.text;
      }
      return { ...sp, audio, texts };
    };
    const comp = condCompanySpots(company).map(sp => {
      const base = COND_SPOTS.find(x => x.id === sp.id);
      const withDoor = base && (sp.id === "left" || sp.id === "right") ? doorSpot(base) : null;
      return {
        id: sp.id, tab: condSpotTab(sp.tab),
        name: sp.name || sp.id, company: true,
        // 会社別スポットで未登録の言語は扉パーツで補う（文は表示用）
        audio: { ...(withDoor ? withDoor.audio : {}), ...(sp.audio || {}) },
        texts: { ...(withDoor ? withDoor.texts : {}), ...(sp.text || {}) },
      };
    });
    const ids = new Set(comp.map(sp => sp.id));
    return [...COND_SPOTS.filter(sp => !ids.has(sp.id))
      .map(sp => (sp.id === "left" || sp.id === "right") ? doorSpot(sp) : sp), ...comp];
  }
  function condSpotById(id, company) {
    return condAllSpots(company).find(sp => sp.id === id) || null;
  }
  function condSpotText(sp, lang) {
    if (!sp) return "";
    if (sp.texts) return sp.texts[lang] || "";
    return lang === "ja" ? (sp.text || "") : lang === "en" ? (sp.textEn || "") : "";
  }
  function condSpotAudio(sp, lang) {
    return (sp && sp.audio && sp.audio[lang]) || "";
  }
  // 登録音声が1言語でもあるか（無いスポットは一覧に出さない。1.16.21）
  function condSpotHasAudio(sp) {
    return COND_LANGS.some(([lang]) => condSpotAudio(sp, lang));
  }
  // スポット1件分を、指定した言語状態で鳴らす項目列にする。
  // 登録音声がある言語だけ鳴らす（内蔵文の読み上げはしない。1.16.21）。
  function condSpotItems(sp, langsState, kind) {
    const items = [];
    for (const [lang] of COND_LANGS) {
      if (!langsState[lang]) continue;
      const url = condSpotAudio(sp, lang), text = condSpotText(sp, lang);
      const displayText = condSpotText(sp, "ja") || sp.name; // 表示は日本語文（1.16.10）
      if (url) items.push({ url, from: null, to: null, lang, label: sp.name, text, displayText, kind, spotId: sp.id });
    }
    return items;
  }
  // 追加スポット放送の項目列（基本放送の後に順番に流す。1.16.9）
  function condAddedItems(scene, excludeIds) {
    const items = [];
    for (const id of nv.cond.added[scene.id] || []) {
      if (excludeIds && excludeIds.has(id)) continue;
      const sp = condSpotById(id);
      // 全言語分を計画に入れ、再生直前に spotLangs で判定する（1.16.12）。
      // 再生中に言語をONへ変えた場合も、未再生分から反映される。
      if (sp) items.push(...condSpotItems(sp,
        { ja: true, en: true, zh: true, ko: true }, "added").map(it => ({ ...it, sceneId: scene.id })));
    }
    return items;
  }
  // 再生直前の設定判定（1.16.12）。再生中のパーツ自体は止めず、
  // 次に来るパーツから現在の設定（乗換・扉・追加スポット言語）を反映する。
  function condItemAllowed(it) {
    if (it.kind === "transfer") return condTransfer(it.sceneId ? condSceneById(it.sceneId) : null);
    if (it.kind === "door") {
      const scene = it.sceneId ? condSceneById(it.sceneId) : null;
      return !!scene && condDoor(scene) === it.doorSide;
    }
    if (it.kind === "added") {
      if (!nv.cond.spotLangs[it.lang]) return false;
      return (nv.cond.added[it.sceneId] || []).includes(it.spotId);
    }
    return true;
  }
  // 未再生分（現在再生中を除く）のうち、現在の設定で鳴る分の見積もり。
  // 設定切替時の総時間増減に使う。
  function condSeqAllowedEstimate() {
    const seq = nv.cond.seq;
    if (!seq || seq.my !== nv.cond.tok) return null;
    return seq.items.slice(seq.index).filter(condItemAllowed)
      .reduce((sum, it) => sum + condItemsEstimate([it]), 0);
  }
  function condToggleWithTotal(apply) {
    const before = condSeqAllowedEstimate();
    apply();
    const after = condSeqAllowedEstimate();
    if (before !== null && after !== null && nv.cond.playing) {
      nv.cond.total = Math.max(Math.round(nv.cond.elapsed) + 1,
        nv.cond.total + Math.round(after - before));
      const t = document.getElementById("taTime");
      if (t) t.textContent = condFmtTime(nv.cond.elapsed) + " / " + condFmtTime(nv.cond.total);
    }
  }
  function condItemsEstimate(items) {
    return items.reduce((sum, it) => {
      if (it.url) {
        const buf = nv.pointBufs && nv.pointBufs.get(pointAudioUrl(it.url));
        return sum + (buf ? Math.max(1, condRange(buf, it.from, it.to).dur) : 8);
      }
      const len = (it.text || (it.tts || []).join("")).length;
      return sum + Math.max(2, len * 0.26 + (it.tts || []).length * PART_GAP);
    }, 0);
  }
  // 日本語文が無い時の表示ラベル（路線・区間・種別／行先条件）。1.16.11
  function condPointLabel(point) {
    const seg = isStopPoint(point) ? `${point.fromStation}（停車中）`
      : point.fromStation && point.toStation ? `${point.fromStation}→${point.toStation}` : "";
    const cond = [...(point.types || []), ...(point.bounds || []).map(b => b + "行き")].join("・");
    return [point.route, seg].filter(Boolean).join(" ") + (cond ? `（${cond}）` : "");
  }
  function condScript(scene, ignorePoint) {
    const point = ignorePoint ? null : condPointForScene(scene);
    if (!point && scene.kind === "pre" && !ignorePoint) {
      const sel = condPreSelection(scene);
      if (sel && sel.type === "spot") {
        const s = condSpotScript(sel.spot);
        s.spot = sel.spot;
        s.addedJa = condAddedItems(scene).filter(condItemAllowed).map(it => it.displayText || it.text).filter(Boolean);
        return s;
      }
      return { ja: [], en: [], addedJa: condAddedItems(scene).filter(condItemAllowed).map(it => it.displayText || it.text).filter(Boolean) };
    }
    if (point) { // 地点放送の音源を使う場面（1.16.3）。扉開・乗り換え・言語選択は基本放送に適用しない
      // 停車中放送が複数ある駅は、登録分を順に続けて再生する（1.16.25）
      const preSel = scene.kind === "pre" ? condPreSelection(scene) : null;
      const points = preSel && preSel.type === "stop" ? preSel.points : [point];
      const jaText = points.map(pt => pt.textJa || pt.text ||
        ((pt.parts || []).find(q => q.lang === "ja" && q.text) || {}).text || "").filter(Boolean).join(" ");
      const ja = jaText ? [jaText] : [];
      const addedJa = condAddedItems(scene).filter(condItemAllowed).map(it => it.displayText || it.text).filter(Boolean);
      // 表示は「日：日本語文」「英：日本語文」形式（1.16.10）。行は音声／
      // 区間がある言語だけ出し、文は全言語とも日本語文を使う
      const partAvail = lang => points.some(pt => (pt.parts || []).some(q =>
        (q.kind === "custom" && q.audio && q.audio[lang]) ||
        (q.lang === lang && (q.audioUrl || q.text || q.kind === "door" || q.kind === "spot"))));
      const custAvail = lang => !points.some(pt => Array.isArray(pt.parts) && pt.parts.length) &&
        condCompanyCustoms(point.company).some(c => c.audio && c.audio[lang]);
      const avail = { ja: points.some(pt => pt.audioUrl || pt.audioJaUrl || pt.textJa || pt.text) || partAvail("ja") || custAvail("ja"),
                      en: points.some(pt => pt.audioEnUrl || pt.enStartSec) || partAvail("en") || custAvail("en"),
                      zh: points.some(pt => pt.audioZhUrl || pt.zhStartSec) || partAvail("zh") || custAvail("zh"),
                      ko: points.some(pt => pt.audioKoUrl || pt.koStartSec) || partAvail("ko") || custAvail("ko") };
      const disp = jaText || condPointLabel(point);
      const texts = disp ? { ja: disp, en: disp, zh: disp, ko: disp } : null;
      return { ja, en: [], point, points, texts, avail, addedJa };
    }
    const type = (nv.meta && nv.meta.type) || "普通";
    const bound = (nv.meta && nv.meta.bound) || (nv.ev.length ? nv.ev[nv.ev.length - 1].name : "");
    const next = nv.ev[scene.k + 1] ? nv.ev[scene.k + 1].name : "";
    const ja = [], en = [];
    if (scene.kind === "arr") {
      ja.push(`まもなく、${scene.name}、${scene.name}です。`);
      en.push(`We will soon arrive at ${scene.name}.`);
      if (condTransfer(scene)) ja.push("お乗り換えのお客様は、ご注意ください。");
    } else if (scene.kind === "pre") {
      ja.push(`この電車は、${type}、${bound}行きです。`, "発車いたします。ご注意ください。");
      en.push(`This is the ${type} train bound for ${bound}.`);
    } else {
      if (scene.k === 0) ja.push(`この電車は、${type}、${bound}行きです。`);
      if (next) { ja.push(`次は、${next}、${next}です。`); en.push(`The next station is ${next}.`); }
    }
    const door = condDoor(scene);
    if (door === "left") ja.push("お出口は左側です。");
    if (door === "right") ja.push("お出口は右側です。");
    return { ja, en, addedJa: condAddedItems(scene).filter(condItemAllowed).map(it => it.displayText || it.text).filter(Boolean) };
  }
  function condSpotScript(spot) {
    const jaText = condSpotText(spot, "ja");
    const avail = {};
    for (const [lang] of COND_LANGS)
      avail[lang] = !!condSpotAudio(spot, lang);
    return { ja: [], en: [], addedJa: [],
             texts: jaText ? { ja: jaText, en: jaText, zh: jaText, ko: jaText } : null, avail };
  }
  // 合成文の基本放送だけ（追加スポットは基本放送の後に別途流す。1.16.9）
  function condParts(script) {
    const parts = [];
    if (nv.cond.langs.ja) script.ja.forEach(t => t.split(/(?<=。)/).filter(Boolean).forEach(x => parts.push(x)));
    if (nv.cond.langs.en) script.en.forEach(t => parts.push(t));
    if (!parts.length && script.ja.length) script.ja.forEach(t => parts.push(t));
    return parts;
  }
  function condEstimate(script, scene) {
    const jaLen = nv.cond.langs.ja ? script.ja.join("").length : 0;
    const enWords = nv.cond.langs.en ? script.en.join(" ").split(/\s+/).filter(Boolean).length : 0;
    let est = jaLen * 0.26 + enWords * 0.5 + condParts(script).length * PART_GAP;
    if (scene) est += condItemsEstimate(condAddedItems(scene).filter(condItemAllowed));
    else if (script.point) est += 30; // 地点音源の長さは読み込み後に実測へ置き換える
    return Math.max(6, Math.round(est));
  }
  function setConductor(on) {
    if (!nv.cond) nv.cond = condInit();
    nv.cond.on = !!on && condHasPoints(); // 地点放送が無ければ車掌モード自体を開かない（1.16.3）
    nv.cond.screen = "list"; nv.cond.sel = null; nv.cond.spotSel = null; nv.cond.volOpen = false;
    nv.cond.sig = ""; nv.cond.curIdx = -1;
    if (!nv.cond.on) { condStopPlayback(false); nv.cond.autoArmed.clear(); nv.cond.autoPending = null; }
    const ov = document.getElementById("tnOverlay");
    if (ov) ov.classList.toggle("cond", nv.cond.on);
    const b = document.getElementById("tnCondBtn");
    if (b) { b.classList.toggle("on", nv.cond.on); b.textContent = nv.cond.on ? "🎤 車掌ON" : "🎤 車掌"; b.style.display = condHasPoints() ? "" : "none"; }
    if (nv.cond.on) renderCond(nv.lastLoc, nv.lastPhase);
  }
  function condFmtTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    return String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0");
  }
  // target: "langs"＝基本放送（一覧画面）、"spotLangs"＝追加スポット（再生画面）。別状態（1.16.8）
  function condLangsHtml(target) {
    const state = target === "spotLangs" ? nv.cond.spotLangs : nv.cond.langs;
    const act = target === "spotLangs" ? "spotlang" : "lang";
    return COND_LANGS.map(([k, label]) =>
      `<button type="button" class="${state[k] ? "on" : ""}" data-act="${act}" data-v="${k}">${label}</button>`).join("");
  }
  function condDoorHtml(scene, cls) {
    const door = condDoor(scene);
    return [["left", "左扉開"], ["right", "右扉開"], ["none", "無し"]].map(([v, label]) =>
      `<button type="button" class="${door === v ? "on" : ""}" data-act="door" data-scene="${scene.id}" data-v="${v}">${label}</button>`).join("");
  }
  function condTransferHtml(cls, scene) {
    const on = scene ? condTransfer(scene) : !!nv.cond.transfer;
    const sc = scene ? ` data-scene="${scene.id}"` : "";
    return `<div class="${cls}">
      <button type="button" class="${!on ? "on" : ""}" data-act="transfer" data-v="0"${sc}>無し</button>
      <button type="button" class="${on ? "on" : ""}" data-act="transfer" data-v="1"${sc}>有り</button></div>`;
  }
  function condSpotOverlayHtml() {
    const added = nv.cond.sel ? (nv.cond.added[nv.cond.sel] || []) : [];
    const items = condAllSpots().filter(x => x.tab === nv.cond.spotTab && condSpotHasAudio(x)).map(sp => {
      const dis = nv.cond.spotFrom === "add" && (added.includes(sp.id) || added.length >= 2);
      return `<button type="button" class="ta-spotitem" data-act="spotpick" data-v="${sp.id}" ${dis ? "disabled" : ""}>${esc(sp.name)}</button>`;
    }).join("");
    return `<div class="ta-overlay" data-act="spotclose"><div class="ta-panel">
      <h3>スポット放送選択</h3>
      <div class="ta-tabs">
        ${COND_SPOT_TABS.map(([k, label]) =>
          `<button type="button" class="${nv.cond.spotTab === k ? "on" : ""}" data-act="spottab" data-v="${k}">${label}</button>`).join("")}
      </div>
      <div class="ta-spotlist">${items || `<div style="color:#fff;padding:8px">登録音声のあるスポット放送がありません</div>`}</div></div></div>`;
  }
  function condVolOverlayHtml() {
    if (!nv.cond.volOpen) return "";
    return `<div class="ta-overlay" data-act="volclose"><div class="ta-volpanel">
      <h3>音量・輝度</h3>
      <div class="row"><span class="lbl">音量</span>
        <button type="button" data-act="vol" data-v="-1">−</button>
        <span style="min-width:2em;text-align:center">${nv.cond.volume}</span>
        <button type="button" data-act="vol" data-v="1">＋</button></div>
      <div class="row"><span class="lbl">輝度</span>
        <input type="range" id="taBright" min="40" max="110" value="${Math.round(nv.cond.bright * 100)}"></div>
      <button type="button" class="close" data-act="volclosebtn">閉じる</button></div></div>`;
  }
  function condListHtml(loc, phase) {
    const { scenes, items } = condScenes();
    const cur = condCurrentIdx(loc, phase);
    const auto = condAutoIdx(loc, phase);
    const type = (nv.meta && nv.meta.type) || "普通";
    const bound = (nv.meta && nv.meta.bound) || (nv.ev.length ? nv.ev[nv.ev.length - 1].name : "");
    const num = (nv.meta && nv.meta.number) || "";
    const rows = items.map(it => {
      if (it.station) return `<div class="ta-stbar"><span class="dot"></span>${esc(it.station)}${it.k < nv.ev.length - 1 && condStopPoints(it.k).length ? `<button type="button" class="ta-prebtn" data-act="preopen" data-v="${it.k}">発車前</button>` : ""}</div>`;
      const sc = it.scene, idx = scenes.indexOf(sc);
      const cls = idx === cur ? "next" : (idx < auto || nv.cond.done.has(sc.id)) ? "done" : sc.kind;
      return `<div class="ta-scene ${cls}" data-act="scene" data-v="${sc.id}" ${idx === cur ? 'id="taCurRow"' : ""}>
        <span class="nm">${esc(sc.label)}</span>
        <span class="ta-door">${condDoorHtml(sc)}</span>
        <span class="ta-auto">自動</span></div>`;
    }).join("");
    return `<div class="ta-main ta-dark">
      <div class="ta-head">
        <div class="ta-head1">
          <button type="button" class="ta-trainsel" data-act="trainsel">乗務列車選択</button>
          <div class="ta-train">${esc([num, type + (bound ? "／" + bound : "")].filter(Boolean).join(" "))}</div>
        </div>
        <div class="ta-head2">
          <div class="ta-hgroup"><span class="lbl">放送方法</span>
            <div class="ta-seg">
              <button type="button" class="${nv.cond.method === "auto" ? "on" : ""}" data-act="method" data-v="auto">自動</button>
              <button type="button" class="${nv.cond.method === "manual" ? "on" : ""}" data-act="method" data-v="manual">手動</button>
            </div></div>
          <div class="ta-hgroup right"><span class="lbl">放送言語</span>
            <div class="ta-langs">${condLangsHtml()}</div></div>
        </div>
      </div>
      <div class="ta-list" id="taList"><div class="ta-list-inner"><div class="ta-vline"></div>${rows}</div></div>
      <div class="ta-foot">
        <div class="ta-foot-row"><span class="lbl">乗り換え案内</span>${condTransferHtml("ta-transfer")}
          <button type="button" class="ta-spotbtn" data-act="spotmain">スポット放送</button></div>
        <div class="ta-foot-row">
          <button type="button" class="ta-endbtn" data-act="end">乗務終了</button>
          <span class="ta-vol">音量：${nv.cond.volume}</span>
          <button type="button" class="ta-volbtn" data-act="volopen">音量・輝度</button></div>
      </div>
      ${nv.cond.screen === "spot" ? condSpotOverlayHtml() : ""}
      ${condVolOverlayHtml()}
    </div>`;
  }
  // 再生画面のテキストは、再生中の言語・内容の1行だけを出す（1.16.14）。
  // 次に再生される言語の行は出さない。
  function condLangShort(lang) {
    return { ja: "日", en: "英", zh: "中", ko: "韓" }[lang] || lang || "";
  }
  function condNowRowHtml(lang, text) {
    if (!lang || !text) return "";
    return `<div class="langrow now" data-lang="${lang}">${condLangShort(lang)}：${esc(text)}</div>`;
  }
  function condShowNow(lang, text, keepSegs) {
    if (!nv.cond) return;
    if (!keepSegs) nv.cond.nowSegs = null;
    nv.cond.nowLang = lang || null;
    nv.cond.nowText = text || "";
    const script = document.getElementById("taScript");
    if (script) script.innerHTML = condNowRowHtml(nv.cond.nowLang, nv.cond.nowText);
  }
  // 合成文（地点音源なし）の表示切り替え用。経過時間で日→英へ切り替える。
  function condSetNowSegs(segs) {
    nv.cond.nowSegs = segs && segs.length ? segs : null;
    if (nv.cond.nowSegs) condShowNow(segs[0].lang, segs[0].text, true);
  }
  function condSyntheticSegs(script) {
    const jaText = script.ja.join("");
    const enText = script.en.join(" ");
    const segs = [];
    if (nv.cond.langs.ja && jaText) {
      const parts = script.ja.flatMap(t => t.split(/(?<=。)/).filter(Boolean));
      segs.push({ lang: "ja", text: jaText,
                  dur: Math.max(2, jaText.length * 0.26 + parts.length * PART_GAP) });
    }
    if (nv.cond.langs.en && enText) {
      segs.push({ lang: "en", text: jaText || enText,
                  dur: Math.max(2, enText.split(/\s+/).filter(Boolean).length * 0.5 + PART_GAP) });
    }
    if (!segs.length && jaText) segs.push({ lang: "ja", text: jaText, dur: Math.max(2, jaText.length * 0.26) });
    return segs;
  }
  // 再生前・読み込み中は最初の1行だけ、再生中は現在項目の1行だけ（1.16.14）
  function condScriptNowHtml(script) {
    if (nv.cond.nowLang && nv.cond.nowText)
      return condNowRowHtml(nv.cond.nowLang, nv.cond.nowText);
    let rows = [];
    if (script.texts && COND_LANGS.some(([k]) => script.texts[k] && (!script.avail || script.avail[k]))) {
      rows = COND_LANGS.filter(([k]) => script.texts[k] && (!script.avail || script.avail[k]) &&
        (nv.cond.langs[k] || !COND_LANGS.some(([x]) => nv.cond.langs[x]) && k === "ja"))
        .map(([k]) => [k, script.texts[k]]);
    } else {
      if (nv.cond.langs.ja && script.ja.length) rows.push(["ja", script.ja.join("")]);
      if (nv.cond.langs.en && script.en.length)
        rows.push(["en", script.ja.join("") || script.en.join(" ")]);
      if (!rows.length && script.ja.length) rows.push(["ja", script.ja.join("")]);
      if (!rows.length && script.addedJa && script.addedJa.length)
        rows.push(["ja", script.addedJa.join(" / ")]);
    }
    const row = rows.find(([k]) => k === nv.cond.nowLang) || rows[0];
    return row ? condNowRowHtml(row[0], row[1]) : "";
  }
  function condPlayHtml() {
    const isSpot = nv.cond.screen === "spotplay";
    const scene = isSpot ? null : condSceneById(nv.cond.sel);
    const spot = isSpot ? condSpotById(nv.cond.spotSel) : null;
    if (!scene && !spot) return condListHtml(nv.lastLoc, nv.lastPhase);
    const script = spot ? condSpotScript(spot) : condScript(scene);
    const bars = COND_LANGS.filter(([k]) => nv.cond.langs[k]).map(() => "<i></i>").join("");
    const pauseBtn = `<div class="ta-pause-wrap">${isSpot ? "一回放送" : ""}
      <button type="button" class="ta-pause" data-act="pause">
        <span class="ic">${nv.cond.paused ? "▶" : "❚❚"}</span>${nv.cond.paused ? "再生" : "一時停止"}</button></div>`;
    const repeatBtn = isSpot ? `<div class="ta-pause-wrap">繰り返し放送
      <button type="button" class="ta-pause ${nv.cond.repeat ? "repeat-on" : ""}" data-act="repeat">
        <span class="ic">↻</span>再生</button></div>` : "";
    let opts = "";
    if (!isSpot) {
      const added = nv.cond.added[scene.id] || [];
      const addedItems = added.map(id => {
        const sp = condSpotById(id);
        return sp ? `<div class="ta-added-item"><span class="nm">${esc(sp.name)}</span>
          <button type="button" class="ta-del" data-act="delspot" data-v="${id}">削除</button></div>` : "";
      }).join("");
      let preSel = "";
      if (scene.kind === "pre") {
        const sel = (nv.cond.pre || {})[scene.name] || null;
        const cand = condPreCandidates(scene);
        const btn = (v, label, on) => `<button type="button" class="${on ? "on" : ""}" data-act="preset" data-v="${esc(v)}">${esc(label)}</button>`;
        if (cand.stopPoints.length) {
          // 停車中放送は管理ページ登録で割り当て済み（1.16.25）。ここでは選べない。
          preSel = `<div class="ta-optrow"><span class="lbl">発車前放送</span>
            <div class="ta-presel">${cand.stopPoints.map(pt =>
              `<button type="button" class="on" disabled>${esc(condPointLabel(pt) || pt.id)}</button>`).join("")}
            </div></div>`;
        } else {
          preSel = `<div class="ta-optrow"><span class="lbl">発車前放送</span>
            <div class="ta-presel">${btn("none", "なし", !sel)}
            ${cand.points.map(pt => btn("point:" + pt.id, condPointLabel(pt) || pt.id, !!sel && sel.type === "point" && String(sel.id) === String(pt.id))).join("")}
            ${cand.spots.map(sp => btn("spot:" + sp.id, sp.name, !!sel && sel.type === "spot" && String(sel.id) === String(sp.id))).join("")}
            </div></div>`;
        }
      }
      opts = preSel + `
      <div class="ta-optrow"><span class="lbl">扉開スポット放送</span>
        <div class="ta-door2">${condDoorHtml(scene)}</div></div>
      <div class="ta-optrow"><span class="lbl">追加するスポット放送</span>
        <div class="ta-langs2">${condLangsHtml("spotLangs")}</div></div>
      <div class="ta-added">
        <button type="button" class="ta-add" data-act="addspot"><span class="plus">＋</span>スポット放送を追加</button>
        ${addedItems}</div>
      <div class="ta-optrow"><span class="lbl">乗り換え案内</span>${condTransferHtml("ta-transfer2", scene)}</div>`;
    }
    return `<div class="ta-main ta-light">
      <div class="ta-play">
        <div class="ta-play-head">
          ${isSpot ? '<button type="button" class="ta-close" data-act="closeplay">閉じる</button>' : ""}
          <div class="ta-title">${esc(spot ? spot.name : scene.label)}</div>
          <div class="ta-langlbl">放送言語</div>
          <div class="ta-bars">${bars}</div>
        </div>
        <div class="ta-script" id="taScript">${condScriptNowHtml(script)}</div>
        <div class="ta-time" id="taTime">${condFmtTime(nv.cond.elapsed)} / ${condFmtTime(nv.cond.total)}</div>
        <div class="ta-pause-row">${pauseBtn}${repeatBtn}</div>
        ${opts}
      </div>
      <div class="ta-play-foot">
        <button type="button" class="ta-stop" data-act="stop">停止</button>
        <span class="ta-vol">音量：${nv.cond.volume}</span>
        <button type="button" class="ta-volchange" data-act="volopen">${isSpot ? "音量変更" : "音量・輝度"}</button>
      </div>
      ${nv.cond.screen === "spot" ? condSpotOverlayHtml() : ""}
      ${condVolOverlayHtml()}
    </div>`;
  }
  function renderCond(loc, phase) {
    if (!nv.cond || !nv.cond.on || !nv.ev || !nv.ev.length) return;
    const el = document.getElementById("tnCond");
    if (!el) return;
    el.style.filter = nv.cond.bright !== 1 ? `brightness(${nv.cond.bright})` : "";
    const cur = condCurrentIdx(loc, phase);
    const sig = JSON.stringify([nv.cond.screen, nv.cond.sel, nv.cond.spotSel, nv.cond.spotFrom, nv.cond.spotTab,
      nv.cond.method, nv.cond.transfer, nv.cond.transfers, nv.cond.pre, nv.cond.langs, nv.cond.spotLangs, nv.cond.doors, nv.cond.doorDefault, nv.cond.added, [...nv.cond.done],
      nv.cond.volume, nv.cond.volOpen, nv.cond.paused, nv.cond.repeat, cur, condAutoIdx(loc, phase), nv.ev.length, nv.pointSig, nv.cond.nowLang, nv.cond.nowText]);
    if (sig === nv.cond.sig) return;
    nv.cond.sig = sig;
    const prevScroll = (() => { const l = document.getElementById("taList"); return l ? l.scrollTop : null; })();
    el.innerHTML = (nv.cond.screen === "play" || nv.cond.screen === "spotplay" ||
      (nv.cond.screen === "spot" && nv.cond.spotFrom === "add")) ? condPlayHtml() : condListHtml(loc, phase);
    const bright = document.getElementById("taBright");
    if (bright) bright.oninput = e => { nv.cond.bright = Number(e.target.value) / 100; el.style.filter = `brightness(${nv.cond.bright})`; };
    const list = document.getElementById("taList");
    if (list) {
      if (nv.cond.curIdx !== cur) {
        nv.cond.curIdx = cur;
        const row = document.getElementById("taCurRow");
        if (row) list.scrollTop = Math.max(0, row.offsetTop - list.clientHeight * 0.35);
      } else if (prevScroll != null) list.scrollTop = prevScroll;
    }
  }
  // 区間音声（地点放送）の再生計画を会社別再生順で組み立てる（1.16.9）。
  // 言語ごとに 本編→乗換→扉開扉方向案内→初期設定啓発（既定順）。
  // 未登録のパーツは飛ばす。本編は言語別音声があれば優先し、無ければ
  // セット音声の言語開始フラグ区間、それも無ければ読み上げ文（日本語のみ）。
  function condPointPlan(scene, point) {
    const cfg = condCfg(point.company);
    // 地点ごとのパーツ構成（1.16.26）。parts がある地点は、その地点専用の
    // 順序で組み立てる（会社別再生順は使わない）。放送言語OFFの言語は
    // 飛ばし、乗換パーツは乗換有無、扉パーツは左右設定で再生直前に判定
    // する（左右両方を計画へ入れるのは従来と同じ）。
    if (Array.isArray(point.parts) && point.parts.length) {
      const build = langs => {
        const out = [];
        for (const q of point.parts) {
          if (!q) continue;
          if (q.kind === "custom") {
            // 任意音声：言語ごとに1パーツ（1.16.31）。そのパーツの
            // 言語だけこの位置で鳴る。旧形式（1パーツに4言語分）は
            // 従来どおり日英中韓の順にこの位置で展開する。
            const label = q.label || "音声";
            const audio = {};
            if (q.audio && typeof q.audio === "object")
              for (const [l] of COND_LANGS) if (q.audio[l]) audio[l] = q.audio[l];
            if (q.audioUrl && !audio[q.lang || "ja"]) audio[q.lang || "ja"] = q.audioUrl;
            const playLangs = Object.keys(audio).length > 1
              ? COND_LANGS : COND_LANGS.filter(([l]) => l === (q.lang || "ja"));
            let pushed = false;
            for (const [l] of playLangs) {
              if (!langs[l] || !audio[l]) continue;
              out.push({ url: audio[l], from: null, to: null, lang: l, label,
                         text: q.text || "", displayText: q.text || label,
                         kind: "main", sceneId: scene.id });
              pushed = true;
            }
            if (!pushed && langs.ja && q.text && (q.lang === "ja" || Object.keys(audio).length > 1))
              out.push({ tts: q.text.split(/(?<=。)/).filter(Boolean), lang: "ja", label,
                         text: q.text, displayText: q.text, kind: "main", sceneId: scene.id });
            continue;
          }
          if (!langs[q.lang]) continue;
          const label = q.label || ({ main: "本編", transfer: "乗換", door: "扉開案内", spot: "初期設定啓発", custom: "音声" })[q.kind] || "音声";
          // 表示は全言語とも日本語文（1.16.32）。英語パーツ自体に
          // 文が無いと「英：本編」になっていた。
          const jaTextOf = kind => {
            const jaPart = point.parts.find(x => x.kind === kind && x.lang === "ja" && x.text);
            if (jaPart) return jaPart.text;
            return kind === "transfer" ? (point.textTransferJa || "")
              : (point.textJa || point.text || "");
          };
          const displayText = (q.kind === "main" || q.kind === "transfer")
            ? (jaTextOf(q.kind) || q.text || label) : (q.text || label);
          if (q.kind === "door") {
            for (const side of ["left", "right"]) {
              const part = cfg && cfg.door && cfg.door[side] && cfg.door[side][q.lang];
              if (!part) continue;
              const jaPart = cfg.door[side].ja;
              const disp = (jaPart && jaPart.text) || displayText;
              if (part.audioUrl) out.push({ url: part.audioUrl, from: null, to: null, lang: q.lang, label, text: part.text || "", displayText: disp, kind: "door", doorSide: side, sceneId: scene.id });
              else if (part.text) out.push({ tts: part.text.split(/(?<=。)/).filter(Boolean), lang: q.lang, label, text: part.text, displayText: disp, kind: "door", doorSide: side, sceneId: scene.id });
            }
          } else if (q.kind === "spot") {
            const sp = condSpotById(q.spotId, point.company);
            if (!sp) continue;
            const url = condSpotAudio(sp, q.lang), text = condSpotText(sp, q.lang);
            if (url) out.push({ url, from: null, to: null, lang: q.lang, label: q.label || sp.name, text, displayText: condSpotText(sp, "ja") || sp.name, kind: "spot", sceneId: scene.id });
          } else if (q.audioUrl) {
            out.push({ url: q.audioUrl, from: q.fromSec || null, to: q.toSec || null, lang: q.lang, label, text: q.text || "", displayText,
                       kind: q.kind === "transfer" ? "transfer" : "main", sceneId: scene.id });
          } else if (q.text && (q.lang === "ja" || q.kind === "transfer")) {
            out.push({ tts: q.text.split(/(?<=。)/).filter(Boolean), lang: q.lang, label, text: q.text, displayText,
                       kind: q.kind === "transfer" ? "transfer" : "main", sceneId: scene.id });
          }
        }
        return out;
      };
      const items = build(nv.cond.langs);
      // 全言語OFF等で空なら日本語パーツだけ（従来のフォールバックと同じ考え方）
      return items.length ? items : build({ ja: true, en: false, zh: false, ko: false });
    }
    const flagOf = v => (typeof v === "number" && isFinite(v) && v > 0) ? v : null;
    const bounds = [{ lang: "ja", at: 0 },
      { lang: "en", at: flagOf(point.enStartSec) },
      { lang: "zh", at: flagOf(point.zhStartSec) },
      { lang: "ko", at: flagOf(point.koStartSec) }]
      .filter(b => b.at !== null).sort((a, b) => a.at - b.at);
    const segOfLang = lang => {
      if (!point.audioUrl) return null;
      if (bounds.length <= 1) return lang === "ja" ? { url: point.audioUrl, from: null, to: null } : null;
      const i = bounds.findIndex(b => b.lang === lang);
      if (i < 0) return null;
      return { url: point.audioUrl,
               from: bounds[i].at === 0 ? null : bounds[i].at,
               to: i + 1 < bounds.length ? bounds[i + 1].at : null };
    };
    const items = [];
    for (const token of condOrder(point.company)) {
      const cuM = condCustomTokenRe.exec(token);
      if (cuM) { // 会社任意音声（1.16.28）。音声のある言語だけ鳴る
        const lang = cuM[2];
        if (!nv.cond.langs[lang]) continue;
        const cu = condCompanyCustoms(point.company).find(x => x.id === cuM[1]);
        const url = cu && cu.audio && cu.audio[lang];
        if (url) items.push({ url, from: null, to: null, lang,
          label: cu.label || "任意音声", text: cu.text || "",
          displayText: cu.text || cu.label || "任意音声",
          kind: "main", sceneId: scene.id });
        continue;
      }
      const [kind, lang] = token.includes(":") ? token.split(":") : ["main", token];
      if (!nv.cond.langs[lang]) continue;
      const cap = condCap(lang);
      if (kind === "main") {
        const split = point["audio" + cap + "Url"];
        const text = point["text" + cap] || (lang === "ja" ? point.text || "" : "");
        const displayText = point.textJa || point.text || condPointLabel(point);
        if (split) items.push({ url: split, from: null, to: null, lang, label: "本編", text, displayText, kind: "main", sceneId: scene.id });
        else {
          const seg = segOfLang(lang);
          if (seg) items.push({ ...seg, lang, label: "本編", text, displayText, kind: "main", sceneId: scene.id });
          else if (lang === "ja" && text)
            items.push({ tts: [text], lang, label: "本編", text, displayText, kind: "main", sceneId: scene.id });
        }
      } else if (kind === "transfer") {
        const url = point["audioTransfer" + cap + "Url"];
        const text = point["textTransfer" + cap] || "";
        const displayText = point.textTransferJa || "";
        // 乗換ON/OFFに関係なく計画へ入れ、再生直前に判定する（1.16.12）
        if (url) items.push({ url, from: null, to: null, lang, label: "乗換", text, displayText, kind: "transfer", sceneId: scene.id });
        else if (text) items.push({ tts: text.split(/(?<=。)/).filter(Boolean), lang, label: "乗換", text, displayText, kind: "transfer", sceneId: scene.id });
      } else if (kind === "door") {
        // 左右両方を計画へ入れ、再生直前に現在の扉設定で判定する（1.16.12）
        for (const side of ["left", "right"]) {
          const part = cfg && cfg.door && cfg.door[side] && cfg.door[side][lang];
          if (!part) continue; // 会社別パーツ未登録なら飛ばす（既存の鳴り方を変えない）
          const jaPart = cfg.door[side].ja;
          const displayText = (jaPart && jaPart.text) || "";
          if (part.audioUrl) items.push({ url: part.audioUrl, from: null, to: null, lang, label: "扉開案内", text: part.text || "", displayText, kind: "door", doorSide: side, sceneId: scene.id });
          else if (part.text) items.push({ tts: part.text.split(/(?<=。)/).filter(Boolean), lang, label: "扉開案内", text: part.text, displayText, kind: "door", doorSide: side, sceneId: scene.id });
        }
      } else if (kind === "spot") {
        // 初期設定啓発：区間登録時にスポット放送から選んだもの（spotIds）
        for (const id of point.spotIds || []) {
          const sp = condSpotById(id, point.company);
          if (!sp) continue;
          const url = condSpotAudio(sp, lang), text = condSpotText(sp, lang);
          const displayText = condSpotText(sp, "ja") || sp.name;
          if (url) items.push({ url, from: null, to: null, lang, label: sp.name, text, displayText, kind: "spot", sceneId: scene.id });
        }
      }
    }
    if (!items.length) { // 全言語OFF等は日本語本編だけ（従来どおり）
      const split = point.audioJaUrl, seg = segOfLang("ja");
      if (split) items.push({ url: split, from: null, to: null, lang: "ja", label: "本編", text: point.textJa || point.text || "" });
      else if (seg) items.push({ ...seg, lang: "ja", label: "本編", text: point.textJa || point.text || "" });
      else if (point.text || point.textJa)
        items.push({ tts: [point.text || point.textJa], lang: "ja", label: "本編", text: point.textJa || point.text || "" });
    }
    return items;
  }
  // 項目列を順番に再生する。音声はバッファ再生、tts は合成／端末音声で、
  // 終わるまで待ってから次へ進む。終わったら onDone。
  async function condPlayItems(items, my, onDone) {
    nv.cond.playingSeq = true; // 項目列の再生中はタイマーで先に終わらせない
    const audioItems = items.filter(it => it.url);
    if (audioItems.length && nv.audio) {
      nv.cond.loading = true;
      try {
        if (!nv.pointBufs) nv.pointBufs = new Map();
        for (const it of audioItems) {
          const url = pointAudioUrl(it.url);
          let buf = nv.pointBufs.get(url);
          if (!buf) { buf = await ttsDecode(await preloadPointAudio(it.url)); nv.pointBufs.set(url, buf); }
          it._buf = buf;
          // 音量均等化の解析は先読みの間に済ませる（再生開始を遅らせない。1.16.18）
          const range = condRange(buf, it.from, it.to);
          it._normGain = normGain(buf, range.off, range.off + range.dur);
        }
        if (nv.audio.state !== "running") { try { await Promise.race([nv.audio.resume(), new Promise(r => setTimeout(r, 1500))]); } catch (e) {} }
      } catch (e) { /* 取れない音声はテキスト読み上げへ回す */ }
      nv.cond.loading = false;
      if (nv.cond.tok !== my) return;
    }
    const durOf = it => it._buf ? condRange(it._buf, it.from, it.to) : null;
    // 総時間を実測に寄せる（音声は実長、読み上げは見積もり）
    const est = items.filter(condItemAllowed).reduce((sum, it) => {
      const d = durOf(it);
      return sum + (d ? d.dur : condItemsEstimate([it]));
    }, 0);
    nv.cond.total = Math.max(nv.cond.total, Math.round(nv.cond.elapsed + est));
    const tEl = document.getElementById("taTime");
    if (tEl) tEl.textContent = condFmtTime(nv.cond.elapsed) + " / " + condFmtTime(nv.cond.total);
    let i = 0;
    nv.cond.seq = { items, index: 0, my };
    const next = () => {
      if (nv.cond.tok !== my) return;
      // 再生直前に現在の設定で判定し、対象外パーツは飛ばす（1.16.12）
      while (i < items.length && !condItemAllowed(items[i])) i++;
      nv.cond.seq = { items, index: i, my };
      if (i >= items.length) { nv.cond.src = null; nv.speaking = false; nv.cond.playingSeq = false; onDone(); return; }
      const it = items[i++];
      nv.cond.seq.index = i;
      condShowNow(it.lang, it.displayText || it.text || it.label || "");
      const d = durOf(it);
      if (d && nv.audio && nv.audio.state === "running") {
        if (d.dur <= 0.05) { next(); return; }
        const src = nv.audio.createBufferSource();
        src.buffer = it._buf;
        // 音量均等化×音量スライダー＋移行フェード（1.16.18）
        const startAt = nv.audio.currentTime + 0.03;
        connectNormAudio(src, (it._normGain || 1) * nv.cond.volume / 5, startAt, d.dur);
        nv.cond.src = src;
        nv.speaking = true; nv.spokenAnything = true;
        src.onended = () => { if (nv.cond.src === src) nv.cond.src = null; next(); };
        src.start(startAt, d.off, d.dur);
        return;
      }
      const parts = it.tts && it.tts.length ? it.tts
        : it.text ? it.text.split(/(?<=。)/).filter(Boolean) : [];
      if (!parts.length) { next(); return; }
      say(parts);
      const started = Date.now();
      const poll = setInterval(() => {
        if (nv.cond.tok !== my) { clearInterval(poll); return; }
        if (nv.cond.paused) return;
        if (!nv.speaking || Date.now() - started > 180000) { clearInterval(poll); next(); }
      }, 250);
    };
    next();
  }
  // 基本放送の後に追加スポット放送を順番に流す（1.16.9）。
  // 再生中に追加された分も含めるため、流し終わるたびに未再生分を読み直す。
  function condPlayAdded(scene, my, played) {
    played = played || new Set();
    const items = condAddedItems(scene, played);
    (nv.cond.added[scene.id] || []).forEach(id => played.add(id));
    if (!items.length) { condShowNow(null, ""); condFinish(); return; }
    nv.cond.total = Math.max(nv.cond.total,
      Math.round(nv.cond.elapsed + condItemsEstimate(items.filter(condItemAllowed))));
    condPlayItems(items, my, () => condPlayAdded(scene, my, played));
  }
  async function condPlayPoint(scene, script, my) {
    const plan = (script.points && script.points.length ? script.points : [script.point])
      .flatMap(pt => condPointPlan(scene, pt));
    if (!plan.length) { // 音源も文も無い時は従来の合成文へ
      const fallback = condScript(scene, true);
      condSetNowSegs(condSyntheticSegs(fallback));
      say(condParts(fallback));
      const started = Date.now();
      const poll = setInterval(() => {
        if (nv.cond.tok !== my) { clearInterval(poll); return; }
        if (!nv.speaking || Date.now() - started > 180000) { clearInterval(poll); condPlayAdded(scene, my); }
      }, 250);
      return;
    }
    condPlayItems(plan, my, () => condPlayAdded(scene, my));
  }
  function condSpeakCurrent() {
    const isSpot = nv.cond.screen === "spotplay";
    const scene = isSpot ? null : condSceneById(nv.cond.sel);
    const spot = isSpot ? condSpotById(nv.cond.spotSel) : null;
    if (!scene && !spot) return;
    const script = spot ? condSpotScript(spot) : condScript(scene);
    if (scene && scene.kind === "pre") nv.spoken.add("pre:" + scene.k);
    nv.cond.total = condEstimate(script, scene);
    nv.cond.elapsed = 0;
    nv.cond.playing = true; nv.cond.paused = false;
    unlockAudio();
    const my = nv.cond.tok = (nv.cond.tok || 0) + 1;
    if (spot) {
      // 単独スポットは基本放送の言語設定で鳴らす（全OFFなら日本語）
      const langs = COND_LANGS.some(([k]) => nv.cond.langs[k]) ? nv.cond.langs
        : { ja: true, en: false, zh: false, ko: false };
      const items = condSpotItems(spot, langs);
      if (items.length) condPlayItems(items, my, () => condFinish());
      else condFinish(); // 登録音声が無い言語だけの時は鳴らさない（1.16.21）
    } else if (script.point) condPlayPoint(scene, script, my);
    else if (script.spot) {
      const langs = COND_LANGS.some(([k]) => nv.cond.langs[k]) ? nv.cond.langs
        : { ja: true, en: false, zh: false, ko: false };
      const items = condSpotItems(script.spot, langs).map(it => ({ ...it, sceneId: scene.id }));
      if (items.length) condPlayItems(items, my, () => condPlayAdded(scene, my));
      else condPlayAdded(scene, my);
    } else if (scene.kind === "pre" && !script.ja.length) {
      condPlayAdded(scene, my); // 発車前未設定は追加スポットだけ
    }
    else {
      condSetNowSegs(condSyntheticSegs(script));
      say(condParts(script));
      const started = Date.now();
      const poll = setInterval(() => {
        if (nv.cond.tok !== my) { clearInterval(poll); return; }
        if (nv.cond.paused) return;
        if (!nv.speaking || Date.now() - started > 180000) { clearInterval(poll); condPlayAdded(scene, my); }
      }, 250);
    }
    condStartTimer();
    nv.cond.sig = ""; renderCond(nv.lastLoc, nv.lastPhase);
  }
  function condStartTimer() {
    clearInterval(nv.cond.timer);
    nv.cond.timer = setInterval(() => {
      // スポット追加の選択画面（spot＋spotFrom=add）でも再生は続いているので
      // タイマーを止めない（1.16.4。以前はここで止まって時間カウントが凍っていた）。
      const onPlayScreen = nv.cond.screen === "play" || nv.cond.screen === "spotplay" ||
        (nv.cond.screen === "spot" && nv.cond.spotFrom === "add");
      if (!nv.cond.on || !onPlayScreen) { clearInterval(nv.cond.timer); return; }
      if (nv.cond.playing && !nv.cond.paused) {
        nv.cond.elapsed += 0.25;
        if (nv.cond.nowSegs && nv.cond.nowSegs.length > 1) {
          let acc = 0, seg = nv.cond.nowSegs[nv.cond.nowSegs.length - 1];
          for (const x of nv.cond.nowSegs) {
            acc += x.dur;
            if (nv.cond.elapsed < acc) { seg = x; break; }
          }
          if (seg.lang !== nv.cond.nowLang || seg.text !== nv.cond.nowText)
            condShowNow(seg.lang, seg.text, true);
        }
        const t = document.getElementById("taTime");
        if (t) t.textContent = condFmtTime(nv.cond.elapsed) + " / " + condFmtTime(nv.cond.total);
        if (nv.cond.elapsed >= nv.cond.total && !nv.cond.loading && !nv.cond.src && !nv.cond.playingSeq &&
            (!nv.speaking || nv.cond.elapsed > nv.cond.total + 25)) condFinish();
      }
    }, 250);
  }
  function condFinish() {
    condShowNow(null, "");
    if (nv.cond.screen === "spotplay" && nv.cond.repeat) { condSpeakCurrent(); return; }
    if (nv.cond.screen === "play" && nv.cond.sel) nv.cond.done.add(nv.cond.sel);
    condStopPlayback(false);
    nv.cond.screen = "list"; nv.cond.sel = null; nv.cond.spotSel = null;
    nv.cond.sig = ""; renderCond(nv.lastLoc, nv.lastPhase);
    // 自動モードで再生中に位置に達した次の場面は、終わったら続けて開く（1.16.23）
    if (nv.cond.on && nv.cond.method === "auto" && nv.cond.autoPending) {
      const pid = nv.cond.autoPending; nv.cond.autoPending = null;
      if (!nv.cond.done.has(pid)) condOpenScene(pid);
    }
  }
  function condStopPlayback(stopAudio) {
    clearInterval(nv.cond.timer); nv.cond.timer = null;
    nv.cond.playing = false; nv.cond.paused = false; nv.cond.repeat = false; nv.cond.playingSeq = false;
    nv.cond.nowLang = null; nv.cond.nowText = ""; nv.cond.nowSegs = null;
    nv.cond.tok = (nv.cond.tok || 0) + 1; nv.cond.loading = false;
    if (nv.cond.src) { try { nv.cond.src.onended = null; nv.cond.src.stop(); } catch (e) {} nv.cond.src = null; }
    if (stopAudio) { cancelSpeech(); nv.speaking = false; }
    try { if (window.speechSynthesis && speechSynthesis.paused) speechSynthesis.resume(); } catch (e) {}
    try { if (nv.audio && nv.audio.state === "suspended") nv.audio.resume(); } catch (e) {}
  }

  // ---------- 放送方法「自動」の位置連動（1.16.23） ----------
  // 一覧画面のまま位置を見て、割り当て場面の発火位置に達したらその場面を
  // 自動で選んで再生画面へ遷移し、再生を開始する。発火位置の手前で見ていた
  // 場面だけを対象にする（自動を有効にした時点で過ぎていた場面は鳴らさない）。
  function condAutoCheck(loc, phase) {
    if (!nv.cond || !nv.cond.on || nv.cond.method !== "auto" || !loc || !nv.ev) return;
    const { scenes } = condScenes();
    for (const scene of scenes) {
      if (nv.cond.done.has(scene.id) || nv.cond.autoFired.has(scene.id)) continue;
      if (nv.cond.sel === scene.id && nv.cond.screen === "play") continue;
      let due = false;
      if (scene.kind === "pre") {
        const k = scene.k;
        if ((loc.kind === "stop" || loc.kind === "wait") && loc.k === k) {
          let diff = (nv.ev[k].d - nowSec()) % 86400;
          if (diff < 0) diff += 86400;
          due = diff <= 90 || diff > 86400 - 600; // 既存の発車前自動再生と同じ判定
        } else if (loc.kind === "run" && loc.k === k) {
          due = loc.E != null && loc.E <= 60; // 停車中に鳴らし切れなかった分は発車直後まで
        }
        // 発車前は時刻判定なので armed は不要（有効化時点で窓内なら鳴らす）。
        // ただし既に発車して区間を過ぎていたら鳴らさない。
        if ((loc.kind === "run" && loc.k > k) || ((loc.kind === "stop" || loc.kind === "wait") && loc.k > k)) {
          nv.cond.autoFired.add(scene.id); continue;
        }
      } else {
        const seg = scene.kind === "post" ? scene.k : scene.k - 1;
        if (seg < 0) continue;
        const point = condPointForScene(scene);
        if (!point) continue;
        const thr = pointEffectiveRemainM(point, seg);
        const beforeSeg = (loc.kind === "run" && loc.k < seg) ||
          ((loc.kind === "stop" || loc.kind === "wait") && loc.k <= seg);
        if (beforeSeg) { nv.cond.autoArmed.add(scene.id); continue; }
        if (loc.kind === "run" && loc.k === seg) {
          const D = pointRemainD(loc);
          if (thr == null) {
            // remainM が無い分はフェーズで判定（発車後＝depart、到着前＝brake以降）
            if (phase === "depart" && scene.kind === "post") due = nv.cond.autoArmed.has(scene.id);
            else if ((phase === "brake" || phase === "pfend" || phase === "mid") && scene.kind === "arr")
              due = nv.cond.autoArmed.has(scene.id);
            else nv.cond.autoArmed.add(scene.id);
          } else if (D == null) {
            continue; // 位置が取れない間は判定しない
          } else if (D > thr + 20) {
            nv.cond.autoArmed.add(scene.id); continue;
          } else if (D <= thr) {
            due = nv.cond.autoArmed.has(scene.id);
            if (!due) nv.cond.autoFired.add(scene.id); // 有効化時点で過ぎていた分は鳴らさない
          }
        } else {
          // 区間を過ぎた（次駅停車中・次区間走行中）。armed 済みの到着前だけ
          // 停車駅で鳴らし、発車後は捨てる。
          if (scene.kind === "arr" && (loc.kind === "stop" || loc.kind === "wait") && loc.k === scene.k)
            due = nv.cond.autoArmed.has(scene.id);
          else { nv.cond.autoFired.add(scene.id); nv.cond.autoArmed.delete(scene.id); continue; }
        }
      }
      if (!due) continue;
      nv.cond.autoFired.add(scene.id);
      nv.cond.autoArmed.delete(scene.id);
      const busy = nv.cond.playing || nv.cond.screen === "play" || nv.cond.screen === "spotplay" ||
        (nv.cond.screen === "spot" && nv.cond.spotFrom === "add");
      if (busy) { if (!nv.cond.autoPending) nv.cond.autoPending = scene.id; }
      else condOpenScene(scene.id); // 再生画面へ自動遷移して再生開始（method=auto）
      return; // 1回の判定で開くのは1場面だけ
    }
  }
  function condOpenScene(id) {
    const scene = condSceneById(id);
    if (!scene) return;
    nv.cond.sel = id; nv.cond.spotSel = null; nv.cond.screen = "play";
    nv.cond.autoFired.add(id); nv.cond.autoArmed.delete(id);
    if (nv.cond.autoPending === id) nv.cond.autoPending = null;
    nv.cond.nowLang = null; nv.cond.nowText = ""; nv.cond.nowSegs = null;
    nv.cond.elapsed = 0; nv.cond.total = condEstimate(condScript(scene), scene);
    nv.cond.playing = false; nv.cond.paused = nv.cond.method !== "auto";
    nv.cond.sig = ""; renderCond(nv.lastLoc, nv.lastPhase);
    if (nv.cond.method === "auto") condSpeakCurrent();
  }
  function condOpenSpot(id) {
    const spot = condSpotById(id);
    if (!spot) return;
    nv.cond.spotSel = id; nv.cond.screen = "spotplay"; nv.cond.repeat = false;
    nv.cond.elapsed = 0; nv.cond.total = Math.max(6, Math.round(condItemsEstimate(condSpotItems(spot, nv.cond.langs))));
    nv.cond.sig = ""; renderCond(nv.lastLoc, nv.lastPhase);
    condSpeakCurrent();
  }
  function condClick(e) {
    const t = e.target.closest("[data-act]");
    if (!t) return;
    const act = t.dataset.act, v = t.dataset.v;
    const rerender = () => { nv.cond.sig = ""; renderCond(nv.lastLoc, nv.lastPhase); };
    if (act === "door") {
      // 場面別切替はその場面だけに効かせる（1.16.30）。doorDefault や
      // 端末全体の前回設定まで上書きすると、デフォルトのままの他場面も
      // 一緒に動いてしまうため、ここでは更新しない。
      condToggleWithTotal(() => {
        nv.cond.doors[t.dataset.scene] = v;
      });
      condSaveSettings(); rerender();
    }
    else if (act === "scene") { if (!e.target.closest("[data-act='door']")) condOpenScene(v); }
    else if (act === "method") { nv.cond.method = v; nv.cond.autoArmed.clear(); nv.cond.autoPending = null; condSaveSettings(); rerender(); }
    else if (act === "lang") { nv.cond.langs[v] = !nv.cond.langs[v]; condSaveSettings(); rerender(); }
    else if (act === "spotlang") { condToggleWithTotal(() => { nv.cond.spotLangs[v] = !nv.cond.spotLangs[v]; }); nv.cond.spotLangTouched = true; condSaveSettings(); rerender(); }
    else if (act === "transfer") { condToggleWithTotal(() => {
      if (t.dataset.scene) nv.cond.transfers[t.dataset.scene] = v === "1";
      else nv.cond.transfer = v === "1";
    }); condSaveSettings(); rerender(); }
    else if (act === "preopen") { condOpenScene("pre:" + v); }
    else if (act === "preset") {
      const scene = condSceneById(nv.cond.sel);
      if (scene && scene.kind === "pre") {
        if (v === "none") delete nv.cond.pre[scene.name];
        else { const i = v.indexOf(":"); nv.cond.pre[scene.name] = { type: v.slice(0, i), id: v.slice(i + 1) }; }
        nv.cond.scenes = null; // 一覧への出し入れを反映
        condSaveSettings();
      }
      rerender();
    }
    else if (act === "trainsel") { closeNavi(); }
    else if (act === "end") { setConductor(false); }
    else if (act === "spotmain") { nv.cond.spotFrom = "main"; nv.cond.screen = "spot"; rerender(); }
    else if (act === "addspot") { nv.cond.spotFrom = "add"; nv.cond.screen = "spot"; rerender(); }
    else if (act === "spottab") { nv.cond.spotTab = v; rerender(); }
    else if (act === "spotclose") { if (e.target === t) { nv.cond.screen = nv.cond.spotFrom === "add" ? "play" : "list"; if (nv.cond.screen === "play" && nv.cond.playing) condStartTimer(); rerender(); } }
    else if (act === "spotpick") {
      if (nv.cond.spotFrom === "add" && nv.cond.sel) {
        const added = nv.cond.added[nv.cond.sel] || (nv.cond.added[nv.cond.sel] = []);
        if (added.length < 2 && !added.includes(v)) {
          const firstAdd = !Object.values(nv.cond.added).some(a => a && a.length);
          added.push(v);
          // 初めてスポットを追加したら日本語と英語をデフォルトON（1.16.9。
          // 手で言語ボタンを触っていた場合はその設定を尊重する）
          if (firstAdd && !nv.cond.spotLangTouched) {
            nv.cond.spotLangs = { ja: true, en: true, zh: false, ko: false };
          }
          // 追加したら総時間にも足す（1.16.4／1.16.9）
          const sp = condSpotById(v);
          if (sp) nv.cond.total += Math.round(condItemsEstimate(condAddedItems({ id: nv.cond.sel }).filter(it => it.spotId === v && condItemAllowed(it))));
        }
        nv.cond.screen = "play";
        if (nv.cond.playing) condStartTimer(); // 選択画面から戻ったらタイマー再開（1.16.4）
        condSaveSettings();
        rerender();
      } else condOpenSpot(v);
    }
    else if (act === "delspot") {
      const added = nv.cond.added[nv.cond.sel] || [];
      nv.cond.added[nv.cond.sel] = added.filter(x => x !== v);
      const sp = condSpotById(v);
      if (sp && added.includes(v))
        nv.cond.total = Math.max(nv.cond.elapsed + 1,
          nv.cond.total - Math.round(condItemsEstimate(condAddedItems({ id: nv.cond.sel }).filter(it => it.spotId === v && condItemAllowed(it)))));
      condSaveSettings();
      rerender();
    }
    else if (act === "pause") {
      if (!nv.cond.playing) { condSpeakCurrent(); return; }
      nv.cond.paused = !nv.cond.paused;
      try { if (window.speechSynthesis) nv.cond.paused ? speechSynthesis.pause() : speechSynthesis.resume(); } catch (err) {}
      try { if (nv.audio) nv.cond.paused ? nv.audio.suspend() : nv.audio.resume(); } catch (err) {}
      rerender();
    }
    else if (act === "repeat") {
      nv.cond.repeat = !nv.cond.repeat;
      if (nv.cond.repeat && !nv.cond.playing) condSpeakCurrent(); else rerender();
    }
    else if (act === "stop") { condStopPlayback(true); condFinish(); }
    else if (act === "closeplay") { condStopPlayback(true); nv.cond.screen = "list"; nv.cond.spotSel = null; rerender(); }
    else if (act === "volopen") { nv.cond.volOpen = true; rerender(); }
    else if (act === "volclose") { if (e.target === t) { nv.cond.volOpen = false; rerender(); } }
    else if (act === "volclosebtn") { nv.cond.volOpen = false; rerender(); }
    else if (act === "vol") { nv.cond.volume = Math.max(0, Math.min(10, nv.cond.volume + Number(v))); rerender(); }
  }
  function renderBtns() {
    updateCondBtn();
    const v = document.getElementById("tnVoiceBtn"); v.classList.toggle("off", !nv.voiceOn);
    const waiting = nv.voiceOn && ttsEnabled() && !tts.ready; // 音声API設定あり＆まだ起きていない
    v.classList.toggle("wait", waiting);
    v.textContent = !nv.voiceOn ? "🔇 音声" : waiting ? "音声を準備しています…" : ttsEnabled() ? "🔊 音声（合成）" : "🔊 音声";
  }
  function renderCars() {
    document.getElementById("tnCars").innerHTML = nv.cars ? esc(nv.cars) : `<small>両数<br>タップ</small>`;
  }

  // ---------- 音声（合成音声・女声） ----------
  function pickVoice() {
    if (!window.speechSynthesis) return null;
    const vs = speechSynthesis.getVoices().filter(v => /^ja/i.test(v.lang));
    if (!vs.length) return null;
    const male = /Ichiro|Otoya|Ken\b|Hattori|Takumi|Keita|Male|男/i;
    const female = /Kyoko|O-?Ren|Haruka|Ayumi|Nanami|Mizuki|Sayaka|Google 日本語|Female|女|Hikari|Shiori|Mayu/i;
    return vs.find(v => female.test(v.name) && !male.test(v.name)) || vs.find(v => !male.test(v.name)) || vs[0];
  }
  function unlockAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC && !nv.audio) nv.audio = new AC();
      if (nv.audio && nv.audio.state === "suspended") nv.audio.resume();
    } catch (e) {}
    try { if (window.speechSynthesis) { speechSynthesis.getVoices(); const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); } } catch (e) {}
  }
  function stopAudioSrc() { (nv.curSrcs || (nv.curSrc ? [nv.curSrc] : [])).forEach(x => { try { x.onended = null; x.stop(); } catch (e) {} }); nv.curSrcs = null; nv.curSrc = null; }
  function cancelSpeech() { stopAudioSrc(); try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {} } // フェーズ放送だけ止める（地点放送は別系統で止めない。1.14.8）
  function stopPointSpeech() { nv.pointTok = (nv.pointTok || 0) + 1; if (nv.pointSrc) { try { nv.pointSrc.onended = null; nv.pointSrc.stop(); } catch (e) {} nv.pointSrc = null; } nv.pointSpeaking = false; }
  // 小窓中は、合成音声を小窓の動画の音声トラックに流す（バックグラウンドでも止められない）（1.10.0）
  function pipAudioTarget() {
    const vd = nv.pipVideo;
    if (nv.pipOn && nv.pipDest && vd && !vd.muted && !vd.paused) return nv.pipDest;
    return nv.audio.destination;
  }
  // 音声の出口（MediaStreamDestination）を用意して、動画に入れる音声トラックを返す。AudioContext が無ければここで作る（鳴らすのは最初のタップ後）
  function pipAudioTrack() {
    try {
      if (!nv.audio) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) nv.audio = new AC(); }
      if (!nv.audio || !nv.audio.createMediaStreamDestination) return null;
      if (!nv.pipDest) {
        nv.pipDest = nv.audio.createMediaStreamDestination();
        const osc = nv.audio.createOscillator(), g = nv.audio.createGain(); // ほぼ無音を流し続けて、音声トラックを止めさせない
        g.gain.value = 0.0005; osc.frequency.value = 40; osc.connect(g); g.connect(nv.pipDest); osc.start(0);
        nv.pipKeep = osc;
      }
      return nv.pipDest.stream.getAudioTracks()[0] || null;
    } catch (e) { nv.pipErr = "audio: " + (e && e.message); return null; }
  }
  function pipMediaSession() {
    try {
      if (!navigator.mediaSession) return;
      if (window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: "Train Navi", artist: "走行中" });
      navigator.mediaSession.playbackState = "playing";
      ["play", "pause"].forEach(a => { try { navigator.mediaSession.setActionHandler(a, () => { if (nv.pipVideo && nv.pipOn) nv.pipVideo.play().catch(() => {}); }); } catch (e) {} });
    } catch (e) {}
  }
  // ---------- パーツ（1.11.0） ----------
  // フェーズごとのパーツ列。「/」の区切りに相当
  const PART_GAP = 0.5; // パーツ間の間（秒）。前後の無音は詰めたうえで入れるので、聞こえる間はほぼこの長さ
  function partsFor(phase, name, cars) {
    const c = cars ? cars + "両" : "停車";
    if (phase === "depart") return name ? ["次は", name, "停車"] : null; // 次は/□/停車
    if (phase === "brake") return ["停車", "停車", "停車", "停車"];       // 停車/停車/停車/停車（4コール）
    if (phase === "pfend") return [c, "停車", c, "停車"];                // n両/停車 ×2サイクル
    if (phase === "mid") return cars ? Array.from({ length: 16 }, () => ["しょていていもく", String(cars)]).flat() : Array(16).fill("停車"); // しょていていもく/n 連呼（生成は別パーツ、間は MID_GAPS_CARS）
    return null;
  }
  const MID_GAPS = [0.3, 2]; // 最終フェーズ（両数未設定「停車」）の連呼の間（秒）。0.3→2→0.3…と交互に入れる
  const MID_GAPS_CARS = [PART_GAP, 0.3, PART_GAP, 2]; // 「しょていていもく」→「n」は PART_GAP、連呼の間は0.3→2の交互
  // 自前音声に差し替えるパーツ（1.16.2）。地点放送と同じ Cloudflare KV（navi-audio/）の
  // 公開URL。ここにあるパーツは合成サーバー・旧キャッシュより優先し、取得失敗時だけ
  // 従来の合成／端末音声へフォールバックする。
  const CUSTOM_PART_URLS = {
    "しょていていもく": "https://navi-audio.tuts4-navi.workers.dev/navi-audio/6652e72e0199e4c7.mp3",
  };
  const customPartJobs = new Map();
  function customPartData(text) { // 自前音声の ArrayBuffer（失敗したら次回また試す）
    const url = CUSTOM_PART_URLS[text];
    if (!url) return Promise.resolve(null);
    if (!customPartJobs.has(text)) {
      customPartJobs.set(text, fetch(url).then(r => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.arrayBuffer();
      }).catch(e => { customPartJobs.delete(text); throw e; }));
    }
    return customPartJobs.get(text);
  }
  const partsText = parts => { // 端末の音声に切り替える時の読み（連呼は2回分だけ）
    if (parts.length > 4 && parts.every((p, i) => p === parts[i % 2])) return parts.slice(0, 4).join("、") + "。";
    return parts.join("、") + "。";
  };
  const trimMemo = new WeakMap();
  function trimInfo(buf) { // 前後の無音を詰めた再生範囲（秒）
    let r = trimMemo.get(buf); if (r) return r;
    r = { off: 0, dur: buf.duration };
    try {
      const d = buf.getChannelData(0), sr = buf.sampleRate, th = 0.015;
      let i0 = 0, i1 = d.length - 1;
      while (i0 < d.length && Math.abs(d[i0]) < th) i0++;
      while (i1 > i0 && Math.abs(d[i1]) < th) i1--;
      if (i1 > i0) { const m = Math.round(sr * 0.015); i0 = Math.max(0, i0 - m); i1 = Math.min(d.length - 1, i1 + m); r = { off: i0 / sr, dur: (i1 - i0 + 1) / sr }; }
    } catch (e) {}
    trimMemo.set(buf, r); return r;
  }
  // 登録音声の音量均等化（1.16.18）。再生区間 [fromSec, toSec) の
  // ゲート付きRMSを測り、目標-16dBFSへ寄せるゲイン（線形）を返す。
  // 無音・間（ま）に引っ張られないよう、100msブロックのうち
  // 絶対ゲート-50dBFS超え→その平均から-10dB以内のブロックだけで平均する
  // （LUFSのゲーティングの簡易版。K特性フィルタは掛けていないので
  // 完全なラウドネス均等化ではない）。ゲインは-6〜+12dBに制限する。
  // 長い区間は間引き読みして解析を軽くする（RMSの推定精度はほぼ変わらない）。
  const NORM_TARGET_DB = -16;
  const normMemo = new WeakMap();
  function normGain(buf, fromSec, toSec) {
    try {
      const key = fromSec.toFixed(2) + ":" + toSec.toFixed(2);
      let m = normMemo.get(buf);
      if (m && m.has(key)) return m.get(key);
      const sr = buf.sampleRate, chs = Math.min(2, buf.numberOfChannels);
      const i0 = Math.max(0, Math.floor(fromSec * sr));
      const i1 = Math.min(buf.length, Math.ceil(toSec * sr));
      const frames = i1 - i0;
      let gain = 1;
      if (frames > sr * 0.2) { // 0.2秒以下は測らずそのまま
        const chans = [];
        for (let c = 0; c < chs; c++) chans.push(buf.getChannelData(c));
        const block = Math.max(1, Math.round(sr * 0.1));
        const stride = frames > sr * 60 ? 4 : frames > sr * 20 ? 2 : 1;
        const energies = [];
        for (let b = i0; b + block <= i1; b += block) {
          let s = 0, n = 0;
          for (let i = b; i < b + block; i += stride) {
            for (let c = 0; c < chs; c++) { const v = chans[c][i]; s += v * v; }
            n++;
          }
          energies.push(s / (n * chs));
        }
        const absGate = 1e-5; // -50dBFS
        const gated = energies.filter(e => e > absGate);
        if (gated.length) {
          const mean = gated.reduce((a, e) => a + e, 0) / gated.length;
          const rel = gated.filter(e => e > mean * 0.1); // 相対ゲート-10dB
          const mean2 = rel.reduce((a, e) => a + e, 0) / rel.length;
          if (mean2 > 0) {
            const db = NORM_TARGET_DB - 10 * Math.log10(mean2);
            gain = Math.pow(10, Math.max(-6, Math.min(12, db)) / 20);
          }
        }
      }
      if (!m) { m = new Map(); normMemo.set(buf, m); }
      m.set(key, gain);
      return gain;
    } catch (e) { return 1; }
  }
  // 車掌モードのパーツ移行フェード（1.16.18）。無音は上限なしでフル再生
  // する（1.16.19。拍として入れた頭・末尾の無音を削らない）。
  const COND_FADE_IN = 0.04;   // 再生開始のフェードイン（秒）
  const COND_FADE_OUT = 0.06;  // 再生終了のフェードアウト（秒）
  // 車掌モード項目の再生範囲。区間 [fromSec, toSec)（null はファイル端）を
  // そのまま全部再生する。頭・末尾の無音も削らない（言語セグメントの
  // 内側の無音も同様）。総時間表示もこの dur を使うのでフル無音込み。
  function condRange(buf, fromSec, toSec) {
    const off = Math.max(0, Math.min(buf.duration, fromSec == null ? 0 : fromSec));
    const end = Math.max(off, Math.min(buf.duration, toSec == null ? buf.duration : toSec));
    return { off, dur: end - off };
  }
  // 均等化ゲイン＋音量スライダーを掛けて出力へつなぐ。持ち上げた音声の
  // ピークで硬くクリップしないよう、|x|>0.8 から滑らかに潰すソフトクリップを
  // 挟む（通常レベルの音声はほぼ素通り）。startAt/dur を渡すと頭と末尾に
  // 短いフェードを入れる（パーツ移行の段差対策。1.16.18）。
  let normCurve = null;
  function connectNormAudio(src, gainValue, startAt, dur) {
    const ctx = nv.audio;
    try {
      if (!normCurve) {
        // WaveShaper のカーブは入力-1..1の範囲しか表せないので、入力を
        // 1/4に縮めてから通し、出力で4倍に戻す（実効±4まで滑らかに潰れる）
        normCurve = new Float32Array(1024);
        for (let i = 0; i < 1024; i++) {
          const x = 4 * (i / 511.5 - 1);
          const ax = Math.abs(x);
          const y = ax <= 0.8 ? x : Math.sign(x) * (0.8 + 0.2 * Math.tanh((ax - 0.8) / 0.2));
          normCurve[i] = y / 4;
        }
      }
      const g = ctx.createGain();
      const target = gainValue / 4;
      if (startAt != null && dur > 0.2) {
        const fi = Math.min(COND_FADE_IN, dur / 4), fo = Math.min(COND_FADE_OUT, dur / 4);
        g.gain.setValueAtTime(0, startAt);
        g.gain.linearRampToValueAtTime(target, startAt + fi);
        g.gain.setValueAtTime(target, Math.max(startAt + fi, startAt + dur - fo));
        g.gain.linearRampToValueAtTime(0, startAt + dur);
      } else g.gain.value = target;
      const sh = ctx.createWaveShaper();
      sh.curve = normCurve; sh.oversample = "2x";
      const post = ctx.createGain(); post.gain.value = 4;
      src.connect(g); g.connect(sh); sh.connect(post); post.connect(pipAudioTarget());
    } catch (e) {
      const g = ctx.createGain(); g.gain.value = gainValue;
      src.connect(g); g.connect(pipAudioTarget());
    }
  }
  // デコード済みのパーツを、AudioContext の時刻で隙間なく予約して鳴らす
  function playParts(bufs, parts, gaps) {
    try {
      cancelSpeech();
      const ctx = nv.audio, list = []; let t = ctx.currentTime + 0.03;
      bufs.forEach((buf, i) => {
        const tr = trimInfo(buf), src = ctx.createBufferSource(); src.buffer = buf;
        if (nv.cond && nv.cond.playing && nv.cond.volume !== 5) {
          const g = ctx.createGain(); g.gain.value = nv.cond.volume / 5;
          src.connect(g); g.connect(pipAudioTarget());
        } else src.connect(pipAudioTarget());
        src.start(t, tr.off, tr.dur); t += tr.dur + (gaps ? gaps[i % gaps.length] : PART_GAP); list.push(src);
      });
      const last = list[list.length - 1];
      nv.speaking = true; nv.spokenAnything = true; nv.lastSaid = parts.join("/") + "（合成）";
      last.onended = () => { if (nv.curSrcs === list) { nv.curSrcs = null; nv.curSrc = null; nv.speaking = false; } };
      nv.curSrcs = list; nv.curSrc = last;
      return true;
    } catch (e) { nv.curSrcs = null; nv.curSrc = null; nv.speaking = false; return false; }
  }
  function sayDefault(text) {
    if (!window.speechSynthesis) { nv.speaking = false; return; }
    try {
      cancelSpeech();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "ja-JP"; u.pitch = 1.2; u.rate = 1.0; u.volume = (nv.cond && nv.cond.playing) ? Math.min(1, nv.cond.volume / 5) : 1;
      const v = pickVoice(); if (v) u.voice = v;
      nv.speaking = true; nv.spokenAnything = true; nv.lastSaid = text;
      u.onend = u.onerror = () => { nv.speaking = false; };
      speechSynthesis.speak(u);
    } catch (e) { nv.speaking = false; }
  }
  // 背景などで、すぐ鳴らせない時の再生（1.7.0）: AudioContext を起こし、デコード済みが無ければキャッシュから読んで、合成音声で鳴らす。無理な時だけ端末の音声
  async function saySynthSlow(parts, gaps) {
    const my = nv.sayTok = (nv.sayTok || 0) + 1;
    nv.speaking = true; // 待っている間に次の注意喚起が重なって鳴らないように
    let ok = false;
    try {
      if (nv.audio.state !== "running") { try { await Promise.race([nv.audio.resume(), new Promise(r => setTimeout(r, 1500))]); } catch (e) {} }
      const bufs = [];
      for (const t of parts) {
        let buf = tts.mem.get(t);
        if (!buf && CUSTOM_PART_URLS[t]) { // 自前音声を旧キャッシュより優先（1.16.2）
          try { buf = await ttsDecode(await customPartData(t)); tts.mem.set(t, buf); } catch (e) { buf = null; }
        }
        if (!buf) {
          const ab = await ttsCacheGet(t);
          if (ab) { try { buf = await ttsDecode(ab); tts.mem.set(t, buf); } catch (e) { buf = null; } }
        }
        if (!buf) { bufs.length = 0; break; }
        bufs.push(buf);
      }
      if (nv.sayTok !== my) return; // もっと新しい再生が始まった
      if (bufs.length === parts.length && nv.audio.state === "running") ok = playParts(bufs, parts, gaps);
    } catch (e) { /* 端末の音声へ */ }
    if (nv.sayTok !== my) return;
    if (!ok) { ttsPump(); sayDefault(partsText(parts)); }
  }
  function say(parts, gaps) {
    if (!nv.voiceOn) return;
    if (!Array.isArray(parts)) parts = [String(parts)];
    if (!parts.length) return;
    // 合成音声API: パーツが全部デコード済みならすぐ再生。足りない・AudioContext が止まっている時は saySynthSlow（キャッシュから読んで再生を試みる）
    // 自前音声パーツを含む時は、合成サーバー未設定でも読み込みを試みる（1.16.2）
    if (nv.audio && (ttsEnabled() || parts.some(t => CUSTOM_PART_URLS[t]))) {
      const bufs = parts.map(t => tts.mem.get(t));
      if (bufs.every(Boolean) && nv.audio.state === "running" && playParts(bufs, parts, gaps)) { nv.sayTok = (nv.sayTok || 0) + 1; return; }
      saySynthSlow(parts, gaps);
      return;
    }
    sayDefault(partsText(parts));
  }

  // ---------- 合成音声API（ベースURLが設定されている時だけ有効） ----------
  // GET /health（起動確認）、POST /tts {"text"} → audio/wav。無料枠でアイドル時はスリープし、復帰に数十秒〜数分かかる前提。
  const TTS_TIMEOUT = 25000;      // /tts のタイムアウト
  const TTS_AHEAD = 4;            // 再生位置から先、何駅分（区間）を裏で作っておくか（開始時は先頭3駅分で足りる）
  const TTS_KEEPALIVE = 4 * 60000; // /health を投げ続ける間隔
  const TTS_CACHE = "tuts4-navi-tts-v1";
  const tts = { base: "", ready: false, have: new Set(), mem: new Map(), fail: new Map(), inflight: null, busy: false, keepTimer: null, pollTimer: null, healthBusy: false, tok: 0 };
  function ttsNormUrl(v) { v = String(v || "").trim().replace(/\/+$/, ""); return /^https?:\/\/[^\s]+$/i.test(v) ? v : ""; }
  function ttsEnabled() { return !!tts.base && !nv.ttsOff; }
  tts.base = ttsNormUrl(lsGet(TTS_KEY, TTS_DEFAULT_URL));
  function ttsCfgStatus() {
    const e = document.getElementById("tnTtsSt"); if (!e) return;
    e.textContent = !ttsEnabled() ? "状態: 未設定（端末の音声のみ）" : tts.ready ? `状態: 音声OK（生成済み ${tts.mem.size} パーツ）` : "状態: 準備中（APIが起動するのを待っています。その間は端末の音声で案内します）";
  }
  function ttsSetBase(u) {
    tts.base = u; lsSet(TTS_KEY, u);
    if (u) nv.ttsOff = false;
    tts.ready = false; tts.fail.clear(); ttsAbort();
    renderBtns();
    if (nv.stops) { if (u) ttsStart(); else ttsStop(); }
  }
  function ttsAbort() { try { tts.inflight && tts.inflight.ctl.abort(); } catch (e) {} tts.inflight = null; }
  async function ttsFetch(path, init, ms) {
    const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), ms);
    try { return await fetch(tts.base + path, Object.assign({ signal: ctl.signal, cache: "no-store" }, init || {})); }
    finally { clearTimeout(timer); }
  }
  // /health（結果は待たずに投げる）。200で音声OK。起きるまでは数秒おきにもう一度
  function ttsHealth() {
    if (!ttsEnabled() || tts.healthBusy) return;
    tts.healthBusy = true;
    const base = tts.base;
    ttsFetch("/health", {}, 90000).then(r => {
      if (base !== tts.base) return;
      if (r.ok) { if (!tts.ready) { tts.ready = true; renderBtns(); ttsCfgStatus(); } ttsPump(); }
      else if (tts.ready) { tts.ready = false; renderBtns(); }
    }).catch(() => { if (base === tts.base && tts.ready) { tts.ready = false; renderBtns(); } })
      .finally(() => { tts.healthBusy = false; });
  }
  function ttsStart() {
    ttsStop();
    if (!ttsEnabled() || !nv.stops) return;
    ttsHealth();
    tts.keepTimer = setInterval(() => { if (!document.hidden) ttsHealth(); }, TTS_KEEPALIVE);          // スリープ防止
    tts.pollTimer = setInterval(() => { if (!tts.ready && !document.hidden) ttsHealth(); }, 8000);       // 起きるまで様子を見る
    tts.vis = () => { if (document.hidden) return; ttsHealth(); };                                        // 非表示の間は止まる（戻ったらすぐ確認）
    document.addEventListener("visibilitychange", tts.vis);
    tts.vis2 = () => { try { if (nv.audio && nv.audio.state !== "running") nv.audio.resume(); if (nv.pipOn && nv.pipVideo && nv.pipVideo.paused) nv.pipVideo.play().catch(() => {}); } catch (e) {} };
    document.addEventListener("visibilitychange", tts.vis2);
    tts.tap = () => { try { if (nv.audio && nv.audio.state === "suspended") nv.audio.resume(); } catch (e) {} };
    document.addEventListener("pointerdown", tts.tap, true);
    ttsPrune();
  }
  function ttsStop() {
    clearInterval(tts.keepTimer); clearInterval(tts.pollTimer); tts.keepTimer = tts.pollTimer = null;
    if (tts.vis) { document.removeEventListener("visibilitychange", tts.vis); tts.vis = null; }
    if (tts.vis2) { document.removeEventListener("visibilitychange", tts.vis2); tts.vis2 = null; }
    if (tts.tap) { document.removeEventListener("pointerdown", tts.tap, true); tts.tap = null; }
    ttsAbort();
  }
  // 文のハッシュ（Cache Storageのキー）
  async function ttsHash(text) {
    try {
      if (window.crypto && crypto.subtle) {
        const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
        return Array.from(new Uint8Array(d)).map(b => b.toString(16).padStart(2, "0")).join("");
      }
    } catch (e) {}
    let h = 2166136261; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return "f" + (h >>> 0).toString(16) + "_" + text.length;
  }
  const ttsKey = async text => new Request("https://tts.cache.local/" + await ttsHash(text));
  async function ttsCacheGet(text) {
    try { if (!window.caches) return null; const c = await caches.open(TTS_CACHE); const r = await c.match(await ttsKey(text)); return r ? await r.arrayBuffer() : null; } catch (e) { return null; }
  }
  async function ttsCachePut(text, ab) {
    try { if (!window.caches) return; const c = await caches.open(TTS_CACHE); await c.put(await ttsKey(text), new Response(new Blob([ab], { type: "audio/wav" }), { headers: { "Content-Type": "audio/wav" } })); } catch (e) {}
  }
  async function ttsPrune() { // 増えすぎたら古いものから消す
    try { if (!window.caches) return; const c = await caches.open(TTS_CACHE); const ks = await c.keys(); if (ks.length > 600) for (const k of ks.slice(0, ks.length - 500)) await c.delete(k); } catch (e) {}
  }
  async function ttsDecode(ab) {
    if (!nv.audio) throw new Error("no audio ctx");
    const copy = ab.slice(0);
    return await new Promise((res, rej) => { const p = nv.audio.decodeAudioData(copy, res, rej); if (p && p.then) p.then(res, rej); });
  }
  // 起動した位置の区間（時刻、GPSが使えればGPS）。これより前の駅のパーツは使わない（1.11.1）
  function startFloor() {
    try { const l = nv.ev && nv.ev.length ? locate() : null; return l && l.k != null ? Math.max(0, l.k) : 0; } catch (e) { return 0; }
  }
  // 先に作っておくパーツ（1.11.0）。「次は」「停車」「n両」と、各駅の駅名。列車を選んだ時点で全駅ぶん。現在の区間に近い順（1.7.0）
  // 同じパーツは1つだけ（フェーズをまたいで使い回す）
  function ttsWanted() {
    const out = [], seen = new Set(), ev = nv.ev; if (!ev || !ev.length) return out;
    const cars = nv.cars, add = t => { if (t && !seen.has(t)) { seen.add(t); out.push(t); } };
    const n = ev.length - 1, lo = Math.min(Math.max(0, nv.startK || 0), Math.max(0, n - 1)); // 開始位置より前の区間は作らない（1.11.1）
    const m = n - lo, c = Math.min(Math.max(lo, nv.curK || 0), Math.max(lo, n - 1));
    for (let q = 0; q < m; q++) {
      const j = lo + ((c - lo + q) % m); // 今の区間から先へ。最後まで行ったら、開始位置の区間まで戻る（その手前は作らない）
      ["depart", "brake", "pfend", "mid"].forEach(ph => (partsFor(ph, ev[j + 1].name, cars) || []).forEach(add));
      // 地点トリガー音声の読み上げ文も先に作る（既存ファイルがある分は不要）
      (nv.points || []).forEach(p => { if (!p.audioUrl && p.text &&
        (pointSegIndex(p) === j || (isStopPoint(p) && pointStationIndex(p) === j))) add(p.text); });
    }
    return out;
  }
  // 生成を進める（同時1本。キャッシュにあれば読み込み、無ければ /tts）
  async function ttsPump() {
    if (!ttsEnabled() || !nv.stops || tts.busy || tts.preloading) return;
    tts.busy = true;
    const myTok = nv.token;
    try {
      for (let guard = 0; guard < 200; guard++) {
        if (!ttsEnabled() || !nv.stops || nv.token !== myTok) break;
        const text = ttsWanted().find(t => !tts.mem.has(t) && !(tts.fail.get(t) > Date.now()) && !(tts.have.has(t) && !nv.audio));
        if (!text) break;
        let ab = null;
        if (CUSTOM_PART_URLS[text]) { // 自前音声を優先。失敗したら下の合成へフォールバック（1.16.2）
          try { ab = await customPartData(text); tts.have.add(text); } catch (e) { ab = null; }
        }
        if (!ab) ab = await ttsCacheGet(text);
        if (ab) tts.have.add(text);
        if (!ab) {
          if (!tts.ready) break; // APIがまだ起きていない
          const ctl = new AbortController(); tts.inflight = { text, ctl };
          const timer = setTimeout(() => ctl.abort(), TTS_TIMEOUT);
          try {
            const r = await fetch(tts.base + "/tts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }), signal: ctl.signal, cache: "no-store" });
            if (!r.ok) throw new Error("HTTP " + r.status);
            ab = await r.arrayBuffer();
            if (!ab.byteLength) throw new Error("empty");
            await ttsCachePut(text, ab); tts.have.add(text);
          } catch (e) {
            const stale = !ttsWanted().includes(text); // 駅を飛ばして不要になった要求の中止は失敗扱いにしない
            if (!stale) {
              tts.fail.set(text, Date.now() + 30000);
              if (e && (e.name === "AbortError" || e.name === "TypeError")) { tts.ready = false; renderBtns(); ttsHealth(); } // 寝てしまった可能性: /healthで見直す
            }
            ab = null;
          } finally { clearTimeout(timer); tts.inflight = null; }
        }
        if (ab && nv.audio) { try { tts.mem.set(text, await ttsDecode(ab)); } catch (e) { tts.fail.set(text, Date.now() + 30000); } } // AudioContext が無い間はキャッシュ保存だけ（タップ後にデコード）
      }
    } finally { tts.busy = false; ttsCfgStatus(); }
  }
  // 周期処理から呼ぶ: 駅を飛ばして不要になった要求は破棄し、先行生成を続ける
  function ttsTouch() {
    if (!ttsEnabled()) return;
    if (tts.inflight && !ttsWanted().includes(tts.inflight.text)) ttsAbort();
    ttsPump();
  }
  // 開始画面用（1.9.0）: その列車で使う文を全部、キャッシュ保存＋デコード済みまで仕上げる。進み具合を onp(done,total,failed) で知らせる
  async function ttsPreloadAll(onp) {
    const myTok = nv.token;
    const list = ttsWanted();
    let done = 0, failed = 0;
    tts.preloading = true;
    try {
      for (const text of list) {
        if (nv.token !== myTok || nv.preloadAbort || !nv.stops) return { aborted: true, done, total: list.length, failed };
        if (!tts.mem.has(text)) {
          let ab = null;
          if (CUSTOM_PART_URLS[text]) { // 自前音声を優先（サーバー待ちなし）。失敗したら下へ（1.16.2）
            try { ab = await customPartData(text); } catch (e) { ab = null; }
          }
          if (!ab) ab = await ttsCacheGet(text);
          if (!ab) {
            let waited = 0;
            while (!tts.ready && waited < 120000) {
              if (nv.token !== myTok || nv.preloadAbort || !nv.stops) return { aborted: true, done, total: list.length, failed };
              await new Promise(r => setTimeout(r, 1000)); waited += 1000;
              if (onp) onp(done, list.length, failed);
            }
            if (!tts.ready) return { notReady: true, done, total: list.length, failed };
            try {
              const r = await ttsFetch("/tts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) }, TTS_TIMEOUT);
              if (!r.ok) throw new Error("HTTP " + r.status);
              ab = await r.arrayBuffer();
              if (!ab.byteLength) throw new Error("empty");
              await ttsCachePut(text, ab);
            } catch (e) { failed++; if (onp) onp(done, list.length, failed); continue; }
          }
          tts.have.add(text);
          if (nv.audio) { try { tts.mem.set(text, await ttsDecode(ab)); } catch (e) { /* キャッシュにはあるので再生時に読む */ } }
        }
        done++; if (onp) onp(done, list.length, failed);
      }
      return { done, total: list.length, failed };
    } finally { tts.preloading = false; }
  }

  // ---------- 時刻列（停車する駅だけ） ----------
  function buildEvents(stops) {
    const ev = []; let prev = -1;
    stops.forEach((s, i) => {
      const last = i === stops.length - 1;
      if (!last && i > 0 && (s.pass === true || (!s.type && !s.bound && s.pass !== false))) return; // 通過
      const a0 = ttToSec(s.arr || s.dep, s.arr ? s.arrSec : s.depSec);
      const d0 = ttToSec(s.dep || s.arr, s.dep ? s.depSec : s.arrSec);
      if (a0 === null) return;
      let a = a0, d = d0;
      while (a < prev) a += 86400;
      while (d < a) d += 86400;
      prev = d;
      ev.push({ a, d: last ? a : d, i, name: s.station });
    });
    return ev;
  }

  // 位置：{kind:"wait"|"stop"|"run", k, E, R, dur}
  function locate(nowSec, ev) {
    if (!ev.length) return null;
    for (const n of [nowSec, nowSec + 86400]) {
      for (let k = 0; k < ev.length; k++) {
        const e = ev[k], nx = ev[k + 1];
        const stopEnd = nx ? Math.max(e.d, e.a + 20) : e.a + 180;
        if (n >= e.a && n <= stopEnd) return { kind: "stop", k };
        if (nx && n > stopEnd && n < nx.a) return { kind: "run", k, E: n - stopEnd, R: nx.a - n, dur: nx.a - stopEnd };
      }
      if (n < ev[0].a && n > ev[0].a - 600) return { kind: "wait", k: 0 };
    }
    return null;
  }

  const BRAKE_DIST = 500;
  const MID_DIST = 200; // ④の判定に入る距離（m）
  const MID_KMH = 25;   // ④を始める速度（km/h以下）
  function nowSec() { const d = new Date(); return (d.getHours() * 60 + d.getMinutes()) * 60 + d.getSeconds(); }

  // ---------- GPS（常にGPSで動かす。測位できない間（地下など）は時刻で代わりに判定） ----------
  const coordCache = new Map(); // 正規化した駅名 → [{lat,lon}...]（同名駅の候補）
  function dist(a, b) {
    const R = 6371000, rad = x => x * Math.PI / 180;
    const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function normName(n) { return typeof ttNormStation === "function" ? ttNormStation(n) : String(n || "").replace(/駅$/, ""); }

  // 駅の座標を取る（HeartRails：現在地検索と同じAPI）。同名の駅が複数あれば、基準の位置に一番近いものを選ぶ
  function fetchCoords(name) {
    const key = normName(name);
    if (coordCache.has(key)) return Promise.resolve(coordCache.get(key));
    const q = encodeURIComponent(String(name).replace(/駅$/, ""));
    return fetch(`https://express.heartrails.com/api/json?method=getStations&name=${q}`)
      .then(r => r.json())
      .then(d => {
        const list = ((d.response && d.response.station) || []).map(x => ({ lat: Number(x.y), lon: Number(x.x) })).filter(c => isFinite(c.lat) && isFinite(c.lon));
        coordCache.set(key, list);
        return list;
      })
      .catch(() => { coordCache.set(key, []); return []; });
  }
  // 手前の駅の座標（または現在地）に一番近い候補を、その停車駅の座標に決める
  function resolveCoords() {
    const ev = nv.ev; if (!ev) return;
    let ref = nv.pos ? { lat: nv.pos.lat, lon: nv.pos.lon } : null;
    for (let k = 0; k < ev.length; k++) {
      const cands = coordCache.get(normName(ev[k].name));
      if (!cands) { ev[k].c = null; continue; }
      if (!cands.length) { ev[k].c = null; continue; }
      const c = ref ? cands.reduce((b, x) => dist(ref, x) < dist(ref, b) ? x : b, cands[0]) : cands[0];
      ev[k].c = c; ref = c;
    }
  }
  async function loadCoords(token) {
    for (const e of nv.ev) {
      if (nv.token !== token) return;
      if (!coordCache.has(normName(e.name))) { await fetchCoords(e.name); resolveCoords(); }
    }
    resolveCoords();
  }
  function startGps() {
    stopGps();
    nv.pos = null; nv.speed = null; nv.fixAt = 0; nv.acc = 9999;
    if (!navigator.geolocation) { setGpsMsg("この端末ではGPSが使えません（時刻で判定）"); return; }
    setGpsMsg("GPS測位中…");
    nv.watchId = navigator.geolocation.watchPosition(p => onFix(p.coords, p.timestamp || Date.now()),
      err => setGpsMsg(err && err.code === 1 ? "位置情報が許可されていません（時刻で判定）" : "GPSを取得できません（時刻で判定）"),
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 20000 });
  }
  function stopGps() {
    if (nv.watchId != null && navigator.geolocation) navigator.geolocation.clearWatch(nv.watchId);
    nv.watchId = null;
  }
  function setGpsMsg(m) { const e = document.getElementById("tnGpsMsg"); if (e) e.textContent = m; }
  function onFix(c, t) {
    const cur = { lat: c.latitude, lon: c.longitude };
    let speed = (typeof c.speed === "number" && !isNaN(c.speed)) ? c.speed : null;
    if (speed === null && nv.pos && t > nv.fixAt) speed = dist(nv.pos, cur) / ((t - nv.fixAt) / 1000);
    nv.pos = cur; nv.speed = speed == null ? 0 : speed; nv.fixAt = Date.now(); nv.acc = c.accuracy || 0;
    if (!nv.coordsResolvedWithPos) { nv.coordsResolvedWithPos = true; resolveCoords(); }
    tick();
  }
  function gpsFresh() { return nv.pos && Date.now() - nv.fixAt < 20000 && nv.acc <= 150; }

  // ---------- デバッグ：GPSなしのシミュレーション ----------
  function segLen(k) {
    const a = nv.ev[k], b = nv.ev[k + 1];
    return a && b && a.c && b.c ? Math.max(300, Math.round(dist(a.c, b.c))) : 1500;
  }
  function simClearSpoken(k) { [...nv.spoken].forEach(x => { if (x.endsWith(":" + k)) nv.spoken.delete(x); }); if (nv.midK === k) nv.midK = -1; }
  function simSetOn(on) {
    const m = nv.sim;
    m.on = on; clearInterval(m.timer); m.timer = null;
    if (on) {
      nv.spoken = new Set(); nv.lastMid = 0; nv.midK = -1; nv.pointArmed = new Set(); nv.pointPending = [];
      m.k = 0; m.mode = "stop"; m.dwell = 0; m.run = false; m.L = segLen(0); m.D = m.L; m.v = 0;
      m.timer = setInterval(simStep, 200);
      loadPoints(nv.token); // 登録したての地点も拾う（1.14.6）
    }
    simUi(); tick();
  }
  function simJump(d) {
    const m = nv.sim; if (!m.on) simSetOn(true);
    m.k = Math.max(0, Math.min(nv.ev.length - 2, m.k + d));
    m.L = segLen(m.k); m.D = m.L; m.v = 0; m.t = 0; m.mode = "run"; m.dwell = 0;
    simClearSpoken(m.k); nv.lastMid = 0; simUi(); tick();
  }
  function simStep() {
    const m = nv.sim; if (!m.on || !m.run || !nv.stops) return;
    const dt = 0.2 * m.mult, vmax = Math.min(m.kmh / 3.6, 33);
    if (m.mode === "stop") {
      m.dwell += dt;
      if (m.dwell >= 6 && m.k < nv.ev.length - 1) { m.mode = "run"; m.L = segLen(m.k); m.D = m.L; m.v = 0; m.t = 0; simClearSpoken(m.k); }
    } else {
      m.t += dt;
      const brake = m.v * m.v / (2 * 0.9) + 10;
      if (m.D <= brake) m.v = Math.max(1.5, m.v - 0.9 * dt); else m.v = Math.min(vmax, m.v + 0.9 * dt);
      m.D -= m.v * dt;
      if (m.D <= 0.5) { m.D = 0; m.v = 0; m.mode = "stop"; m.k++; m.dwell = 0; if (m.k >= nv.ev.length - 1) m.run = false; }
    }
    simUi(); tick();
  }
  function simLoc() {
    const m = nv.sim;
    nv.src = "gps";
    if (m.mode === "stop") return { kind: "stop", k: m.k, src: "gps" };
    return { kind: "run", k: m.k, D: m.D, v: m.v, t: m.t, src: "gps" };
  }
  function simUi() {
    const m = nv.sim, q = id => document.getElementById(id);
    if (!q("dbgOn")) return;
    q("dbgOn").textContent = m.on ? "ON" : "OFF"; q("dbgOn").classList.toggle("on", m.on);
    q("dbgPlay").textContent = m.run ? "⏸ 一時停止" : "▶ 自動走行"; q("dbgPlay").classList.toggle("on", m.run);
    document.querySelectorAll("#tnDbg .mu").forEach(b => b.classList.toggle("on", Number(b.dataset.m) === m.mult));
    const a = nv.ev[m.k], b = nv.ev[m.k + 1];
    q("dbgSegLbl").textContent = a ? `${m.mode === "stop" ? "停車中：" : "区間："}${a.name}${b ? " → " + b.name : ""}（駅間 約${m.L || segLen(m.k)}m${a.c && b && b.c ? "" : "・座標なしの仮の長さ"}）` : "";
    q("dbgD").max = m.L || segLen(m.k); if (m.mode === "run") q("dbgD").value = Math.round(m.D);
    q("dbgDv").textContent = `${Math.round(m.D)}m`; q("dbgVv").textContent = `${Math.round(m.on && m.mode === "run" ? m.v * 3.6 : m.kmh)}km/h`;
  }

  // ---------- 位置の判定 ----------
  // 返り値：{kind:"wait"|"stop"|"run"|"end", k, D(次の停車駅までの距離m or null), R(時刻での残り秒 or null), t(発車からの秒), v, src}
  function timeLocate(n, ev) {
    if (!ev.length) return null;
    for (const nn of [n, n + 86400]) {
      for (let k = 0; k < ev.length; k++) {
        const e = ev[k], nx = ev[k + 1];
        const stopEnd = nx ? Math.max(e.d, e.a + 20) : e.a + 180;
        if (nn >= e.a && nn <= stopEnd) return { kind: "stop", k };
        if (nx && nn > stopEnd && nn < nx.a) return { kind: "run", k, t: nn - stopEnd, R: nx.a - nn, dur: nx.a - stopEnd };
      }
      if (nn < ev[0].a && nn > ev[0].a - 600) return { kind: "wait", k: 0 };
    }
    return null;
  }

  // 現在位置を区間 a→b に射影する。along: a から進んだ距離(m)、perp: 線分までの距離(m)、len: 駅間距離(m)
  function segProjection(pos, a, b) {
    const kx = 111320 * Math.cos(a.lat * Math.PI / 180), ky = 110540;
    const px = (pos.lon - a.lon) * kx, py = (pos.lat - a.lat) * ky;
    const bx = (b.lon - a.lon) * kx, by = (b.lat - a.lat) * ky;
    const L2 = bx * bx + by * by;
    if (!L2) return null;
    const t = (px * bx + py * by) / L2;
    const tc = Math.max(0, Math.min(1, t));
    return { along: t * Math.sqrt(L2), perp: Math.hypot(px - bx * tc, py - by * tc), len: Math.sqrt(L2) };
  }
  // GPS復帰時の区間の再判定。切れている間に駅を通過していると seg が古いまま残るため、
  // 現在位置が整合する区間（切断前の区間〜時刻判定の次の区間）を探して seg を合わせる。
  // 整合する区間が見つかれば true。無ければ false（次の測位で再試行する）。
  function resyncSeg(tl) {
    const ev = nv.ev, seg = nv.seg;
    if (!seg || !nv.pos) return false;
    const v = nv.speed || 0;
    const kMax = Math.min(ev.length - 2, Math.max(seg.k, tl && tl.k != null ? tl.k + 1 : seg.k + 2));
    let best = null;
    for (let k = seg.k; k <= kMax; k++) {
      const a = ev[k], b = ev[k + 1];
      if (!a.c || !b.c) continue;
      const pr = segProjection(nv.pos, a.c, b.c);
      if (!pr) continue;
      if (pr.along < -300 || pr.along > pr.len + 300) continue; // 区間の前後300mまで許容
      // 路線から離れすぎ。環状線西側のように大きく迂回する区間では直線から数km離れるため、
      // 許容幅は区間長に比例させる（短い区間では狭く、長い区間では広く）。
      if (pr.perp > Math.max(1500, pr.len * 0.7)) continue;
      const score = pr.perp + (tl && tl.k != null ? Math.abs(k - tl.k) * 200 : 0);
      if (!best || score < best.score) best = { k, score };
    }
    if (!best) return false;
    const k = best.k, a = ev[k], b = ev[k + 1];
    let next;
    if (v < 2 && b.c && dist(nv.pos, b.c) < 200) next = { k: k + 1, atStop: true, depAt: Date.now() };
    else if (v < 2 && a.c && dist(nv.pos, a.c) < 200) next = { k, atStop: true, depAt: Date.now() };
    // 走行中は速度基準を現在速度に置く（発車アナウンスを今さら言い直さない）
    else next = { k, atStop: false, depAt: Date.now(), baseV: v };
    if (next.k === seg.k && next.atStop === seg.atStop) return true;
    nv.seg = next;
    nv.spoken = new Set(); nv.lastMid = 0; nv.midK = -1; nv.zeroSince = 0;
    nv.stopMinV = next.atStop ? v : null;
    nv.pointArmed = new Set(); nv.pointPending = [];
    return true;
  }

  function locate() {
    if (nv.sim.on) return simLoc();
    const ev = nv.ev, n = nowSec();
    const tl = timeLocate(n, ev);
    nv.src = "time";
    if (!ev.length) return null;
    // GPSが使えない時（地下・未許可）は時刻のみ
    if (!gpsFresh()) { nv.gpsWasFresh = false; return tl; }
    resolveCoords();
    // GPSが切れていた間（地下など）に駅を通過していると、区間が古いまま残り、復帰した瞬間に
    // 次駅表示が前の駅へ巻き戻る。復帰後は現在位置から区間を再判定できるまで毎回試みる
    // （復帰直後の測位は精度が悪いことがあるため、1回で決め打ちしない）。
    if (!nv.gpsWasFresh && (!nv.seg || resyncSeg(tl))) nv.gpsWasFresh = true;
    // 初期位置：最初は時刻の判定を採用
    if (nv.seg == null) nv.seg = tl && tl.k != null ? { k: tl.k, atStop: !tl.kind || tl.kind !== "run", depAt: Date.now(), baseV: 0 } : { k: 0, atStop: true, depAt: Date.now(), baseV: 0 };
    const seg = nv.seg, v = nv.speed || 0;
    // どこかの停車駅の近くで止まっていれば、そこにいると確定する（折り返し・遅延で時刻と食い違った時の補正）
    for (let j = 0; j < ev.length; j++) {
      if (ev[j].c && dist(nv.pos, ev[j].c) < 200 && v < 2 && (Math.abs(j - seg.k) <= 3)) {
        if (!(seg.k === j && seg.atStop)) { nv.seg = { k: j, atStop: true, depAt: Date.now() }; nv.spoken = new Set(); nv.lastMid = 0; nv.midK = -1; nv.stopMinV = v; nv.zeroSince = 0; }
        break;
      }
    }
    const sg = nv.seg;
    const cur = ev[sg.k], nxt = ev[sg.k + 1];
    if (!nxt && sg.atStop) { nv.src = "gps"; return { kind: "stop", k: sg.k, src: "gps" }; }
    if (sg.atStop) {
      if (nv.stopMinV == null || v < nv.stopMinV) nv.stopMinV = v; // 停車中の最低速度（発車アナウンスの基準）
      if (cur.c && dist(nv.pos, cur.c) > 200) { nv.seg = { k: sg.k, atStop: false, depAt: Date.now(), baseV: nv.stopMinV == null ? v : nv.stopMinV }; nv.zeroSince = 0; }
      else { nv.src = "gps"; return { kind: "stop", k: sg.k, src: "gps" }; }
    }
    const sg2 = nv.seg;
    const nn = ev[sg2.k + 1];
    if (!nn) return tl;
    if (!nn.c) return tl; // 次の駅の座標が取れていない間は時刻で代用
    const D = Math.max(0, dist(nv.pos, nn.c) - carOffset()); // 自分が先頭にいる扱い（号車ぶん前へ）
    // 次駅まで500m以内で速度ゼロが3秒続いたら、座標点から200m以上離れていても停車と確定する
    if (D <= BRAKE_DIST && v < 2) {
      if (!nv.zeroSince) nv.zeroSince = Date.now();
      else if (Date.now() - nv.zeroSince >= 3000) {
        nv.seg = { k: sg2.k + 1, atStop: true, depAt: Date.now() };
        nv.spoken = new Set(); nv.lastMid = 0; nv.midK = -1; nv.zeroSince = 0; nv.stopMinV = v;
        nv.src = "gps";
        return { kind: "stop", k: sg2.k + 1, src: "gps" };
      }
    } else nv.zeroSince = 0;
    nv.src = "gps";
    return { kind: "run", k: sg2.k, D, v, baseV: sg2.baseV || 0, t: (Date.now() - sg2.depAt) / 1000, src: "gps" };
  }

  function phaseOf(loc) {
    if (!loc) return "idle";
    if (loc.kind === "wait") return "wait";
    if (loc.kind === "stop") return loc.k === nv.ev.length - 1 ? "end" : "stopped";
    const spokenDepart = nv.spoken.has("depart:" + loc.k);
    if (loc.src === "gps") {
      const v = loc.v || 0;
      const brakeD = BRAKE_DIST; // 停止制動の開始位置：駅の500m手前
      // ④ホーム中間：駅の手前200m以内で、速度が25km/h以下、かつ③を言い終えた後。一度始めたら停車まで続ける
      if (nv.midK === loc.k) return "mid";
      const slow = v * 3.6 <= MID_KMH;
      if (loc.D <= 45 || (loc.D <= MID_DIST && slow && nv.spoken.has("pfend:" + loc.k) && !nv.speaking)) { nv.midK = loc.k; return "mid"; }
      if (loc.D <= 130) return "pfend";
      const rose = v * 3.6 >= (loc.baseV || 0) * 3.6 + 10; // 発車時点の速度から10km/h上がったか
      if (!spokenDepart && rose) return "depart";
      if (loc.D <= brakeD) return "brake";
      return rose ? "depart" : "cruise";
    }
    const brakeAt = Math.min(30, loc.dur * 0.4), pfAt = Math.min(12, loc.dur * 0.2), midAt = Math.min(5, loc.dur * 0.08);
    if (loc.R <= midAt) return "mid";
    if (loc.R <= pfAt) return "pfend";
    if (!spokenDepart && loc.t <= 25) return "depart";
    if (loc.R <= brakeAt) return "brake";
    return loc.t <= 25 ? "depart" : "cruise";
  }

  // ---------- 地点トリガー音声（1.14.0） ----------
  // ポイント: {id, company, route, fromStation, toStation, lat, lon, remainM, text, audioUrl, enabled,
  //            types?, bounds?}  types/bounds は種別・行先の条件（配列。空・未設定なら条件なし）
  // 方向は fromStation -> toStation。remainM は地点から次駅までの距離（m、登録時に計算）。
  // しきい値は先頭基準 D に対する値。D 自体が GPS 残り距離−（号車−1）×20m（先頭基準）なので
  // しきい値は remainM そのまま（号車ぶんは D 側で適用済み。ここで引くと二重になる）。
  // GPS 残り距離で見た発火位置は remainM＋（号車−1）×20m（後ろの号車ほど GPS 残りが大きい時点で鳴る）。
  const pointThreshold = (remainM, carPos) => remainM;
  function pointSegIndex(p) { // この列車でポイントの区間が何番目の区間か（無ければ -1）
    if (isStopPoint(p)) return -1; // 停車中放送は区間放送ではない（1.16.25）
    const ev = nv.ev; if (!ev) return -1;
    for (let k = 0; k + 1 < ev.length; k++) {
      if (normName(ev[k].name) === normName(p.fromStation) && normName(ev[k + 1].name) === normName(p.toStation)) return k;
    }
    return -1;
  }
  function pointRouteOk(p, meta) { // 会社・路線が分かる時だけ絞る（分からなければ区間の駅名一致だけで判定）
    const norm = s => String(s || "").trim();
    if (meta.company && p.company && norm(meta.company) !== norm(p.company)) return false;
    if (meta.route && p.route) {
      const a = norm(meta.route), b = norm(p.route);
      if (a !== b && !a.includes(b) && !b.includes(a)) return false;
    }
    return true;
  }
  // 種別・行先の条件（1.14.3）。条件が空なら常にOK。列車側の値は区間の停車行と列車メタの両方を見る
  // （種別変更・行先変更のある列車でも、その区間の表記で判定できるように）。
  const condList = v => (Array.isArray(v) ? v : String(v || "").split(/[,、/／]/))
    .map(s => String(s || "").trim()).filter(Boolean);
  const normType = s => String(s || "").trim().replace(/^特急/, "");
  const normBound = s => String(s || "").trim().replace(/(行き|行|駅)$/, "");
  function pointCondOk(p, k) {
    const stop = (nv.ev && nv.ev[k] && nv.stops) ? nv.stops[nv.ev[k].i] : null;
    const splitVals = v => condList(v);
    const trainTypes = [...splitVals(stop && stop.type), ...splitVals(nv.meta && nv.meta.type),
      ...condList(nv.meta && nv.meta.types)];
    const lastName = nv.ev && nv.ev.length ? nv.ev[nv.ev.length - 1].name : "";
    const trainBounds = [...splitVals(stop && stop.bound), ...splitVals(nv.meta && nv.meta.bound),
      ...condList(nv.meta && nv.meta.bounds), ...(lastName ? [lastName] : [])];
    const types = condList(p.types);
    if (types.length) {
      const vals = trainTypes.length ? trainTypes : ["普通"]; // 種別が空の列車は普通扱い（表示と同じ）
      const ok = types.some(c => vals.some(v => {
        if (c.trim() === "特急") return v.trim().startsWith("特急"); // 「特急」単独は特急○○表記の列車だけ
        const a = normType(c), b = normType(v);
        return a && b && (a === b || a.includes(b) || b.includes(a));
      }));
      if (!ok) return false;
    }
    const bounds = condList(p.bounds);
    if (bounds.length) {
      const ok = bounds.some(c => trainBounds.some(v => normBound(c) && normBound(c) === normBound(v)));
      if (!ok) return false;
    }
    return true;
  }
  // ポイントの読み込み・再読込（1.14.7）。起動中は15秒ごと＋タブ復帰時＋手動ボタンで読み直し、
  // 登録したての地点音声を即座に反映する。再読込では armed／保留／発火済み（spoken）を保持して
  // 二重発火を防ぎ、取得失敗時は前のポイントのまま運転を続ける。
  async function loadPoints(token, manual) {
    if (nv.pointLoading) return;
    nv.pointLoading = true;
    try {
      const r = await fetch(POINTS_URL, { cache: "no-store" });
      if (!r.ok) { if (manual) nv.pointLog = "再読込失敗 HTTP " + r.status; if (nv.token === token) nv.condWanted = false; return; }
      const d = await r.json();
      if (nv.token !== token || !nv.stops) return;
      const next = (Array.isArray(d.points) ? d.points : [])
        .filter(p => {
          if (!p || p.enabled === false) return false;
          if (!(p.text || p.textJa || p.audioUrl || p.audioJaUrl || p.audioEnUrl || p.audioZhUrl || p.audioKoUrl ||
                (Array.isArray(p.parts) && p.parts.some(q => q && (q.audioUrl || q.text ||
                  (q.audio && Object.values(q.audio).some(Boolean))))))) return false;
          if (!pointRouteOk(p, nv.meta || {})) return false;
          if (isStopPoint(p)) { // 停車中放送はその駅が停車駅にあれば有効（1.16.25）
            const k = pointStationIndex(p);
            return k >= 0 && pointCondOk(p, k);
          }
          const k = pointSegIndex(p);
          return k >= 0 && pointCondOk(p, k);
        });
      const sig = JSON.stringify(next);
      const changed = sig !== nv.pointSig;
      // 初回読み込み後に初めて現れたポイントは「新規」として扱う（通過直後でも鳴らせるように）
      const fresh = nv.pointsLoaded ? next.filter(p => !nv.pointSeen.has(String(p.id))) : [];
      next.forEach(p => nv.pointSeen.add(String(p.id)));
      fresh.forEach(p => { if (!isStopPoint(p)) nv.pointFresh.add("point:" + p.id + ":" + pointSegIndex(p)); });
      nv.points = next;
      nv.condConfig = (d && d.condConfig) || null; // 会社別設定（再生順・扉パーツ・スポット。1.16.9）
      nv.pointSig = sig;
      nv.pointsLoaded = true;
      updateCondBtn(); // 地点放送の有無で車掌ボタンの表示を切り替える（1.16.3）
      // 「車掌タブレット」ボタンから開いた時は、地点データが揃った時点で
      // 車掌モードへ入る（1.16.20。流せる地点放送が無ければ入らない）
      if (nv.condWanted) { nv.condWanted = false; if (condHasPoints()) setConductor(true); }
      if (nv.cond && nv.cond.on) { nv.cond.sig = ""; renderCond(nv.lastLoc, nv.lastPhase); }
      // 保留分は新しい登録内容（音声・地点）に差し替え、消えたポイントの保留は捨てる
      nv.pointPending = nv.pointPending.flatMap(x => {
        const p = next.find(q => String(q.id) === String(x.p.id));
        if (!p) return [];
        const thr = (typeof p.remainM === "number" && isFinite(p.remainM)) ? pointThreshold(p.remainM, getCarPos()) : x.thr;
        return [{ key: x.key, k: x.k, p, thr }];
      });
      if (changed || manual) nv.pointLog = `再読込 ${next.length}件` + (fresh.length ? `（新規${fresh.length}件）` : "");
      next.forEach(p => { [p.audioUrl, p.audioJaUrl, p.audioEnUrl, p.audioZhUrl, p.audioKoUrl,
        p.audioTransferJaUrl, p.audioTransferEnUrl, p.audioTransferZhUrl, p.audioTransferKoUrl,
        ...(Array.isArray(p.parts) ? p.parts.flatMap(q => q ? [q.audioUrl,
          ...(q.audio ? Object.values(q.audio) : [])] : []) : [])]
        .forEach(u => { if (u) preloadPointAudio(u); }); }); // 新規音声も先読み
      // 会社別パーツ（扉・スポット）の音声も先読み
      const cfgs = (nv.condConfig && nv.condConfig.companies) || {};
      Object.values(cfgs).forEach(c => {
        ["left", "right"].forEach(side => COND_LANGS.forEach(([lang]) => {
          const part = c.door && c.door[side] && c.door[side][lang];
          if (part && part.audioUrl) preloadPointAudio(part.audioUrl);
        }));
        (c.spots || []).forEach(sp => Object.values(sp.audio || {}).forEach(u => { if (u) preloadPointAudio(u); }));
      });
      ttsPump(); // 読み上げ文の先行生成
      tick(); // 新規ポイントが現在区間なら、すぐ判定に回す
    } catch (e) { if (manual) nv.pointLog = "再読込失敗: " + (e && e.message); if (nv.token === token) nv.condWanted = false; /* 取れなければ前のポイントで通常運転 */ }
    finally { nv.pointLoading = false; }
  }
  // Google ドライブの共有リンクは閲覧ページ（HTML）が返って音声として読めないため、
  // ファイルIDを取り出して直リンクに変換する（1.14.5）。それ以外のURLはそのまま。
  function pointAudioUrl(url) {
    const s = String(url || "").trim();
    const m = s.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?[^#]*\bid=)([\w-]+)/)
      || s.match(/drive\.usercontent\.google\.com\/download\?[^#]*\bid=([\w-]+)/);
    return m ? `https://drive.usercontent.google.com/download?id=${m[1]}&export=download&confirm=t` : s;
  }
  // 既存音声ファイルの先読み（Cache Storage にも入れる。キーは文のキャッシュと衝突しない形）
  function preloadPointAudio(rawUrl) {
    const url = pointAudioUrl(rawUrl);
    if (nv.pointAudio.has(url)) return nv.pointAudio.get(url);
    const job = (async () => {
      let ab = await ttsCacheGet("file:" + url);
      if (!ab) {
        const r = await fetch(url);
        if (!r.ok) throw new Error("HTTP " + r.status);
        ab = await r.arrayBuffer();
        if (!ab.byteLength) throw new Error("empty");
        await ttsCachePut("file:" + url, ab);
      }
      return ab;
    })();
    nv.pointAudio.set(url, job);
    job.catch(() => nv.pointAudio.delete(url)); // 失敗したら次回また試す
    return job;
  }
  // 地点放送専用の再生系統（1.14.8）。フェーズ放送（nv.curSrcs / nv.speaking / sayTok）には
  // 一切触れないので、フェーズ放送と重なって鳴る。フェーズ側の cancelSpeech でも止まらない。
  function playPointBuffer(buf, label, norm) {
    try {
      const ctx = nv.audio, tr = trimInfo(buf), src = ctx.createBufferSource();
      src.buffer = buf;
      if (norm) {
        // 登録音声は車掌モードと同じ音量均等化（1.16.18）。合成文の
        // 読み上げバッファ（sayPointText）には掛けない。
        const vol = (nv.cond && nv.cond.playing) ? nv.cond.volume / 5 : 1;
        connectNormAudio(src, normGain(buf, tr.off, tr.off + tr.dur) * vol, ctx.currentTime + 0.03, tr.dur);
      } else if (nv.cond && nv.cond.playing && nv.cond.volume !== 5) {
        const g = ctx.createGain(); g.gain.value = nv.cond.volume / 5;
        src.connect(g); g.connect(pipAudioTarget());
      } else src.connect(pipAudioTarget());
      nv.pointSrc = src; nv.pointSpeaking = true; nv.spokenAnything = true;
      src.onended = () => { if (nv.pointSrc === src) { nv.pointSrc = null; nv.pointSpeaking = false; } };
      src.start(ctx.currentTime + 0.03, tr.off, tr.dur);
      nv.pointLog = "再生開始" + (label ? " " + label : "");
      return true;
    } catch (e) { nv.pointSrc = null; nv.pointSpeaking = false; return false; }
  }
  // 地点放送の読み上げ文（音声ファイルが無い時）。合成パーツが用意できていれば別系統で重ねて鳴らし、
  // 無ければ端末の音声（フェーズが端末音声の時はキュー待ち・取消の対象になることがある）。
  function sayPointText(text) {
    const buf = tts.mem.get(text);
    if (buf && nv.audio && nv.audio.state === "running" && playPointBuffer(buf, text)) return;
    if (!window.speechSynthesis) { nv.pointSpeaking = false; return; }
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "ja-JP"; u.pitch = 1.2; u.rate = 1.0; u.volume = (nv.cond && nv.cond.playing) ? Math.min(1, nv.cond.volume / 5) : 1;
      const v = pickVoice(); if (v) u.voice = v;
      nv.pointSpeaking = true; nv.spokenAnything = true;
      u.onend = u.onerror = () => { nv.pointSpeaking = false; };
      speechSynthesis.speak(u); // cancel しない（フェーズ放送を止めない）
      nv.pointLog = "再生開始（端末音声）";
    } catch (e) { nv.pointSpeaking = false; }
  }
  // 地点放送が車掌場面のどれに割り当てられているか（中間分は null）
  function condSceneForPoint(p, k) {
    const pts = condSegmentPoints(k);
    const i = pts.findIndex(x => String(x.id) === String(p.id));
    if (i < 0) return null;
    if (pts.length === 1) return condSceneById("arr:" + (k + 1));
    if (i === 0) return condSceneById("post:" + k);
    if (i === pts.length - 1) return condSceneById("arr:" + (k + 1));
    return null;
  }
  // 保存設定で組み立てた項目列を、地点放送の別系統で順番に鳴らす（1.16.22）。
  // フェーズ放送とは重なってよく、地点放送同士は1件ずつ（従来どおり）。
  async function pointPlayItems(items, label) {
    const my = nv.pointTok = (nv.pointTok || 0) + 1;
    nv.pointSpeaking = true;
    try {
      if (!nv.pointBufs) nv.pointBufs = new Map();
      for (const it of items) {
        if (!it.url) continue;
        const url = pointAudioUrl(it.url);
        let buf = nv.pointBufs.get(url);
        if (!buf) { buf = await ttsDecode(await preloadPointAudio(it.url)); nv.pointBufs.set(url, buf); }
        it._buf = buf;
        const range = condRange(buf, it.from, it.to);
        it._normGain = normGain(buf, range.off, range.off + range.dur);
      }
      if (nv.audio && nv.audio.state !== "running") { try { await Promise.race([nv.audio.resume(), new Promise(r => setTimeout(r, 1500))]); } catch (e) {} }
    } catch (e) { /* 取れない音声はテキスト読み上げへ回す */ }
    if (nv.pointTok !== my) return;
    let i = 0;
    const next = () => {
      if (nv.pointTok !== my) return;
      while (i < items.length && !condItemAllowed(items[i])) i++;
      if (i >= items.length) { nv.pointSrc = null; nv.pointSpeaking = false; return; }
      const it = items[i++];
      const range = it._buf ? condRange(it._buf, it.from, it.to) : null;
      if (range && nv.audio && nv.audio.state === "running") {
        if (range.dur <= 0.05) { next(); return; }
        const src = nv.audio.createBufferSource();
        src.buffer = it._buf;
        const startAt = nv.audio.currentTime + 0.03;
        connectNormAudio(src, it._normGain || 1, startAt, range.dur);
        nv.pointSrc = src; nv.spokenAnything = true;
        src.onended = () => { if (nv.pointSrc === src) nv.pointSrc = null; next(); };
        src.start(startAt, range.off, range.dur);
        nv.pointLog = "再生開始（保存設定）" + (label ? " " + label : "");
        return;
      }
      const parts = it.tts && it.tts.length ? it.tts
        : it.text ? it.text.split(/(?<=。)/).filter(Boolean) : [];
      if (!parts.length) { next(); return; }
      const text = parts.join("");
      const buf = tts.mem.get(text);
      if (buf && nv.audio && nv.audio.state === "running") {
        const tr = trimInfo(buf), src = nv.audio.createBufferSource();
        src.buffer = buf; src.connect(pipAudioTarget());
        nv.pointSrc = src; nv.spokenAnything = true;
        src.onended = () => { if (nv.pointSrc === src) nv.pointSrc = null; next(); };
        src.start(nv.audio.currentTime + 0.03, tr.off, tr.dur);
        return;
      }
      if (!window.speechSynthesis) { next(); return; }
      try {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "ja-JP"; u.pitch = 1.2; u.rate = 1.0;
        const v = pickVoice(); if (v) u.voice = v;
        nv.spokenAnything = true;
        u.onend = u.onerror = () => next();
        speechSynthesis.speak(u);
      } catch (e) { next(); }
    };
    next();
  }
  // 発車前放送の自動再生（車掌モード外・保存設定がある時だけ。1.16.22）
  function condPreAutoItems(scene) {
    const sel = condPreSelection(scene);
    if (!sel) return null;
    let items;
    if (sel.type === "stop") items = sel.points.flatMap(pt => condPointPlan(scene, pt));
    else if (sel.type === "point") items = condPointPlan(scene, sel.point);
    else {
      const langs = COND_LANGS.some(([k]) => nv.cond.langs[k]) ? nv.cond.langs
        : { ja: true, en: false, zh: false, ko: false };
      items = condSpotItems(sel.spot, langs).map(it => ({ ...it, sceneId: scene.id }));
    }
    items = items.concat(condAddedItems(scene));
    return items.filter(condItemAllowed).length ? items : null;
  }
  function checkPreAuto(loc) {
    if (!nv.voiceOn || !nv.cond || nv.cond.on || nv.condWanted) return;
    if (!loc || !nv.ev || loc.k >= nv.ev.length - 1) return;
    const k = loc.k, scene = condSceneById("pre:" + k);
    const sel = scene ? condPreSelection(scene) : null;
    if (!scene || !sel) return;
    // 手動選択の発車前放送は保存設定がある時だけ。登録済みの停車中放送は
    // 保存設定が無い列車でも自動再生する（1.16.25）。
    if (!nv.cond.restored && sel.type !== "stop") return;
    const key = "pre:" + k;
    if (nv.spoken.has(key)) return;
    let due = false;
    if (loc.kind === "stop" || loc.kind === "wait") {
      // 発車90秒前から（遅れて停車中ならそのまま）鳴らす
      let diff = (nv.ev[k].d - nowSec()) % 86400;
      if (diff < 0) diff += 86400;
      due = diff <= 90 || diff > 86400 - 600;
    } else if (loc.kind === "run") {
      due = (loc.E != null && loc.E <= 60); // 停車中に鳴らし切れなかった分は発車直後まで
    }
    if (!due || nv.pointSpeaking) return;
    const items = condPreAutoItems(scene);
    if (!items) { nv.spoken.add(key); return; }
    nv.spoken.add(key);
    pointPlayItems(items, scene.label);
  }
  async function sayPoint(p, k) {
    if (!nv.voiceOn) return;
    // 保存設定がある列車は、車掌モードと同じ計画で自動再生する（1.16.22）。
    // 言語・乗換（駅ごと）・扉方向・初期設定啓発・追加スポットを反映する。
    if (nv.cond && nv.cond.restored && typeof k === "number") {
      const scene = condSceneForPoint(p, k) || condSceneById("arr:" + (k + 1));
      if (scene) {
        const assigned = condSceneForPoint(p, k);
        let items = condPointPlan(scene, p);
        if (assigned) items = items.concat(condAddedItems(scene));
        if (items.filter(condItemAllowed).length) { pointPlayItems(items, condPointLabel(p)); return; }
      }
    }
    // パーツ構成のある地点は、保存設定が無い列車でも地点専用の順序で
    // 鳴らす（1.16.26。言語は既定の日英、乗換有り、扉は到着前＝左既定）。
    if (Array.isArray(p.parts) && p.parts.length && typeof k === "number") {
      const scene = condSceneForPoint(p, k) || condSceneById("arr:" + (k + 1)) ||
        { id: "arr:" + (k + 1), kind: "arr", k: k + 1 };
      const items = condPointPlan(scene, p);
      if (items.filter(condItemAllowed).length) { pointPlayItems(items, condPointLabel(p)); return; }
    }
    // 保存設定が無い列車でも、日英分割音声（audioJaUrl/audioEnUrl）は
    // 登録音声として再生する（1.16.24）。単一 audioUrl がある地点は
    // 従来経路のまま。取得に失敗した分は pointPlayItems 内で
    // テキスト読み上げへフォールバックする。
    if (!p.audioUrl && (p.audioJaUrl || p.audioEnUrl)) {
      const items = [];
      if (p.audioJaUrl) items.push({ url: p.audioJaUrl, from: null, to: null, lang: "ja", label: "本編", text: p.textJa || p.text || "", kind: "main" });
      if (p.audioEnUrl) items.push({ url: p.audioEnUrl, from: null, to: null, lang: "en", label: "本編", text: p.textEn || "", kind: "main" });
      pointPlayItems(items, condPointLabel(p));
      return;
    }
    const my = nv.pointTok = (nv.pointTok || 0) + 1;
    nv.pointSpeaking = true; // 読み込み中に次の地点放送が重ならないように（地点同士は従来どおり1件ずつ）
    if (p.audioUrl && nv.audio) {
      try {
        const ab = await preloadPointAudio(p.audioUrl);
        if (nv.pointTok !== my) return;
        const buf = await ttsDecode(ab);
        if (nv.pointTok !== my) return;
        if (nv.audio.state !== "running") { try { await Promise.race([nv.audio.resume(), new Promise(r => setTimeout(r, 1500))]); } catch (e) {} }
        if (nv.pointTok !== my) return;
        if (nv.audio.state === "running" && playPointBuffer(buf, p.text || "地点音声", true)) return;
        nv.pointLog = "再生不可 audio=" + (nv.audio && nv.audio.state);
      } catch (e) { nv.pointLog = "取得/デコード失敗: " + (e && e.message); /* 読み上げ文へフォールバック */ }
      if (nv.pointTok !== my) return;
    }
    if (p.text) { sayPointText(p.text); return; }
    nv.pointSpeaking = false;
  }
  // 現在区間の残り距離 D（先頭基準）。GPS・シミュレーションは loc.D、時刻判定は駅間距離×残り時間比で推定
  function pointRemainD(loc) {
    if (loc.D != null) return loc.D;
    const a = nv.ev[loc.k], b = nv.ev[loc.k + 1];
    if (a && b && a.c && b.c && loc.dur > 0 && loc.R != null) return dist(a.c, b.c) * Math.max(0, loc.R) / loc.dur;
    return null;
  }
  function checkPoints(loc, phase) {
    if (!loc) return;
    checkPreAuto(loc); // 発車前放送（保存設定・車掌モード外。1.16.22）
    if (!(nv.points || []).length) return;
    if (loc.kind === "stop" || loc.kind === "wait") { // 手前駅に停車中から armed にする（区間開始直後の地点でも拾う。1.14.6）
      for (const p of nv.points) if (!isStopPoint(p) && pointSegIndex(p) === loc.k) nv.pointArmed.add("point:" + p.id + ":" + loc.k);
      return;
    }
    if (loc.kind !== "run") return;
    const D = pointRemainD(loc);
    if (D == null) return;
    const k = loc.k;
    // 車掌モード中、車掌放送に割り当てた地点放送は地点で自動再生しない（1.16.3。二重再生防止。
    // 車掌画面でタップして鳴らす。中間分など割り当てのない地点放送は従来どおり自動再生）
    const condAssigned = ((nv.cond && nv.cond.on) || nv.condWanted) ? condAssignedPointKeys() : null;
    // 発車前に選んだ地点放送は GPS 地点では鳴らさない（発車前で鳴らす。1.16.22）
    const preSel = nv.cond && nv.ev[k] ? condPreSelection({ kind: "pre", k, name: nv.ev[k].name }) : null;
    const prePointKey = preSel && preSel.type === "point" ? "point:" + preSel.point.id + ":" + k : null;
    // 区間が変わったら、前の区間の保留は捨てる
    nv.pointPending = nv.pointPending.filter(x => x.k === k && x.key !== prePointKey && !(condAssigned && condAssigned.has(x.key)));
    for (const p of nv.points) {
      if (isStopPoint(p) || pointSegIndex(p) !== k || !pointCondOk(p, k)) continue;
      const key = "point:" + p.id + ":" + k;
      if (nv.spoken.has(key) || nv.pointPending.some(x => x.key === key)) continue;
      let remainM = (typeof p.remainM === "number" && isFinite(p.remainM)) ? p.remainM : null;
      if (remainM == null) { // 登録時に計算できなかった分は、次駅の座標から求める
        const b = nv.ev[k + 1];
        if (b && b.c && isFinite(p.lat) && isFinite(p.lon)) remainM = dist({ lat: p.lat, lon: p.lon }, b.c);
        else continue;
      }
      const thr = pointThreshold(remainM, getCarPos());
      if (key === prePointKey) {
        if (D <= thr) { nv.spoken.add(key); nv.pointFresh.delete(key); }
        continue;
      }
      if (condAssigned && condAssigned.has(key)) {
        if (D <= thr) { nv.spoken.add(key); nv.pointFresh.delete(key); } // 通過分は自動再生済み扱い（車掌画面からは鳴らせる）
        continue;
      }
      if (D > thr + 20) { nv.pointArmed.add(key); nv.pointFresh.delete(key); continue; }
      if (D <= thr) {
        // 地点より手前で見ていた（armed）時だけ鳴らす。開始時点で既に過ぎていたら鳴らさない。
        // ただし起動中の再読込で初めて現れた新規ポイントは、通過直後（1500m以内）でも鳴らす（1.14.7）
        if (nv.pointArmed.has(key) || (nv.pointFresh.has(key) && D >= thr - 1500)) { nv.pointPending.push({ key, k, p, thr }); nv.pointLog = `保留 D=${Math.round(D)} thr=${Math.round(thr)}`; }
        else nv.spoken.add(key);
        nv.pointFresh.delete(key);
      }
    }
    // 保留分の再生（1.14.8: フェーズ放送と重なってもよいので、フェーズ・再生中で保留しない。
    // 到達したら即再生する。地点放送同士だけは従来どおり1件ずつ＝前の地点放送が終わるまで待つ）。
    // 大きく過ぎた分（地点から1500m超）は破棄する。
    if (!nv.pointSpeaking && nv.pointPending.length && D >= nv.pointPending[0].thr - 1500) {
      const x = nv.pointPending.shift();
      nv.spoken.add(x.key);
      sayPoint(x.p, x.k);
      return;
    }
    nv.pointPending = nv.pointPending.filter(x => {
      if (D < x.thr - 1500) {
        nv.spoken.add(x.key); nv.pointLog = `破棄 D=${Math.round(D)} thr=${Math.round(x.thr)}`; return false;
      }
      return true;
    });
  }

  // ---------- 周期処理 ----------
  function tick() {
    if (!nv.stops || nv.setup) return;
    const p2 = n => String(n).padStart(2, "0"), d = new Date();
    document.getElementById("tnClock").textContent = `${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`;
    render(locate());
  }

  function render(loc) {
    const ov = document.getElementById("tnOverlay");
    const ev = nv.ev;
    const phase = phaseOf(loc);
    const typeTxt = nv.meta.type || "普通";
    const nextIdx = loc ? Math.min(loc.k + 1, ev.length - 1) : 0;
    const nextName = ev[nextIdx] ? ev[nextIdx].name : "";
    const endName = ev[ev.length - 1] ? ev[ev.length - 1].name : "";

    const warn = phase === "brake", pf = phase === "pfend" || phase === "mid";
    ov.classList.toggle("brake", warn);
    ov.classList.toggle("platform", pf);
    ov.classList.toggle("flash", (warn || phase === "pfend") && nv.flash);
    const typeEl = document.getElementById("tnTypeTxt");
    if (warn) typeEl.textContent = "停車";
    else if (pf) typeEl.textContent = nv.cars ? `${nv.cars}` : "停車";
    else if (phase === "end") typeEl.textContent = "終点";
    else typeEl.textContent = typeTxt;
    document.getElementById("tnBound").textContent = (warn || pf || phase === "end" || !nv.meta.bound) ? "" : `${nv.meta.bound}行き`;
    // 停車中（始発待ち含む）は次駅を空欄にし、発車検知後（走行判定）に出す（1.14.2）
    const atStop = !loc || loc.kind !== "run";
    document.getElementById("tnNextLbl").textContent = (phase === "end" || atStop) ? "" : "次は";
    const shown = phase === "end" ? endName : atStop ? "" : nextName;
    document.getElementById("tnNextTxt").textContent = shown;
    // 次駅までの残り距離を右下に小さく m 単位・単位なしで（停車中・ブレーキ／ホーム中は出さない）
    const remainD = (!atStop && !warn && !pf) ? pointRemainD(loc) : null;
    const kmTxt = remainD != null && isFinite(remainD) ? `${Math.round(Math.max(0, remainD))}` : "";
    document.getElementById("tnNextKm").textContent = kmTxt;
    document.getElementById("tnNext").classList.toggle("fit", shown.length > 5);
    document.getElementById("tnLed").classList.toggle("blink", warn || pf);
    setGpsMsg(nv.sim.on ? "🛠 シミュレーション中" : nv.src === "gps" && gpsFresh() ? "📍 GPSで判定中" : (nv.watchId != null ? "GPS待ち（時刻で判定中）" : "時刻で判定中"));

    // 音声
    nv.lastLoc = loc;
    const k = loc ? loc.k : -1;
    nv.curK = loc ? loc.k : 0;
    if (loc && loc.k < (nv.startK || 0)) nv.startK = loc.k; // 手前に戻った（GPSの補正など）時は、その分も作る
    ttsTouch();
    const once = key => { if (nv.spoken.has(key)) return false; nv.spoken.add(key); return true; };
    const cars = nv.cars;
    if (nv.cond.on || nv.condWanted) { /* 車掌モード中（開く直前含む）はタブレット放送だけ。フェーズ放送は止める（1.16.0） */ }
    else if (phase === "depart" && nextName) { if (once("depart:" + k)) say(partsFor("depart", nextName, cars)); }
    else if (phase === "brake") { if (once("brake:" + k)) say(partsFor("brake", nextName, cars)); }
    else if (phase === "pfend") { if (once("pfend:" + k)) say(partsFor("pfend", nextName, cars)); }
    else if (phase === "mid") {
      // 停まるまで繰り返す（前の連呼が終わったらすぐ次を続ける。間は 0.3/2 秒の交互）
      if (!nv.speaking) say(partsFor("mid", nextName, cars), cars ? MID_GAPS_CARS : MID_GAPS);
    } else if (phase === "stopped" || phase === "end") {
      if (nv.spokenAnything) { cancelSpeech(); nv.spokenAnything = false; }
    }
    condAutoCheck(loc, phase); // 車掌モード放送方法「自動」の位置連動（1.16.23）
    checkPoints(loc, phase); // 地点トリガー音声（別系統。フェーズ放送と重なっても鳴る。1.14.8）
    renderCond(loc, phase); // 車掌モード表示（1.16.0）
    nv.lastPhase = phase;
    nv.view = {
      typeTxt: typeEl.textContent, mode: warn ? (nv.flash ? "brakeB" : "brakeA") : pf ? "pf" : "norm",
      bound: document.getElementById("tnBound").textContent, nextLbl: document.getElementById("tnNextLbl").textContent,
      nextTxt: shown, nextKm: kmTxt, no: document.getElementById("tnNo").textContent, cars: nv.cars, led: warn || pf
    };
    if (nv.pipOn) drawPip();
    const info = document.getElementById("dbgInfo");
    if (info && document.getElementById("tnDbg").classList.contains("show")) {
      info.textContent = `phase=${phase}  判定元=${nv.sim.on ? "シミュレーション" : nv.src}\n` +
        (loc && loc.kind === "run" ? `次駅まで ${loc.D != null ? Math.round(loc.D) + "m" : "(時刻判定) 残り" + Math.round(loc.R) + "秒"} / 速度 ${loc.v != null ? (loc.v * 3.6).toFixed(0) + "km/h" : "-"} / 発車から ${Math.round(loc.t || 0)}秒\n` : "") +
        `GPS: ${nv.pos ? nv.pos.lat.toFixed(5) + "," + nv.pos.lon.toFixed(5) + " 精度" + Math.round(nv.acc) + "m 速度" + ((nv.speed || 0) * 3.6).toFixed(0) + "km/h" : "なし"}\n` +
        `駅座標: ${nv.ev.map(e => e.name + (e.c ? "○" : "×")).join(" ")}\n` +
        `地点音声: ${(nv.points || []).length}件 armed=${nv.pointArmed ? nv.pointArmed.size : 0} 保留=${(nv.pointPending || []).length} ${nv.pointLog || ""}\n` +
        `最後の発声: ${nv.lastSaid || "-"}`;
    }
  }

  // ---------- ピクチャ・イン・ピクチャ（小窓） ----------
  // 画面をcanvasに描き、それをvideoにして小窓に出す。他のアプリを開いても、小窓は前面に残る。
  function drawPip() {
    const cv = nv.pipCanvas, v = nv.view; if (!cv || !v) return;
    const g = cv.getContext("2d"), W = cv.width, H = cv.height;
    const pw = Math.round(W * 0.7), ph = H / 2;
    const font = (px, bold) => `${bold ? "bold " : ""}${px}px "Hiragino Sans","Meiryo",sans-serif`;
    const fit = (txt, px, max, bold) => { let p = px; g.font = font(p, bold); while (g.measureText(txt).width > max && p > 16) { p -= 4; g.font = font(p, bold); } };
    // 上：種別
    let bg = "#000", fg = "#fff";
    if (v.mode === "brakeA") { bg = "#e60012"; fg = "#fff"; } else if (v.mode === "brakeB") { bg = "#fff"; fg = "#e60012"; } else if (v.mode === "pf") { bg = "#fff"; fg = "#1a237e"; }
    g.fillStyle = bg; g.fillRect(0, 0, pw, v.mode === "pf" || v.mode.startsWith("brake") ? H : ph);
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = fg;
    const big = v.mode === "pf" || v.mode.startsWith("brake");
    fit(v.typeTxt, big ? 210 : 120, pw - 30, true);
    g.fillText(v.typeTxt, pw / 2, big ? H / 2 : ph / 2);
    if (!big) {
      if (v.bound) { g.font = font(22); g.fillStyle = "#bbb"; g.textAlign = "left"; g.fillText(v.bound, 12, ph - 18); g.textAlign = "center"; }
      // 下：次駅
      g.fillStyle = "#fff"; g.fillRect(0, ph, pw, ph);
      g.fillStyle = "#000"; fit(v.nextTxt, 100, pw - 30, true); g.fillText(v.nextTxt, pw / 2, ph + ph / 2 + 6);
      if (v.nextLbl) { g.font = font(20); g.fillStyle = "#555"; g.textAlign = "left"; g.fillText(v.nextLbl, 12, ph + 22); g.textAlign = "center"; }
      if (v.nextKm) { g.font = font(20); g.fillStyle = "#555"; g.textAlign = "right"; g.fillText(v.nextKm, pw - 12, H - 18); g.textAlign = "center"; }
    }
    // 右：黄色（列車番号・両数）
    g.fillStyle = "#ffec1a"; g.fillRect(pw, 0, W - pw, H);
    g.fillStyle = "#000"; g.font = font(30); g.fillText(v.no || "", pw + (W - pw) / 2, 44);
    const c = v.cars ? v.cars : "";
    g.font = font(c.length > 1 ? 120 : 170, true); g.fillText(c, pw + (W - pw) / 2, H / 2 + 20);
    // LED
    if (v.led) { for (let i = 0; i < 6; i++) { g.fillStyle = ((i + (nv.flash ? 1 : 0)) % 2) ? "#e60012" : "#5a2a2a"; g.fillRect(40 + i * 60, H - 14, 44, 8); } }
  }
  // 動画（canvasの映像）を先に用意しておく。小窓ボタンを押した時は、すぐに小窓を要求するだけにする
  // （iPhoneは、ボタンを押した操作の直後でないと小窓にできないため）
  function preparePip() {
    if (!nv.pipCanvas) { nv.pipCanvas = document.createElement("canvas"); nv.pipCanvas.width = 640; nv.pipCanvas.height = 360; }
    if (!nv.pipVideo) {
      const vd = document.createElement("video");
      vd.muted = true; vd.defaultMuted = true; vd.loop = true; vd.autoplay = true;
      vd.playsInline = true; vd.setAttribute("playsinline", ""); vd.setAttribute("webkit-playsinline", "");
      vd.style.cssText = "position:fixed;left:6px;bottom:6px;width:96px;height:54px;z-index:10003;opacity:0;pointer-events:none;border:0;background:transparent"; // 見えない（小窓用）。display:noneにはしない
      document.getElementById("tnOverlay").appendChild(vd);
      const onLeave = () => { nv.pipOn = false; clearInterval(nv.pipTimer); vd.muted = true; const b = document.getElementById("tnPipBtn"); if (b) b.textContent = "📺 小窓"; };
      vd.addEventListener("leavepictureinpicture", onLeave);
      vd.addEventListener("webkitpresentationmodechanged", () => { if (vd.webkitPresentationMode !== "picture-in-picture") onLeave(); });
      vd.addEventListener("pause", () => { if (nv.pipOn && !vd.ended) setTimeout(() => { if (nv.pipOn && vd.paused) vd.play().catch(() => {}); }, 200); }); // バックグラウンドで止められたら再開（1.10.0）
      nv.pipVideo = vd;
    }
    const vd = nv.pipVideo;
    if (!vd.srcObject) {
      try {
        const cs = nv.pipCanvas.captureStream(5), at = pipAudioTrack();
        if (at) cs.addTrack(at); // 音声トラックは最初から入れておく（あとから差し替えない）（1.10.1）
        vd.srcObject = cs;
      } catch (e) { nv.pipErr = "captureStream: " + (e && e.message); return; }
    }
    drawPip();
    const pr = vd.play(); if (pr && pr.catch) pr.catch(e => { nv.pipErr = "play: " + (e && e.name); });
  }
  function togglePip() {
    unlockAudio(); // 小窓に切り替えるタップのついでに AudioContext を起こしておく（1.9.0）
    const btn = document.getElementById("tnPipBtn");
    if (nv.pipOn) { closePip(); return; }
    const vd = nv.pipVideo;
    const fail = why => {
      nv.pipOn = false; clearInterval(nv.pipTimer); btn.textContent = "📺 小窓"; if (vd) vd.muted = true;
      alert("小窓にできませんでした。\n" + why + (nv.pipErr ? "\n（" + nv.pipErr + "）" : "") + "\nSafariで開いているか、iOSを最新にしているか確認してな。");
    };
    if (!vd) return fail("準備ができていません");
    // 動画には触らない（srcObject の差し替え・play() の呼び直しは、準備を崩して小窓に入れなくなる）。ミュートを外すだけ（1.10.1）
    // 小窓の要求を出した「後」に（同じタップの中で）ミュートを外す。先に外すと準備が崩れる端末があるため
    const unmuteAfter = () => { try { vd.muted = false; vd.defaultMuted = false; vd.volume = 1; if (vd.paused) { const pp = vd.play(); if (pp && pp.catch) pp.catch(() => {}); } } catch (e) {} pipMediaSession(); };
    nv.pipOn = true; drawPip();
    clearInterval(nv.pipTimer); nv.pipTimer = setInterval(() => { if (nv.stops) tick(); }, 1000);
    const done = () => { btn.textContent = "📺 小窓 ON"; };
    try {
      // iPhoneのSafariは、独自の方式（webkitSetPresentationMode）を先に試す
      if (vd.webkitSupportsPresentationMode && vd.webkitSupportsPresentationMode("picture-in-picture")) {
        vd.webkitSetPresentationMode("picture-in-picture");
        unmuteAfter();
        setTimeout(() => { if (vd.webkitPresentationMode === "picture-in-picture") done(); else fail("webkitPresentationMode=" + vd.webkitPresentationMode); }, 700);
        return;
      }
      if (document.pictureInPictureEnabled && vd.requestPictureInPicture) {
        const rq = vd.requestPictureInPicture(); unmuteAfter();
        rq.then(done).catch(e => fail((e && e.name) + ": " + (e && e.message)));
        return;
      }
      fail("このブラウザは小窓に対応していません（pictureInPictureEnabled=" + document.pictureInPictureEnabled + "）");
    } catch (e) { fail((e && e.name) + ": " + (e && e.message)); }
  }
  function closePip() {
    nv.pipOn = false; clearInterval(nv.pipTimer); try { if (nv.pipVideo) nv.pipVideo.muted = true; } catch (e) {}
    try { if (document.pictureInPictureElement) document.exitPictureInPicture(); if (nv.pipVideo && nv.pipVideo.webkitSetPresentationMode && nv.pipVideo.webkitPresentationMode === "picture-in-picture") nv.pipVideo.webkitSetPresentationMode("inline"); } catch (e) {}
    const b = document.getElementById("tnPipBtn"); if (b) b.textContent = "📺 小窓";
  }

  // ---------- 開始フロー（1.9.0）: URL入力 → 音声読み込み → ナビ画面 ----------
  function showStart() {
    const s = document.getElementById("tnStart"); if (!s) { enterNavi(); return; }
    document.getElementById("tnStartUrl").value = tts.base || "";
    const info = `${nv.meta.type || "普通"} ${nv.meta.bound ? nv.meta.bound + "行き" : ""} ${document.getElementById("tnNo").textContent || ""}`;
    document.getElementById("tnStartInfo").textContent = info.trim();
    document.getElementById("tnStartNote").textContent = "ColabのURLは毎回変わります。今日のURLを貼ってください（前回のURLが入っています）。";
    document.getElementById("tnStartPhaseUrl").style.display = "";
    document.getElementById("tnStartPhaseLoad").style.display = "none";
    s.classList.add("show");
  }
  function startLoad() {
    document.getElementById("tnStartPhaseUrl").style.display = "none";
    document.getElementById("tnStartPhaseLoad").style.display = "";
    document.getElementById("tnLoadMsg").textContent = "音声を読み込んでいます…";
    document.getElementById("tnLoadSub").textContent = "";
    document.getElementById("tnLoadBar").style.width = "0%";
    nv.preloadAbort = false;
    nv.startK = startFloor(); // 開始ボタンを押した時の位置（GPSが使えればGPS）で、先読みの範囲を決め直す（1.11.1）
    ttsPreloadAll((done, total, failed) => {
      const s = document.getElementById("tnStart"); if (!s || !s.classList.contains("show")) return;
      document.getElementById("tnLoadBar").style.width = (total ? Math.round(done / total * 100) : 100) + "%";
      document.getElementById("tnLoadSub").textContent = `${done} / ${total} パーツ` + (failed ? `（失敗 ${failed}）` : "") + (!tts.ready ? "\nサーバーが起きるのを待っています…" : "");
    }).then(res => {
      if (!nv.stops || !nv.setup) return; // 閉じた／もう開始した
      if (res && res.notReady) {
        document.getElementById("tnLoadMsg").textContent = "サーバーに繋がりませんでした";
        document.getElementById("tnLoadSub").textContent = "URLが合っているか、Colabが起動しているか確認してください。\nこのまま開始もできます（合成音声は出ない場合があります）。";
        return;
      }
      enterNavi();
    }).catch(() => { if (nv.stops && nv.setup) enterNavi(); });
  }
  function enterNavi() {
    if (!nv.stops || !nv.setup) return;
    nv.setup = false;
    const s = document.getElementById("tnStart"); if (s) s.classList.remove("show");
    tick();
    clearInterval(nv.timer);
    nv.timer = setInterval(tick, 1000);
  }

  // ---------- 開閉 ----------
  function open(entry, opts) {
    if (!entry || !entry.stops || !entry.stops.length) return;
    ensureDom();
    // 「車掌タブレット」ボタンから開く時は開始画面を飛ばし、地点データが
    // 揃い次第 車掌モードへ入る（1.16.20）
    nv.condWanted = !!(opts && opts.conductor);
    nv.stops = entry.stops;
    nv.ev = buildEvents(entry.stops);
    nv.meta = { number: entry.trainNumber || entry.unban || "", type: entry.type || "", bound: entry.bound || "", types: entry.types || [], bounds: entry.bounds || [], company: entry.company || "", route: entry.route || "" };
    nv.spoken = new Set(); nv.lastPhase = ""; nv.seg = null; nv.lastMid = 0; nv.midK = -1; nv.speaking = false; nv.coordsResolvedWithPos = false; nv.gpsWasFresh = false; nv.token++;
    nv.setup = true; nv.ttsOff = false; nv.preloadAbort = false; nv.cond = condInit(); condRestoreSettings(); nv.lastLoc = null;
    nv.voiceOn = lsGet(VOICE_KEY, "1") !== "0";
    nv.cars = entry.cars ? String(entry.cars) : (lsGet(CAR_KEY, "") || (window.__cars||""));
    document.getElementById("tnNo").textContent = entry.trainNumber || (entry.unban ? `運番${entry.unban}` : "");
    renderBtns(); renderCars(); setConductor(false);
    nv.points = []; nv.pointArmed = new Set(); nv.pointPending = []; nv.pointSeen = new Set(); nv.pointFresh = new Set(); nv.pointsLoaded = false; nv.pointSig = ""; nv.pointLog = ""; stopPointSpeech(); updateCondBtn();
    startGps(); loadCoords(nv.token); loadPoints(nv.token);
    clearInterval(nv.pointTimer);
    nv.pointTimer = setInterval(() => { if (nv.stops) loadPoints(nv.token); }, 15000); // 起動中の新規登録を即反映（1.14.7）
    nv.pipErr = ""; preparePip();
    clearInterval(nv.flashTimer); nv.flashTimer = setInterval(() => { nv.flash = !nv.flash; const o = document.getElementById("tnOverlay"); if (o) o.classList.toggle("flash", nv.flash && (o.classList.contains("brake") || o.classList.contains("platform"))); if (nv.pipOn) { if (nv.view && nv.view.mode.startsWith("brake")) nv.view.mode = nv.flash ? "brakeB" : "brakeA"; drawPip(); } }, 500);
    document.getElementById("tnOverlay").classList.add("show");
    unlockAudio();
    // 自前音声パーツは開始時に先読みしておく（合成サーバーの状態に依らない。1.16.2）
    Object.keys(CUSTOM_PART_URLS).forEach(t => {
      if (!tts.mem.has(t)) customPartData(t).then(ab => ttsDecode(ab)).then(buf => tts.mem.set(t, buf)).catch(() => {});
    });
    nv.curK = 0; nv.startK = startFloor(); ttsStart(); renderBtns();
    clearInterval(nv.timer); nv.timer = null;
    if (nv.condWanted) enterNavi(); else showStart();
    try { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(l => { nv.wake = l; }).catch(() => {}); } catch (e) {}
  }
  function closeNavi() {
    clearInterval(nv.timer); nv.timer = null;
    clearInterval(nv.pointTimer); nv.pointTimer = null;
    cancelSpeech(); stopPointSpeech(); ttsStop();
    nv.setup = false; nv.preloadAbort = true; nv.condWanted = false;
    const stEl = document.getElementById("tnStart"); if (stEl) stEl.classList.remove("show");
    if (nv.cond) { condStopPlayback(false); nv.cond.on = false; }
    const ov = document.getElementById("tnOverlay"); if (ov) ov.classList.remove("show", "brake", "platform", "cond");
    stopGps(); clearInterval(nv.flashTimer); nv.token++; simSetOn(false); closePip();
    try { nv.wake && nv.wake.release(); nv.wake = null; } catch (e) {}
    nv.stops = null;
  }

  // 列車の詳細（走行位置図・時刻表）に出す「車掌タブレット」ボタンの表示判定（1.16.20）。
  // 表示条件は Train Navi 内の車掌ボタンと同じ「自列車で流せる地点放送が1個以上」。
  // 地点データの取得が要るので非同期で、詳細を開いた直後は非表示→判定できたら表示する。
  // 取得結果は15秒だけ使い回す（詳細を何度も開いても毎回取りに行かない）。
  let condCheckCache = { at: 0, data: null, promise: null };
  function fetchPointsData() {
    const now = Date.now();
    if (condCheckCache.data && now - condCheckCache.at < 15000) return Promise.resolve(condCheckCache.data);
    if (condCheckCache.promise) return condCheckCache.promise;
    condCheckCache.promise = fetch(POINTS_URL, { cache: "no-store" })
      .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(d => { condCheckCache = { at: Date.now(), data: d, promise: null }; return d; })
      .catch(e => { condCheckCache.promise = null; throw e; });
    return condCheckCache.promise;
  }
  function condAvailableFor(entry) {
    if (!entry || !entry.stops || !entry.stops.length) return Promise.resolve(false);
    return fetchPointsData().then(d => {
      const meta = { number: entry.trainNumber || entry.unban || "", type: entry.type || "", bound: entry.bound || "", types: entry.types || [], bounds: entry.bounds || [], company: entry.company || "", route: entry.route || "" };
      // pointSegIndex / pointCondOk は nv.ev / nv.stops / nv.meta を見るので、
      // 同期判定の間だけ差し替えて、終わったら必ず戻す
      const prevEv = nv.ev, prevStops = nv.stops, prevMeta = nv.meta;
      nv.ev = buildEvents(entry.stops); nv.stops = entry.stops; nv.meta = meta;
      try {
        return (Array.isArray(d.points) ? d.points : []).some(p =>
          p && p.enabled !== false &&
          (p.text || p.textJa || p.audioUrl || p.audioJaUrl || p.audioEnUrl || p.audioZhUrl || p.audioKoUrl) &&
          pointRouteOk(p, meta) &&
          (isStopPoint(p)
            ? pointStationIndex(p) >= 0 && pointCondOk(p, pointStationIndex(p))
            : pointSegIndex(p) >= 0 && pointCondOk(p, pointSegIndex(p))));
      } finally {
        nv.ev = prevEv; nv.stops = prevStops; nv.meta = prevMeta;
      }
    }).catch(() => false);
  }
  window.ttShowNavi = function (idx) { open(ttTrainDetailRegistry[idx]); };
  window.ttShowConductor = function (idx) { open(ttTrainDetailRegistry[idx], { conductor: true }); };
  window.ttCheckConductor = function (idx) {
    condAvailableFor(ttTrainDetailRegistry[idx]).then(ok => {
      const b = document.getElementById("ttCondBtn");
      if (b && ok && Number(b.dataset.idx) === idx) b.style.display = "";
    });
  };
  window.TrainNavi = { _locate: locate, _tts: tts, _ttsWanted: ttsWanted, _say: say, open, close: closeNavi, _buildEvents: buildEvents, _onFix: onFix, _state: nv, _drawPip: drawPip, _sim: () => nv.sim, _coordCache: coordCache, _checkPoints: checkPoints, _pointCondOk: pointCondOk, _pointThreshold: pointThreshold, _pointSegIndex: pointSegIndex, _loadPoints: loadPoints, _pointAudioUrl: pointAudioUrl, _condScenes: condScenes, _condAutoIdx: condAutoIdx, _condScript: condScript, _condEstimate: condEstimate, _condPointForScene: condPointForScene, _condSegmentPoints: condSegmentPoints, _condAssignedPointKeys: condAssignedPointKeys, _condHasPoints: condHasPoints, _condShowNow: condShowNow, _condPointPlan: condPointPlan, _condOrder: condOrder, _condAllSpots: condAllSpots, _condSpotItems: condSpotItems, _condAddedItems: condAddedItems, _condPointLabel: condPointLabel, _normGain: normGain, _condRange: condRange, _condAvailableFor: condAvailableFor, _condSaveSettings: condSaveSettings, _condRestoreSettings: condRestoreSettings, _condCfgKeys: condCfgKeys, _condPreSelection: condPreSelection, _isStopPoint: isStopPoint, _condStopPoints: condStopPoints, _pointStationIndex: pointStationIndex, _condPreAutoItems: condPreAutoItems, _condSceneForPoint: condSceneForPoint, _condTransfer: condTransfer, _condAutoCheck: condAutoCheck, _condOpenScene: condOpenScene };
})();
