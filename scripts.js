// version: 1.63.10
// 1.63.10: 候補（ダイヤ候補）を選択したら、発車時刻入力欄の下に選択した列車の
//         列車番号（列番）を文字で表示するようにした（index.html の
//         #selectedTrainNumber）。併結候補で列番が複数ある場合は重複を除いて
//         「列番：123M + 456M」のように並べる。列番が無い候補・過去の乗車記録や
//         手入力を選んだ時・手動で時刻を変えた時・リセット時は表示を消す。
//         表示だけの変更で、投稿データ・候補の絞り込み・車番自動入力には影響しない。
// 1.63.9: 「過去の乗車記録から選ぶ」のダイヤ候補の併結まとめで、貫通判定を
//         選択中の路線ではなく、その運用の所属路線（ダイヤ一覧の「路線」列）の
//         設定で見るようにした（trainpos.js 1.48.5 と同じ判定）。所属路線のどれかが
//         「併結TRUEかつ貫通でない」なら併結にまとめ（例：1935Eは東海道本線等が所属）、
//         所属が貫通路線だけ（京阪本線・山手線等）の候補は従来どおり分ける。
//         所属が分からない候補は従来どおり選択中の路線で判定する。
// 1.63.8: 「過去の乗車記録から選ぶ」のダイヤ候補で、同じ列車が運番表記違いで2件出る
//         重複を修正（例：有楽町線 B1727S が運番27Sと727の2件）。同じ時刻＋同じ列車番号＋
//         同じ行先の候補が複数ある場合、運番が数字3桁（727等）／P+数字3桁（P773等）の方を
//         落として、27S・73S(2)等の方を残す。数字3桁運番しか無い列車はそのまま残す。
// 1.63.7: 「過去の乗車記録から選ぶ」の併結候補の右側表示に列車番号を追加。
//         従来は併結候補だけ「運番A + 運番B」で列番が出なかったため、
//         「3473M(運番A + 運番B)」形式にした（列番が無い場合は従来どおり運番だけ）。
//         表示だけの変更で、候補の絞り込み・併結判定・車番自動入力には影響しない。
// 1.63.6: 「過去の乗車記録から選ぶ」のダイヤ候補で、同じ分に出る別々の列車まで併結として
//         まとめてしまい、連結編成数が水増しされる不具合を修正（例：京都14:30発は
//         新快速3473M・新快速3468M・特急はるか1035Mが同じ分に出るため、3473Mを選ぶと
//         連結編成数が6になっていた）。mergeCoupledDiagram の併結まとめを「同じ時刻」から
//         「同じ時刻＋同じ列車番号」に変更（列車番号が無い候補だけ従来どおり時刻＋種別）。
//         あわせて dedupe のキーから種別を外し、運番・列車番号・行先が同じで種別の表記だけ
//         違う重複（特急はるか／はるか）も1件にした。列車番号が違う分割併結は別候補になる。
// 1.63.5: 車番投稿済みの候補を選んだ時の自動入力を連結（併結）候補にも対応。
//         従来は併結候補だと autofillFormationFromToday を呼ばず車番が入らなかった。
//         現在の乗車位置（前から何個目）に対応する編成位置の投稿・乗車記録を探して入れ、
//         乗車位置を変えたらその位置の編成に車番・形式を差し替える（手で直した車番は上書きしない。
//         その位置の投稿が無ければ、自動で入れた分だけ消して前の位置の編成を残さない）。
// 1.63.4: 「過去の乗車記録から選ぶ」のダイヤ候補で、相互直通により他路線・他会社ファイルに
//         同じ運用・同じ中身が重複していると、選んだ時の連結編成数がデータ数ぶん（5など）に
//         水増しされていたのを修正。mergeCoupledDiagram で、運番・列車番号・種別・行先が
//         全く同じ候補は1件に dedupe してから併結をまとめる（trainpos 1.47.1/1.47.2 と同じ
//         考え方）。運番が違う本物の併結は従来どおり残す。
// 1.63.3: 車両形式ピッカーに「その他列車」を追加。model シートの A列に路線名ではなく会社名を
//         入れた行（会社共通の列車。例：E001形・E655系・87系・117系銀河）を、その会社の路線で
//         選べるようにした。一番上の「その他列車」を押すと会社共通の一覧に切り替わり、
//         「← 路線の形式に戻る」で戻る。裏の select にも会社共通の形式を含めた。
// 1.63.2: 直通列車の方面判定の追加修正（サンライズ瀬戸が岡山・児島で候補に出なかった不具合）。
//         via_の隣の実駅が乗車駅そのもののとき、via_自体の位置で方向を判定するようにした
//         （viaThroughServiceMatchesDirection）。岡山の瀬戸大橋線は乗車駅に隣接するため
//         neighborIdx === boardRawIdx になって後ろ向きと誤判定されていた。
// 1.63.1: 行先が路線外の直通列車の方面判定を修正（学研都市線の新三田行きが候補に出なかった不具合）。
//         ①viaThroughServiceMatchesDirection／circularViaThroughServiceMatchesDirection：
//           行先が届くvia_が複数ある場合に最初の1件だけで決めない（進行方向のvia_が届けば通す、
//           反対方向だけ届く場合に限り除外）。②isStationReachableViaChain：深さ制限（既定2段）を
//           追加。無制限だと路線網がほぼ全域つながってしまい、どのvia_からでもどの行先にも
//           届いて方面判定が意味をなさなくなるため。
// 1.63.0: 路線×日付のダイヤ上書き（dia_admin の日別ダイヤ上書き。dayrule.js 1.2.0／diagram_static.js 1.5.0）に対応。
//         ①isWeekendType(d, holidaySet, ctx) に省略可の ctx={company, route} を追加（上書きが weekday/holiday ならそれに従う）。②乗車駅の候補（getDiagramCandidates）で、
//         曜日区分の判定に ctx を渡す。上書きが weekday/holiday の日は臨時ダイヤの日にせず（定期のその種別だけ）、dia:名前 の日はその臨時ダイヤ＋その日の臨時列車だけを候補にする。
//         ③過去の乗車記録から選ぶ候補（buildAndRender）の「今日と同じ種類の日か」の判定も、上書きに従う。上書きの無い日・路線は従来どおり。
// 1.62.0: 「過去の乗車記録から選ぶ」の候補を1行に収めやすくするため、①行先の「行き」を「行」にした（出町柳行き→出町柳行。併結の「 + 」並びも両方。ダイヤ候補・乗車記録候補・ショートカット候補すべて）、
//         ②種別チップの余白を詰めた（index.html の .sj-chip。文字の大きさは変えていない）。表示だけの変更で、行先の文字列そのもの・降車駅ダイアログなど他の画面の表示は変えていない。
// 1.61.0: 「過去の乗車記録から選ぶ」のダイヤ候補の併結まとめ（mergeCoupledDiagram）を、路線マスタ（routeシート）の「貫通」がTRUEの路線では行わないようにした。
//         複々線区間で、同じ分に出る別々の列車（例: 京阪本線 天満橋 08:59 の準急 出町柳行き K0806Z／運番寝屋川0552 と 普通 萱島行き R0814N／運番淀0623）が併結として1件にまとめられていたのを、別々の候補のまま出す。
//         貫通の読み方は isThroughRoute と同じ（区分・会社が合う行を優先、無ければ路線名だけ）。貫通がTRUEでない路線は従来どおり。
//         ※東急大井町線は「併結」「貫通」が両方TRUEだが、指定どおり貫通を優先するので併結としてまとめなくなる。表示だけの変更で、走行位置図（trainpos）の併結判定・畳まない方針には触れていない。
// 1.60.0: 「近くの駅を選択」ポップアップの右上に出す「現在地を更新」ボタンの表示切り替えを追加（setModalTitle。タイトルが「近くの駅を選択」の時だけ表示）。
//         位置の測り直し本体は index.html の refreshGeoLocation（maximumAge:0・高精度）。測れた位置は従来どおり findNearbyStationsFromPosition で検索し直す。駅の判定ロジックには触れていない。
// 1.59.0: 「過去の乗車記録から選ぶ」ピッカー（renderHistoryPopupList。ダイヤ候補・乗車記録・ショートカットの全部）の種別を、trainpos 1.36.0 と同じ四角い枠付きのチップ表示にした。
//         背景色は sujitype タブの「カラーコード」列（路線，種別 → #RRGGBB。#RGB の3桁も可）、文字は背景の明るさで白／黒。回送・臨時・団体は色指定にかかわらず赤（#d32f2f）。色が無い種別は枠だけのチップ。
//         併結候補は、種別・行先が違うものそれぞれの種別をチップにする（行先表示の畳み込み 1.57.0、運番表示の畳み込み 1.58.1 はそのまま）。表示だけの修正で、候補の絞り込み・併結の判定・走行位置図（trainpos）には影響しない。
// 1.58.1: 「過去の乗車記録から選ぶ」の併結候補の運番表示（右側の「運番○○ + 運番○○」）で、同じ運番が重複して並ぶ（例: 近鉄奈良0616 が5回）のを、同じ運番は1回だけにまとめるようにした。
//         同じ候補（同じ列車）の中だけで運番の文字列が完全一致するものを畳む表示だけの修正。種別・行先の表示（1.57.0）、併結の判定・併結ブロックの追加、走行位置図（trainpos）の判定には影響しない。
// 1.58.0: ダイヤ候補（併結）を選んだ時、種別・行先が全部同じ併結は「併結○号車」のブロックを増やさず、連結編成数だけを併結の数に合わせる。
//         従来は同じ種別・行先のブロックが増えて、投稿にも「快速急行/快速急行」「神戸三宮/神戸三宮」と重複して記録されていた。種別・行先が違う併結（分割運用）は従来どおりブロックを分ける。
// 1.57.0: 「過去の乗車記録から選ぶ」の併結候補の表示で、種別＋行先が前後とも同じ場合は1つに畳む（従来は「快速急行神戸三宮行き + 快速急行神戸三宮行き」のように重複表示していた）。
//         運番の「 + 」表記は従来どおり両方出す。種別・行先が違う併結（分割運用など）は従来どおり両方表示する。
// 1.56.0: 乗り換え判定（computeTransferHint）に同駅ボーナスを追加。降車駅が次の乗車駅と名前一致で完全に同じ駅なら +30 点（徒歩連絡の別名駅一致は対象外）。
//         これで緩急接続（同じ駅・同じ路線で普通⇔急行に乗り換え）が 25（同路線）+30（同駅）+15（間隔が短い）+10（同じ旅）= 最大80点で閾値70点に届き、光るようになった。
//         間隔が240分を超える同駅での再乗車は -40 が効いて最大でも光らない。路線が違う乗り換えは従来どおり +70 で即確定する配分のまま。
// 1.55.0: 降車駅の乗り換え判定（computeTransferHint）の「降車駅＝次の乗車駅」に、名前一致に加えて「次の乗車駅の乗換候補（徒歩で乗り換えられる別名の駅）に降車駅が含まれる」場合も一致とみなす。
//         乗換候補は linemap の乗換ボタン（linemap 1.18.0〜）と同じ仕組み（HeartRails Express で駅名から位置を特定→800m以内の駅を駅マスタの路線に当てはめる）で求め、
//         結果は linemap と同じ端末キャッシュ（tuts4_xfer_v2）に保存・共有する。次の乗車駅1件だけを、index を開いた時と乗車投稿の直後に先読みするので、選択画面の描画は同期のまま。
//         ダイアログを開いた時に先読みがまだ終わっていなければ、終わった時に光る駅が変わる場合だけ一覧を描き直す。HeartRailsに繋がらない・候補が取れない時は従来の名前一致だけで判定。
//         スコア計算（路線違い +70 など）と TRANSFER_GLOW_MIN は従来どおり。
// 1.54.0: 車番投稿の事前取得。index を開いた時に、表示中の運行日（3:00切り替え）の車番投稿をGASから先に取ってキャッシュしておき、運用を選んだ時はそれを参照して待たずに自動入力する
//         （キャッシュが無い時だけ取りに行く）。古い（1分超）キャッシュは、そのまま使いつつ裏で取り直す。画面に戻った時・日付が変わった後も、その運行日分を取り直す。
//         自動入力の優先順位（乗車記録 ＞ 車番投稿）、同じ車両に複数投稿なら最新、形式のみ投稿は車番空欄、は従来どおり。
// 1.53.0: 乗り換えっぽさで光らせる場所を、駅名選択の画面の「乗換駅（乗り換えっぽい駅）」そのものに変更。駅の一覧のうち、乗り換えっぽいと判定した駅のボタンを枠点滅させる
//         （選ぶ前に「ここで乗り換えそう」が分かるように。光った駅が一覧の外に隠れていたら、見える位置までスクロールする）。1.52.0の「乗り継ぎ中」ボタンの点滅は外した。
//         判定は駅ごと（computeTransferHint(prev, 駅名)）。基準は従来どおり（次の乗車の乗車駅と同じ駅で、路線が違う等）。
// 1.52.0: 乗り換えっぽさで光らせる場所を変更。駅を選んだあとの「🚃 乗り継ぎ中（旅を続ける）／🏁 ここで旅を終える」のうち、乗り継ぎ側（🚃）を、
//         選んだ降車駅が乗り換えっぽい時に枠点滅させる（選んだ駅ごとに判定。computeTransferHint(prev, 降車駅)）。1.51.0で足した駅選択画面の「🔀 乗換駅」ボタンは外した。
//         判定: 次の乗車（保留中の投稿）の乗車駅＝降車駅で路線が違えば乗り換え確度が高い。次の乗車が分からない時は、降車駅が他路線と接続する駅
//         （＋終点でない）だけでは足りないので光らせない。光るのは約10回で止まり、その後は枠色だけ残る。
// 1.51.0: 降車駅の記録ダイアログで「乗り換えっぽさ」を計算し、乗り換えっぽい時だけ「🔀 乗換駅」ボタンの枠をぽわーんと光らせる。
//         手がかりは、この降車を聞くきっかけになった「次の乗車」。次の乗車駅が、前の乗車の路線（直通先を含む）にある駅で、路線が違えば乗り換えの可能性が高い。
//         ほかに、2つの乗車の間隔・同じ旅（tripId）か・直通先の路線への乗車ではないか・乗車駅に戻っただけではないか、で加点減点（computeTransferHint。基準は TRANSFER_GLOW_MIN 点）。
//         駅選択に「🔀 乗換駅（別路線へ乗り換え・直通）」ボタンを追加（押すと、従来からある「どの駅で乗り換え→次の路線→降車駅」の流れに入る）。
//         光るのは約10回で止まり、その後は枠色だけ残る。「動きを減らす」設定の端末は光らせず枠色だけ。
// 1.50.0: 車番投稿（trainpos/linemapから上げる投稿。GAS「tuts4-車番投稿」）だけがあって乗車記録が無い運用でも、運用を選んだ時に車両形式・車番を自動で入れる。
//         運行日（3:00切り替え）×ダイヤID×運番×編成位置1 が一致する当日の最後の投稿を使う。優先順位は 乗車記録 ＞ 車番投稿。
//         形式だけの投稿（車番なし）は形式だけ入れる。併結の候補は従来どおり対象外。
// 1.49.0: 同名路線の全会社を合体表示。DiagramStatic.routeList が複数会社のダイヤを合体して返す時（merged）は、会社で絞らず路線だけで絞る。シートは会社込みで引く（会社が違っても ID_運番 がぶつからない）。ダイヤ候補に diagCompany を持たせる
// 1.48.1: 今日の編成の自動入力で、24時以上の時刻表記（24:17）を0時台として読む（走行位置MAPの時刻の読み方と合わせた）。
// 1.48.0: 過去の乗車記録から（運番付きのダイヤ候補で）運用を選んだ時、その運用の「今日の編成」が他の人の今日の投稿ですでに分かっていれば、車両形式・車番・連結編成数を自動で入れる。
//         同じ運用（運番シート）の列車の駅・時刻・行先に一致する今日の投稿を探し、複数あれば乗車時刻がいちばん新しい1件を使う。乗車位置は取り込まない。すでに入力してあっても上書きする。
//         見つからなければ今まで通り（手入力のまま）。併結の候補（複数の運用が重なるもの）は、どの運用か決められないので対象外。
// 1.47.0: 臨時列車が別ファイル(extras)になるのに対応。getDiagramListForRoute に運行日を渡し、その日の臨時列車を DiagramStatic が足す（取れなければ従来どおり）
// 1.46.0: 臨時列車と臨時ダイヤを区別（ダイヤ一覧の新列「臨時ダイヤ名」）。臨時ダイヤの日は「臨時ダイヤ＋その日の臨時列車」だけを候補に出し、定期は出さない。臨時ダイヤの日でなければ、臨時ダイヤの行は出さず、臨時列車は通常ダイヤと一緒に出す
// 1.45.0: 特定の日付だけの臨時ダイヤ（例：コミケ臨ダイヤ＝曜日区分「2025-12-31」）が運行日に使われている路線では、その日は平日・土休日ではなく、その臨時ダイヤだけを候補に出す（平日でも休日でも、使われているダイヤを優先）
// 1.44.1: 走行位置からの入力で、エリア・区分が入らないことがあったのを修正（プルダウンの選択肢が出そろうのを待ってから入れる／複数エリアの会社は順に試す）
// 1.44.0: 走行位置MAP（trainpos.js 1.22.0）のアイコン→「乗車記録を上げる」で来た時、路線・乗車駅・種別・行先・発車時刻（併結なら全部）をフォームに入れる
// 1.43.0: ダイヤを静的JSON（diagram_static.js）から読む。無い／壊れてたら従来どおりスプシから直接取る
// 1.42.0: マスタのsujitypeに種別が設定されている路線では、種別のプルダウンに「回送」「臨時」「団体」を足す
// 1.41.1: 最寄り駅から選んだ後の候補で、23時台と0時台が混ざる時に0時台が先に出てしまうのを修正（今の少し前を先頭にした順で並べる）
// 1.41.0: ダイヤから選ばず、過去の乗車記録から選んだ時や、手動で時刻を変えた時は、メモに「ダイヤなし」と入れる（ダイヤの候補を選んだ時は外す）
// 1.40.1: 「貫通」でも連結編成数が消えない時があったのを修正（路線の探し方を併結判定と同じにし、路線が別の経路で切り替わっても追従するようにした）
// 1.40.0: 連結編成数・乗車位置を、丸3つ（−／数／＋）で増減する形に変更。路線シートの「貫通」がTRUEの路線では非表示（投稿にも載せない）。「併結を追加」を「行先別併結を追加」に名称変更
// 1.39.0: 投稿フォームに「連結編成数」（ダイヤの併結は併結の数が初期値）と「前から何個目の編成に乗る？」を追加。投稿内容に couplingCountValue／ridePosValue を載せる（受け取る側のGAS・シートに「連結編成数」「乗車位置」の列が必要）
// 1.38.3: 同じ列車番号が2つ以上ある候補は、行先が空でも必ず併結としてまとめる
// 1.38.2: 同じ時刻で種別も行先も同じダイヤも併結としてまとめる
// 1.38.1: 駅名の表記ゆれ（stationaliasシート）に対応。ダイヤの駅名・行先が通称（例: なんば）でも、正式名称の駅（難波）と同じ駅として候補に出す
// 1.38.0: 併結ダイヤの考え方を変更。同じ駅を同じ時刻（分）に同じ方向へ出る別々の種別・行先のダイヤ（運番が違うシート同士、または1つのセルの「/」区切り）は、
//         併結とみなして「○○:○○ はやぶさ新青森行き + こまち秋田行き」の1件にまとめて表示。押すと、併結のブロックを自動で増やして種別・行先を全部入れる
// 1.37.0: ダイヤ一覧の「曜日区分」を細かく指定できるように対応（曜日／特定の日／期間／除外。dayrule.js を使用。無い時は今まで通り平日・土休日だけで判定）。運行日は3:00で切り替え（0:00〜2:59は前日扱い）
// 1.36.0: ダイヤ候補（最寄り駅から選ぶ→ダイヤの時刻）の表示を高速化。運番シートを「1枚ずつ順番」から
//         「16本ずつ同時」に取るように変更。先読み（prefetchDiagramDataForRoute）も同時本数を16に制限。
//         シートごとに20秒のタイムアウトを付け、60秒以内に取った同じシートは使い回す（先読みと候補で二重に取らない）。
//         ダイヤ一覧の保持時間を1時間→1分にして、追加・変更がほぼすぐ届くようにした
// 1.35.2: 「行先と一致する駅だけ終着駅扱い」の仕組みをやめた。同じ列車番号のまとまりの最後の行は、時刻が1個だけなら到着時刻のみ（発車なし）として扱う
// 1.35.1: ダイヤ候補で、時刻が書いてあっても「種別」「行先」が両方とも空の行は「通過」とみなして候補に出さないようにした
// 1.34.5: 投稿ボタンを押しても「送信中」も出ず無反応になる不具合への対策。原因候補は、送信前の未送信キュー
//         (setPendingPosts)がlocalStorageの容量いっぱいで例外を投げ、upload()が途中で止まること。
//         ①setPendingPostsの例外を握りつぶして送信を続行、②upload()全体をtry/catchで包み、予期しない
//         例外が出たらエラー内容をアラートで表示してボタンを元に戻す（無反応にしない）
// 1.34.4: 投稿ボタンが「押しても反応しない」状態になり得る弱点を補強。①投稿後の後処理（ログ・乗り継ぎ記録・
//         スタンプ表示・フォームクリア等）のどれかで例外が出ても、他の処理とボタンの復帰が止まらないように
//         個別にtry/catch、②念のため5秒後にボタンを必ず押せる状態へ戻す保険を追加、③連打防止で
//         スキップした時は無反応にせず「同じ内容を直前に送信済み」とアラートで知らせるようにした
// 1.34.3: ダイヤ(運用シート)由来の候補に方面フィルタが掛かっておらず、選んだ方面と逆向きの
//         列車も出てしまっていたのを修正。過去の乗車記録側と同じcomputeMatchesDirectionで、
//         時刻の窓・上位10件に絞る前に逆方向を除外する
// 1.34.2: 終着駅の判定を修正。運用シートに終点駅の行が無いことも多いため、列車の最終行でも
//         「駅名が行先と一致する」場合だけ終着駅(発車無し)として扱う。一致しない最終行は途中駅なので
//         1個の時刻は到着=発車として候補に出る
// 1.34.1: ダイヤ(運用シート)の時刻セルの読み方を変更。改行等で時刻が2個入っていれば1個目=到着・
//         2個目=発車、1個だけなら到着=発車、列車の最終行(終着駅)の1個だけは到着時刻で発車無し。
//         乗車駅の候補にはこの「発車時刻」を使い、終着駅は候補に出さない(parseDiagramTimes)
// 1.34.0: 「過去の乗車記録から選ぶ」の候補を、キャッシュ保存（tuts4_community_ride_cache）・
//         即表示・ページ読込時/方面選択時の先読みを全部やめて、ポップアップを開くたびに
//         その都度GASから取得して絞り込む方式に変更（古いデータが混ざる可能性を無くすため）。
//         取得に全部失敗した時は過去記録の候補は空（ダイヤ候補のみ）。投稿直後だけは従来どおり
//         POST_SETTLE_MS待ってから取得する。旧キャッシュの残骸は読込時に1回掃除する
// 1.33.3: ①エリア・区分を選ばずに投稿できてしまう「空投稿」を防止。upload()の冒頭で
//         両方とも未入力なら送信前にアラートで止めるようにした。②投稿ボタンの連打で
//         同じ内容の投稿が何件もできてしまう対策として、(a)送信中はボタン自体を
//         disabledにして連打そのものを無効化、(b)「ユーザー名・乗車時刻・エリア・
//         区分」が直近8秒以内の送信と完全に同じ場合は新規送信をスキップする、の
//         2段構えにした。GAS側（rides_gas）の実体ソースはこのセッションから見えない
//         ため、「同じなら上書き」をサーバー側の行検索・更新として実装することは
//         せず、そもそも重複リクエストを送らないことで同じ結果（＝同じ内容の行が
//         1件しか残らない）になるようにした。ユーザー名・乗車時刻・エリア・区分の
//         どれか1つでも違えば別の投稿として扱われるので、違う端末から同時刻に
//         投稿した場合など、重複判定が効かないケースは残る点は留意
// 1.33.2: 投稿のたびに、候補提案用の乗車履歴キャッシュを一旦削除してから、裏で
//         スプレッドシートの最新データをまるまる取り直して作り直すように変更
//         （resetForm内）。1.33.0では「キャッシュは消さずそのまま残し、次に候補
//         ポップアップを開いた時に取り直す」方式にしていたが、投稿のたびに
//         古いキャッシュを握ったままにせず明示的に消してから作り直す形の方が
//         分かりやすいという要望により変更。取り直し自体はgetRideHistoryCached()を
//         投稿直後に呼ぶだけで、結果は待たない（投稿操作をブロックしない）。
//         投稿直後はPOST_SETTLE_MS(3秒)だけ待ってから実際の取得を行うのは変わらず
// 1.33.1: 【本命】「過去の乗車記録から選ぶ」の候補が、ダイヤ（運用シート）由来のものしか
//         出てこなくなる不具合を修正。原因は2つの処理の組み合わせだった。
//         ①候補の重複除去が「種別＋行先」だけをキーにしていて時刻を見ていなかったため、
//         同じ種別・行先で時刻違いの過去記録が複数あっても、現在時刻に一番近い1件しか
//         残らなかった。②さらにダイヤ側の候補とマージする際、発車時刻（分単位）が
//         一致する過去の乗車記録はダイヤ側に差し替えて消す処理があり、①で生き残った
//         唯一の候補がダイヤの発車時刻と一致すると、それも消されてしまっていた。
//         結果、過去の乗車記録ベースの候補が実質0件になり、ダイヤ由来の候補しか
//         表示されなくなっていた（1.32.8〜1.33.0のキャッシュ鮮度対策は見当違いで、
//         本当の原因はキャッシュではなくこの絞り込みロジック側にあった）。
//         ①は重複除去のキーに時刻（分単位）も含めるように変更し、時刻違いの記録は
//         別候補として残るようにした。②はダイヤ側とのマージ条件に行先の一致も
//         追加し、「本当に同じ列車」の時だけ差し替えるように厳格化した
// 1.33.0: 過去の乗車記録候補のキャッシュ方式を、show.html（過去の乗車記録一覧）と同じ
//         「キャッシュがあれば即表示→裏で必ず最新を取り直して、届いたら描き直す」方式に
//         作り直した。今までは「TTL（5分）が切れるまでキャッシュを使い回す」方式で、
//         取りに行くかどうかを時間で判断していたため、TTLの考え方自体やその前の
//         1.32.8〜1.32.11のpost-settle待ち等、場当たり的な対策を積み重ねる形になって
//         しまっていた。これをやめて、候補ポップアップを開くたびに必ず最新をGASへ
//         取りに行くように変更（show.htmlが毎回GAS_URLへ取りに行っているのと同じ考え方）。
//         ポップアップを開いた瞬間はキャッシュがあればそれで即座に候補を出し、その裏で
//         必ず最新を取得して、内容が変わっていれば候補を描き直す。投稿時もキャッシュを
//         消さずそのまま残すように変更（消すと取り直しが終わるまで「確認中...」しか
//         出せなくなるため）。post-settle待ち（投稿から3秒は再取得を待つ）はそのまま
//         残してあるので、投稿直後の書き込み未反映対策自体は引き続き効く
// 1.32.12: 最寄り駅から選んだ後の「方面を選択」ボタンの表示を、終着駅名だけ（例:「大日 方面」）
//          から、乗車駅から見てその方向にある次の実駅＋終着駅（例:「谷町六丁目・大日 方面」）に
//          変更。乗車駅から見てどっちへ進むかが名前だけで分かりやすいように、via_直通マーカーは
//          飛ばして直近の実駅を調べて添えるようにした（環状線の内回り／外回り選択は元から
//          同じ考え方で隣駅を添えていたので、それと揃えた形）
// 1.32.11: 【重要】1.32.10で投稿の送信方式をmode:"no-cors"から「応答を読み取れる送信」に
//          変更したところ、rides_gas側がその方式に対応しておらずCORSで応答が読めず常に
//          失敗扱いになってしまい、過去の乗車記録ベースの候補がほとんど出なくなる
//          （ダイヤ由来の候補しか出ない）重大な不具合を起こしてしまっていた。投稿の実送信を
//          元のmode:"no-cors"のfire-and-forgetに戻し、候補キャッシュの無効化も投稿直後に
//          無条件で行う元の形に戻した（1.32.8のpost-settle待ち、1.32.9のTTLはそのまま有効
//          なので、書き込み遅延への対策自体は引き続き効く）。送信結果を確認してから
//          キャッシュを更新するという1.32.10の方向性自体は妥当だが、実装にrides_gas側との
//          整合確認が足りなかった。再挑戦する場合はGAS側のレスポンス仕様を先に確認してから
//          にする
// 1.32.10: 投稿の送信自体を、成否が分かる形（mode:"no-cors"のfire-and-forgetをやめ、
//          Content-Type: text/plain で応答を読み取れる送信に変更。postToTransfersGASなどと
//          同じパターン）に変更。これにより「GASの書き込みが完了したかどうか」を実際に
//          確認できるようになったので、候補キャッシュの無効化（＝候補の再取得タイミング）は
//          固定時間で見切り発車するのではなく、送信の成功が確認できた時だけ行うように変更。
//          送信に失敗した場合は候補キャッシュに触らない（既存の自動リトライ＋1.32.9の
//          TTLで整合する）。1.32.8/1.32.9の対策は「いつ起きたか分からない書き込み遅延」への
//          時間稼ぎだったが、今回で根本原因（送信結果を確認せず時間だけで判断していたこと）
//          そのものに対応した
// 1.32.9: 「2日前に乗った記録が今日になっても過去の乗車記録の候補に出てこない」等、投稿から
//         時間が経っていて明らかにGAS側の書き込みは終わっているはずなのに候補に出ない不具合を
//         修正。原因は候補提案用キャッシュ（tuts4_community_ride_cache）に有効期限が無く、
//         この端末で自分が投稿した時にしかクリアされない仕組みだったこと。一度でも不完全な
//         状態（投稿漏れがある状態）のデータがキャッシュされると、次にこの端末で投稿するまで
//         何日でもそのまま残り続けてしまっていた。キャッシュに取得時刻を持たせ、5分経ったら
//         自動的に取り直すように変更（1.32.8の3秒待ちは新たに変なキャッシュが作られるのを
//         防ぐだけで、既に古くなったキャッシュ自体を直すものではなかったため、あわせて対応）
// 1.32.8: 投稿した直後すぐ「もう一度同じ駅で乗る」等をすると、その投稿自体が過去の乗車記録の
//         候補に出てこないことがある不具合を修正。投稿の実送信はmode:"no-cors"の
//         fire-and-forgetで、成否を待たず固定1秒後にキャッシュをクリアしていたため、
//         GAS側の書き込みがその1秒より遅れると、まだ反映されてない状態のデータを
//         取得・キャッシュしてしまっていたのが原因。投稿直後の再取得は、投稿から
//         一定時間（3秒）経つまで少し待ってから行うように変更
// 1.32.7: 過去の乗車記録の候補が「全然出ない・明らかに少ない」ことがある不具合を修正。
//         投稿直後にキャッシュを強制クリアする仕組み上、直後の再取得がGASの不安定さで
//         失敗すると、その空っぽの結果がページを開いている間ずっと固定キャッシュされて
//         しまっていたのが原因。①取得失敗時に自動で数回リトライ ②それでも失敗したら
//         「失敗した」という状態を引きずらず、次に呼ばれた時にまた取得し直すように変更
// 1.32.6: 最寄り駅検索の路線判定を強化。①路線名の一致（表記ゆれ吸収）だけでなく、
//         HeartRails側の隣駅（前後どちらか片方向だけでもOK）がマスタ側の並び順と
//         一致すれば、路線名が全然違っても物理的に同じ路線だと確信ありで判定できる
//         ようにした（getMasterNeighborStationsで駅マスタ上の前後の実駅を求め、
//         HeartRailsのprev/nextと照合）。②駅名の表記ゆれ対応を、小さい仮名⇔大きい
//         仮名だけでなく、新設のstationaliasシート（正式名称・通称）による別表記
//         （例:「難波」⇔「なんば」）にも対応（normalizeStationNameVariants /
//         isStationNameMatch）。★運営側の対応: スプレッドシートにstationaliasという
//         名前のシートを新規作成し、A列に「正式名称」、B列に「通称」の見出しを付けて、
//         マスタ側と別表記になっている駅の組を1行ずつ登録してください（同じ正式名称に
//         複数の通称を登録してもOK。1行目は見出し行）
// 1.32.5: 最寄り駅検索（findNearbyStationsFromPosition）で、同じ駅名が「路線名[区間]」の
//         ように区間ごとに複数行登録されている場合（例: 上越妙高駅の
//         「北陸新幹線[東京-上越妙高]」「北陸新幹線[上越妙高-敦賀]」）、HeartRails側の
//         区間なしの路線名にマッチする自分側の行をfindで最初の1件しか拾っておらず、
//         片方の区間しか候補に出てこなかったバグを修正。マッチする行を全部拾って
//         候補に出すように変更した（1.28.9でlinealias側に入れたのと同種の修正）
// 1.32.4: ヘッダーの「降車駅未回答」から回答しても赤ボタンが消えない不具合の修正の一環。
//         submitDescentValue内のローカルキャッシュ照合も、show.htmlのtimeKeyMatchと
//         同じ方式（文字列一致→ダメならDateとして比較）に統一して、時刻の表記ゆれ
//         （スプシ側"yyyy-MM-dd HH:mm" / ローカルdatetime-local由来"yyyy-MM-ddTHH:mm"）
//         で照合に失敗しないようにした（本体の原因はnav.js側、詳細はnav.js参照）
// 1.32.3: ダイヤ一覧の「路線」列を、「東海道新幹線, 山陽新幹線」のようにカンマ区切りで
//         複数入れられるように対応（直通運転で同じダイヤを2行に分けなくて済むように）
//         ダイヤ検索・過去の乗車記録候補の「現在時刻」判定にそれを使うように対応
//         新規追加が早く全端末に届く）。運用シートは、ダイヤ一覧の「最終更新」列を見て、
//         編集日時がキャッシュより新しければ2週間以内でも自動で取り直すように変更。
//         これにより、運営が編集するだけで全ユーザーの端末に自動反映されるようになった
//         （前バージョンの「自分の端末のキャッシュしか消せない」問題を解消）
//         無視して、近い順に最大10件表示するようになる（デフォルトOFF）
//         その路線のダイヤを裏で先読みするように対応。候補一覧を開く時の応答性が向上。
//         運用シートに「列車番号」列（A列、駅名の前）を追加対応。候補表示を
//         「列車番号(運番nn)」形式に変更（例: A0702S(運番02)）
//         「駅名（【未登録路線】路線名）」に変更。同じ駅に複数路線あれば路線ごとに分けて表示。
//         選ぶと路線名もテキストモードの路線欄に自動入力されるように対応
//         対応。反映せずにいると、nav.js側の自動判定がまだ古いキャッシュを見て
//         「未回答」と誤って再判定し、消したはずのヘッダーボタンが復活してしまっていた
// 1.30.3: 投稿直後に、今投稿したばかりの分の降車質問が即座に出てしまうバグを修正。
//         自動トリガー（投稿直後）は「前回の乗車」だけを対象にし、pendingへの
//         フォールバックはヘッダーボタンからの手動オープン時だけに限定した
//         （openPendingDescentManuallyとして分離）
// 1.30.2: 駅名の表記ゆれ（ヶ/ケ、っ/つ、ゃ/や等の小さい仮名⇔大きい仮名）を吸収するように
//         対応。HeartRailsと自分のマスタで表記が違うだけで「未登録」扱いになっていたのを修正。
//         一致した場合は自分側マスタの表記をプルダウンに使うように統一
// 1.30.1: 手入力モードの手動トグルを廃止。未登録駅を選んだ時だけ自動でテキスト入力
//         モードになるように変更（元に戻すボタンはテキストモード側に残してある）
// 1.29.0: 投稿1件目の時点でヘッダーの「降車駅未回答」ボタンがすぐ点滅するように変更
//         （今までは次の投稿をするまで出なかった）。ボタンから開いた場合は pending側を
//         使うようにし、実際に降車駅を記録したら pending側も正しく消えるように対応
// 1.28.9: linealiasの完全一致ルールが、同じ正式名称に対して最初の1行しか見ておらず、
//         2行に分けて複数の通称を登録しても片方しか有効にならなかったバグを修正。
//         同じ正式名称の行が複数あれば、その全部を候補として使うように変更
//         （例: コスモスクエアで「大阪南港ポートタウン線」がニュートラム・中央線の
//         両方にマッチするようにする場合など）
// 1.28.8: 通称・正式名称の不一致（最寄り駅検索で「駅名のみ一致」の候補が選ばれた時）を
//         運営用DiscordチャンネルにWebhookで通知する仕組みを追加
// 1.28.7: 最寄り駅検索で、HeartRailsが同じ駅名を複数の物理路線として返す場合の重複表示を修正。
//         駅名ごとにグルーピングし、確信ありの候補が1つでもあれば「駅名のみ一致」の
//         フォールバック候補は出さないように変更（モデル化してない路線のノイズを抑制）
// 1.28.6: 時刻を持つショートカットも他の候補と一緒に時刻順で並ぶように変更
//         （時刻未設定のショートカットのみ先頭に残す）
// 1.28.5: 候補一覧（乗車記録・ダイヤ）を時刻の昇順に並べ替えるように変更
//         （ショートカットは今まで通り先頭にまとめる）
// 1.28.4: 発車時刻が同じ乗車記録候補とダイヤ（運番）候補が両方出てしまうバグを修正。
//         同じ時刻なら乗車記録側を消して、運番の方を優先表示するように変更
// 1.28.3: ダイヤ候補の表示を、過去の乗車記録と同じ見た目にして、運番だけ右側に
//         小さく表示するように変更（🚉アイコンは廃止）
// 1.28.2: 運用シートに種別・行先の列（発車時刻の次・その次）を追加対応。増結は「/」区切りで
//         複数の種別・行先を1セルに入れられる（併結記録と同じ形式）。選択時に種別・行先も
//         自動入力されるように修正
// 1.28.1: ダイヤ一覧に「曜日区分」列（平日／土休日）を追加対応。今日と同じ曜日区分の
//         運用シートだけを候補に混ぜるように変更（未指定の行は今まで通り常に対象）
// 1.28.0: 新しい「ダイヤ」スプレッドシート（ダイヤ一覧＋運用シート<ID>_<運番>）に対応。
//         今の会社・路線・乗車駅に一致する運用シートを見て、発車時刻を「過去の乗車記録
//         から選ぶ」候補に混ぜる（🚉アイコン、運番表示、臨時フラグがあれば「臨時」と表示）。
//         選ぶと発車時刻のみ自動入力（種別・行先は運用データに無いので手動のまま）
// 1.27.0: 「臨時列車」トグルを追加（発車時刻の下・手入力フォームの発車時刻の下）。
//         ONで投稿すると、ridesシートの「臨時」列に記録され、過去の乗車記録の候補
//         一覧には出なくなる（rides_gas.gsが「臨時」列に書き込むよう対応が必要）
const countryURL = "https://opensheet.elk.sh/1ZooIjdlOwsLZVjQv6KN53h4X2JYUyULYuJTuhbgk95s/country";
const route = "https://opensheet.elk.sh/1ZooIjdlOwsLZVjQv6KN53h4X2JYUyULYuJTuhbgk95s/route";
const model = "https://opensheet.elk.sh/1ZooIjdlOwsLZVjQv6KN53h4X2JYUyULYuJTuhbgk95s/model";

let allCountryData = []; // 全データを保持
let allrouteData = [];
let allmodelData = [];
let allstationData = [];
let allsujitypeData = [];
let allboundData = [];
let allnumberData = [];
let allRemarkData = [];
let lineAliasData = []; // 路線名の正式名称⇄通称対応表（linealiasシート）
let linePrefixData = []; // 路線名の接頭辞（会社名部分）対応表（lineprefixシート）。例: 大阪→大阪メトロ
let stationAliasData = []; // 駅名の正式名称⇄通称対応表（stationaliasシート）。例: 難波⇄なんば
document.getElementById("username").value = localStorage.getItem("username");

// マスタデータ用の共通キャッシュ読み込み関数。
// キャッシュがあれば即座にhandlerへ渡し（体感速度優先）、裏で最新を取得して
// 取れ次第もう一度handlerへ渡す＋キャッシュを更新する（「更新中」表示等は出さず静かに行う）。
// opensheet側が一時的に配列以外（エラーレスポンス等）を返すことがあるため、1回だけ自動リトライする
// 運営専用：時刻シミュレーション（右下の時計ボタンで設定した時刻を「現在時刻」とみなす）
function getEffectiveNow() {
  if (localStorage.getItem("username") !== "運営") return new Date();
  const raw = localStorage.getItem("tuts4_admin_time_override");
  if (!raw) return new Date();
  const d = new Date(raw);
  return isNaN(d) ? new Date() : d;
}

function fetchCachedMasterData(cacheKey, url, handler) {
  // number シートは大きい(1〜2MB)ので localStorage ではなく IndexedDB に保存する
  if (cacheKey === "number" && window.tuts4IdbCache) {
    window.tuts4IdbCache.fetchMaster(cacheKey, url, handler, fetchJsonArrayWithRetry);
    return;
  }
  const key = "tuts4_master_" + cacheKey;

  try {
    const cached = localStorage.getItem(key);
    if (cached) handler(JSON.parse(cached));
  } catch (e) { /* 壊れたキャッシュは無視 */ }

  fetchJsonArrayWithRetry(url, cacheKey).then(data => {
    if (!data) return; // 取得失敗（配列以外）なら何もしない。キャッシュがあればそれを使い続ける
    handler(data);
    try { localStorage.setItem(key, JSON.stringify(data)); } catch (e) { /* 容量超過等は無視 */ }
  });
}

async function fetchJsonArrayWithRetry(url, label, attempts = 2) {
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url);
      const data = await res.json();
      if (Array.isArray(data)) return data;
    } catch (e) { /* 下でリトライ */ }
    if (i < attempts - 1) await new Promise(r => setTimeout(r, 1000));
  }
  console.error((label || url) + "取得エラー: 配列以外が返るか、通信に失敗しました");
  return null;
}


// areaの取得
fetchCachedMasterData("area", "https://opensheet.elk.sh/1ZooIjdlOwsLZVjQv6KN53h4X2JYUyULYuJTuhbgk95s/area", data => {
  const select = document.getElementById("area");
  select.innerHTML = '<option value="">選択してください</option>';
  data.forEach(row => {
    const val = row["えりあ"];
    const opt = document.createElement("option");
    opt.textContent = val;
    opt.value = val;
    select.appendChild(opt);
  });
});

// typeの取得
fetchCachedMasterData("type", "https://opensheet.elk.sh/1ZooIjdlOwsLZVjQv6KN53h4X2JYUyULYuJTuhbgk95s/type", data => {
  const select = document.getElementById("type");
  select.innerHTML = '<option value="">選択してください</option>';
  data.forEach(row => {
    const val = row["区分"];
    const opt = document.createElement("option");
    opt.textContent = val;
    opt.value = val;
    select.appendChild(opt);
  });
});

// countryデータをまとめて読み込み
fetchCachedMasterData("country", countryURL, data => {
  allCountryData = data;
});

// areaまたはtypeが変わったら、countryプルダウンを更新
document.getElementById("area").addEventListener("change", updateCountryList);
document.getElementById("type").addEventListener("change", updateCountryList);

function updateCountryList() {
  const areaVal = document.getElementById("area").value;
  const typeVal = document.getElementById("type").value;
  const select = document.getElementById("country");

  select.innerHTML = '<option value="">選択してください</option>';

  // 両方選ばれていなければ終了
  if (!areaVal || !typeVal) return;

  // スプレッドシートの country シート構成が:
  // えりあ | 区分 | 会社
  const filtered = allCountryData.filter(row =>
    row["えりあ"] === areaVal && row["区分"] === typeVal
  );

  // 重複を排除
  const companies = [...new Set(filtered.map(r => r["会社"]))];

  companies.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    select.appendChild(opt);
  });
}



// routeデータをまとめて読み込み
fetchCachedMasterData("route", route, data => {
  allrouteData = data;
  updateCoupleButtonVisibility();
});

// areaまたはtypeが変わったら、countryプルダウンを更新
document.getElementById("type").addEventListener("change", updaterouteList);
document.getElementById("country").addEventListener("change", updaterouteList);

function updaterouteList() {
  const typeVal = document.getElementById("type").value;
  const countryVal = document.getElementById("country").value;
  const select = document.getElementById("route");

  select.innerHTML = '<option value="">選択してください</option>';

  // 両方選ばれていなければ終了
  if (!typeVal || !countryVal) return;

  // スプレッドシートの route シート構成が:
  // 区分 | 会社 | 路線
  const filtered = allrouteData.filter(row =>
    row["区分"] === typeVal && row["会社"] === countryVal
  );

  // 重複を排除
  const companies = [...new Set(filtered.map(r => r["路線"]))];

  companies.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    select.appendChild(opt);
  });
}



// modelデータをまとめて読み込み
fetchCachedMasterData("model", model, data => {
  allmodelData = data;
});

// areaまたはtypeが変わったら、countryプルダウンを更新
document.getElementById("route").addEventListener("change", updatemodelList);

function updatemodelList() {
  const routeVal = document.getElementById("route").value;
  const select = document.getElementById("model");

  select.innerHTML = '<option value="">選択してください</option>';

  // 両方選ばれていなければ終了
  if (!routeVal) { updateModelTriggerLabel(); return; }

  // 会社共通の列車（model シートの A列に路線名ではなく会社名を入れた行）も選べるようにする
  const companyVal = document.getElementById("country")?.value || "";
  const filtered = allmodelData.filter(row =>
    row["路線"] === routeVal || (companyVal && row["路線"] === companyVal)
  );

  // 重複を排除
  const companies = [...new Set(filtered.map(r => r["車両形式"]))];

  companies.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    select.appendChild(opt);
  });

  updateModelTriggerLabel();
}



// stationデータをまとめて読み込み
fetchCachedMasterData("station", "https://opensheet.elk.sh/1ZooIjdlOwsLZVjQv6KN53h4X2JYUyULYuJTuhbgk95s/station", data => {
  allstationData = data;
  updatestationList();
  prefetchTransferCandidates(); // 次の乗車駅の乗換候補を先読み（降車ダイアログの判定用）
});

document.getElementById("route").addEventListener("change", updatestationList);

// 併結で追加された分も含め、.station-select を全て更新する
/* ----------------------------------------
   直通運転（via_）対応
   station シートに「via_路線名」という駅名を登録しておくと、物理的な駅ではなく
   「ここで別路線に直通する」という目印として扱う。表示は「→ 〇〇線へ直通」に変換し、
   降車駅としてこれを選ぶと、そのままフォームが直通先の路線までジャンプする。
---------------------------------------- */
function isViaEntry(name) {
  return typeof name === "string" && name.startsWith("via_");
}
function viaTargetRoute(name) {
  // "#" 以降はディスアンビゲーション用のタグ（例: 東西線の両端がどちらも同じ路線に直通する場合、
  // "via_JR中央・総武線各駅停車#中野方面" のように付けて、2つのvia_を別物として区別できるようにする）
  return name.slice(4).split("#")[0];
}
function formatStationOption(name) {
  return isViaEntry(name) ? `→ ${viaTargetRoute(name)}へ直通` : name;
}

// via_駅名の位置の前後で、一番近い「実駅」（via_ではない駅）を探す
// referenceStation（今来た側の駅）が分かれば、その駅がvia_より前か後ろかで探す方向を決める
// （降車駅ポップアップで via_ を直接タップした際に、接続駅として自動記録するために使う）

function updatestationList() {
  const routeVal = document.getElementById("route").value;
  const selects = document.querySelectorAll(".station-select");
  if (!allstationData) return;

  const filtered = routeVal
    ? allstationData.filter(row => row["路線"] === routeVal)
    : [];
  const names = [...new Set(filtered.map(r => r["駅名"]).filter(n => !isViaEntry(n)))];

  selects.forEach(select => {
    const current = select.value;
    select.innerHTML = '<option value="">選択してください</option>';
    names.forEach(c => {
      const opt = document.createElement("option");
      opt.value = c;
      opt.textContent = c;
      select.appendChild(opt);
    });
    if (names.includes(current)) select.value = current;
  });
}



// sujitypeデータをまとめて読み込み
fetchCachedMasterData("sujitype", "https://opensheet.elk.sh/1ZooIjdlOwsLZVjQv6KN53h4X2JYUyULYuJTuhbgk95s/sujitype", data => {
  allsujitypeData = data;
  updatesujitypeList();
});

document.getElementById("route").addEventListener("change", updatesujitypeList);

// 併結で追加された分も含め、.sujitype-select を全て更新する
// 種別の選択肢：マスタのsujitypeに種別がある路線だけ、末尾に「回送」「臨時」「団体」を足す（すでにあれば重複させない）
const EXTRA_SUJITYPES = ["回送", "臨時", "団体"];
function sujitypeNamesFor(routeVal) {
  const names = routeVal
    ? [...new Set((allsujitypeData || []).filter(r => r["路線"] === routeVal).map(r => r["種別"]))].filter(Boolean)
    : [];
  if (!names.length) return names;
  EXTRA_SUJITYPES.forEach(x => { if (!names.includes(x)) names.push(x); });
  return names;
}
function updatesujitypeList() {
  const routeVal = document.getElementById("route").value;
  const selects = document.querySelectorAll(".sujitype-select");
  if (!allsujitypeData) return;

  const names = sujitypeNamesFor(routeVal);

  selects.forEach(select => {
    const current = select.value;
    select.innerHTML = '<option value="">選択してください</option>';
    names.forEach(c => {
      const opt = document.createElement("option");
      opt.value = c;
      opt.textContent = c;
      select.appendChild(opt);
    });
    if (names.includes(current)) select.value = current;
  });
}



// boundデータをまとめて読み込み
fetchCachedMasterData("bound", "https://opensheet.elk.sh/1ZooIjdlOwsLZVjQv6KN53h4X2JYUyULYuJTuhbgk95s/bound", data => {
  allboundData = data;
  updateboundList();
});

document.getElementById("route").addEventListener("change", updateboundList);

// 併結で追加された分も含め、.bound-select を全て更新する
function updateboundList() {
  const routeVal = document.getElementById("route").value;
  const selects = document.querySelectorAll(".bound-select");
  if (!allboundData) return;

  const filtered = routeVal
    ? allboundData.filter(row => row["路線"] === routeVal)
    : [];
  const names = [...new Set(filtered.map(r => r["行先"]))];

  selects.forEach(select => {
    const current = select.value;
    select.innerHTML = '<option value="">選択してください</option>';
    names.forEach(c => {
      const opt = document.createElement("option");
      opt.value = c;
      opt.textContent = c;
      select.appendChild(opt);
    });
    if (names.includes(current)) select.value = current;
  });
}



/* ----------------------------------------
   併結（まとまりBの複製）対応
   マスタデータ（route シート）の D列がチェック（TRUE）の路線だけ
   「併結を追加」ボタンを表示する
---------------------------------------- */
let rideBlockCount = 1;

function routeHasCoupling(routeVal) {
  if (!routeVal || !allrouteData || !allrouteData.length) return false;

  const typeVal = document.getElementById("type").value;
  const countryVal = document.getElementById("country").value;

  const row = allrouteData.find(r =>
    r["路線"] === routeVal &&
    (!typeVal || r["区分"] === typeVal) &&
    (!countryVal || r["会社"] === countryVal)
  ) || allrouteData.find(r => r["路線"] === routeVal);

  if (!row) return false;

  // D列は「併結」列。TRUE/チェック済みなら併結可能とみなす
  const v = row["併結"];

  return v === true || v === 1 ||
    ["true", "TRUE", "1", "はい", "有", "✓"].includes(String(v).trim());
}

function updateCoupleButtonVisibility() {
  const routeVal = document.getElementById("route").value;
  const btn = document.getElementById("coupleBtn");
  btn.style.display = routeHasCoupling(routeVal) ? "block" : "none";
  updateFormationBoxVisibility();
}

// 路線シートの「貫通」がTRUEの路線では、連結編成数・乗車位置を出さない
function isThroughRoute(routeVal) {
  if (!routeVal || !allrouteData || !allrouteData.length) return false;
  // 併結の判定（routeHasCoupling）と同じ探し方：区分・会社が合う行を優先し、無ければ路線名だけで探す
  const typeVal = document.getElementById("type")?.value || "";
  const countryVal = document.getElementById("country")?.value || "";
  const row = allrouteData.find(r =>
    r["路線"] === routeVal && (!typeVal || r["区分"] === typeVal) && (!countryVal || r["会社"] === countryVal)
  ) || allrouteData.find(r => r["路線"] === routeVal);
  if (!row) return false;
  const v = row["貫通"];
  return v === true || v === 1 || ["true", "TRUE", "True", "1", "はい", "有", "✓"].includes(String(v == null ? "" : v).trim());
}
// 候補（運用）の所属路線の設定で「併結にまとめない（貫通オンリー）」かどうかを見る（1.63.9）。
// diagRoutes はダイヤ一覧の「路線」列。どれかが「併結TRUEかつ貫通でない」ならまとめる（false）。
// 貫通路線だけが所属なら分ける（true）。所属が分からない時は fallback（選択中の路線の判定）を使う。
function candidateThroughOnly(c, fallback) {
  const routes = (c && c.diagRoutes) || [];
  if (!routes.length || !allrouteData || !allrouteData.length) return !!fallback;
  const flagTrue = v => v === true || v === 1 || ["true", "TRUE", "True", "1", "はい", "有", "✓"].includes(String(v == null ? "" : v).trim());
  let known = false, through = false;
  for (const routeVal of routes) {
    const row = allrouteData.find(r => r["路線"] === routeVal && (!c.diagCompany || r["会社"] === c.diagCompany))
      || allrouteData.find(r => r["路線"] === routeVal);
    if (!row) continue;
    known = true;
    if (flagTrue(row["併結"]) && !flagTrue(row["貫通"])) return false;
    if (flagTrue(row["貫通"])) through = true;
  }
  return known ? through : !!fallback;
}
function updateFormationBoxVisibility() {
  const box = document.getElementById("formationBox");
  if (!box) return;
  const routeVal = document.getElementById("route")?.value || "";
  const hide = !!routeVal && isThroughRoute(routeVal);
  const want = hide ? "none" : "";
  if (box.style.display !== want) box.style.display = want;
}
// 路線が別の経路（最寄り駅から選ぶ・履歴から選ぶ・下書きの復元など）で切り替わっても、必ず追従させる
setInterval(updateFormationBoxVisibility, 500);
function formationBoxHidden() {
  const box = document.getElementById("formationBox");
  return !!box && box.style.display === "none";
}

// 路線を変更したら、併結ブロックは一旦1つに戻す
function resetRideBlocksToOne() {
  const container = document.getElementById("rideBlocks");
  const blocks = container.querySelectorAll(".ride-block");
  blocks.forEach((b, i) => { if (i > 0) b.remove(); });
  rideBlockCount = 1;
  _formCountTouched = false;
  syncFormCountToBlocks();
}

// 連結編成数・乗車位置（前から何個目）。連結編成数は、手で変えるまでは併結ブロックの数に合わせる
let _formCountTouched = false;
function rebuildFormPos(keep) {
  const cnt = Number(document.getElementById("formCount")?.value) || 1;
  const sel = document.getElementById("formPos");
  if (!sel) return;
  const cur = Number(keep != null ? keep : sel.value) || 1;
  sel.innerHTML = Array.from({ length: cnt }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join("");
  sel.value = String(Math.min(cur, cnt));
  updateStepperUI();
}
// 丸3つ（−／数／＋）の表示を、選択値に合わせて更新する
function updateStepperUI() {
  const cnt = Number(document.getElementById("formCount")?.value) || 1;
  const pos = Number(document.getElementById("formPos")?.value) || 1;
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = String(v); };
  set("formCountVal", cnt); set("formPosVal", pos);
  document.querySelectorAll(".step-btn").forEach(b => {
    const d = Number(b.dataset.d), t = b.dataset.step;
    b.disabled = t === "formCount" ? (d < 0 ? cnt <= 1 : cnt >= 12) : (d < 0 ? pos <= 1 : pos >= cnt);
  });
}
document.querySelectorAll(".step-btn").forEach(b => {
  b.addEventListener("click", () => {
    const d = Number(b.dataset.d);
    if (b.dataset.step === "formCount") {
      _formCountTouched = true; // 手で変えたら、併結の数に合わせるのをやめる
      const cnt = Math.max(1, Math.min(12, (Number(document.getElementById("formCount").value) || 1) + d));
      document.getElementById("formCount").value = String(cnt);
      rebuildFormPos();
    } else {
      const sel = document.getElementById("formPos");
      const cnt = Number(document.getElementById("formCount").value) || 1;
      sel.value = String(Math.max(1, Math.min(cnt, (Number(sel.value) || 1) + d)));
      updateStepperUI();
      if (typeof onFormPosChanged === "function") onFormPosChanged(); // 乗車位置に対応する編成に車番を差し替える（1.63.5）
    }
    if (typeof saveDraft === "function") saveDraft();
  });
});
updateStepperUI();
function setFormCount(n, pos) {
  const el = document.getElementById("formCount");
  if (!el) return;
  el.value = String(Math.max(1, Math.min(12, n)));
  rebuildFormPos(pos);
}
function syncFormCountToBlocks() {
  if (_formCountTouched) return;
  const n = document.querySelectorAll("#rideBlocks .ride-block").length || 1;
  setFormCount(n);
}
function removeCoupling(btn) {
  btn.closest(".ride-block").remove();
  syncFormCountToBlocks();
}
document.getElementById("formCount")?.addEventListener("change", e => {
  if (e.isTrusted) _formCountTouched = true; // 手で変えたら、併結の数に合わせるのをやめる
  rebuildFormPos();
});

document.getElementById("formPos")?.addEventListener("change", () => {
  updateStepperUI();
  if (typeof onFormPosChanged === "function") onFormPosChanged(); // 乗車位置に対応する編成に車番を差し替える（1.63.5）
});
document.getElementById("route").addEventListener("change", () => {
  if (typeof clearAutoFormationCandidate === "function") clearAutoFormationCandidate();
  resetRideBlocksToOne();
  updateCoupleButtonVisibility();
  updateFormationBoxVisibility();
});

function addCoupling() {
  rideBlockCount++;
  const container = document.getElementById("rideBlocks");

  const block = document.createElement("div");
  block.className = "ride-block";
  block.dataset.index = rideBlockCount - 1;
  block.innerHTML = `
    <div class="ride-block-head">
      <span class="ride-block-label">併結 ${rideBlockCount}号車</span>
      <button type="button" class="remove-couple-btn" onclick="removeCoupling(this)">✕ 削除</button>
    </div>
    <div class="ride-block-row">
      <div class="field stack-field">
        <label class="mini-label">種別</label>
        <select class="sujitype-select"><option value="">選択してください</option></select>
        <label class="mini-label">行先</label>
        <select class="bound-select"><option value="">選択してください</option></select>
      </div>
    </div>
  `;
  container.appendChild(block);

  // 新しく増えたプルダウンにも選択肢を反映（乗車駅は最初のブロックのみなので更新不要）
  updatesujitypeList();
  updateboundList();
  syncFormCountToBlocks();
}



// numberデータをまとめて読み込み
fetchCachedMasterData("number", "https://opensheet.elk.sh/1ZooIjdlOwsLZVjQv6KN53h4X2JYUyULYuJTuhbgk95s/number", data => {
  allnumberData = data;
});

// modelが変わったら、numberプルダウンを更新
document.getElementById("model").addEventListener("change", updatenumberList);

function updatenumberList() {
  const modelVal = document.getElementById("model").value;
  const select = document.getElementById("number");

  select.innerHTML = '<option value="">選択してください</option>';

  // 両方選ばれていなければ終了
  if (!modelVal) { updateNumberTriggerLabel(); return; }

  // スプレッドシートの number シート構成が:
  // 車両形式 | 車番
  // "****7連****" のようなグループ見出し行は実際の編成では無いので除外する
  const filtered = allnumberData.filter(row =>
    row["車両形式"] === modelVal && formationGroupHeaderLabel(row["車番"]) === null
  );

  // 重複を排除
  const companies = [...new Set(filtered.map(r => cleanFormationNumber(r["車番"])))].filter(Boolean);

  companies.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    select.appendChild(opt);
  });

  updateNumberTriggerLabel();
}



// 投稿ボタンの連打で同じ内容が重複投稿されるのを防ぐためのガード。
// 「ユーザー名・乗車時刻・エリア・区分」が全部同じ投稿が、直近DUPLICATE_GUARD_MSの
// 間にもう一度送られようとしたら、新規送信はせず今回の分はスキップする
let _lastSubmitKey = "";
let _lastSubmitAt = 0;
const DUPLICATE_GUARD_MS = 8000;

// 投稿ボタン。中身(_uploadImpl)のどこかで予期しない例外が出ても、無反応にならず
// 原因をアラートで知らせてボタンを元に戻す
function upload() {
  try {
    _uploadImpl();
  } catch (e) {
    console.error("投稿処理でエラー:", e);
    const b = document.getElementById("uploadSubmitBtn");
    if (b) b.disabled = false;
    try { hideLoadingPopup(); } catch (e2) { /* ignore */ }
    alert("投稿処理でエラーが発生しました。\n" + (e && e.message ? e.message : e) +
          "\n\n設定ページの「全キャッシュを今すぐ更新」を押してから、もう一度お試しください。");
  }
}

function _uploadImpl() {
    const btn = document.getElementById("uploadSubmitBtn");
    // 送信中（前回のupload()がまだ後処理中）に連打された場合は何もしない
    if (btn && btn.disabled) return;

    const usernameValue = document.getElementById('username').value;
    const timeValue = document.getElementById('departing_time').value;

    const isTextMode = typeof _textInputModeActive !== "undefined" && _textInputModeActive;
    const g = id => document.getElementById(id)?.value || "";

    const areaValue = isTextMode ? g('area_text') : document.getElementById('area').value;
    const typeValue = isTextMode ? g('type_text') : document.getElementById('type').value;
    const countryValue = isTextMode ? g('country_text') : document.getElementById('country').value;
    const routeValue = isTextMode ? g('route_text') : document.getElementById('route').value;
    const modelValue = isTextMode ? g('model_text') : document.getElementById('model').value;

    // 乗車駅は1つ目のまとまりB（併結でも乗る場所は同じなので）
    let stationValue;
    let sujitypeValue;
    let boundValue;
    if (isTextMode) {
      stationValue = g('station_text');
      sujitypeValue = g('sujitype_text');
      boundValue = g('bound_text');
    } else {
      const stationSelects = document.querySelectorAll(".station-select");
      stationValue = stationSelects.length ? stationSelects[0].value : "";

      // 併結時は 種別1/種別2/... 行先1/行先2/... のように「/」区切りで結合
      // （スプレッドシートの形は崩さず、1セルに複数分を記録する）
      sujitypeValue = [...document.querySelectorAll(".sujitype-select")]
        .map(el => el.value).filter(Boolean).join("/");
      boundValue = [...document.querySelectorAll(".bound-select")]
        .map(el => el.value).filter(Boolean).join("/");
    }

    const numberValue = isTextMode ? g('number_text') : document.getElementById('number').value;
    const memoValue = document.getElementById('memo').value;
    const isExtraValue = document.getElementById('isExtraTrain')?.checked ? "TRUE" : "";
    console.log(numberValue)

  // エリア・区分が未入力の「空投稿」を防ぐ（この2つが埋まっていれば、それ以降の
  // 会社・路線・乗車駅等のプルダウンも連動して絞り込まれる設計になっているため、
  // ここを必須にするのが一番手っ取り早い）
  if (!areaValue || !typeValue) {
    alert("エリアと区分を選択してください");
    return;
  }

  const payload = {
    usernameValue,
    timeValue,
    areaValue,
    typeValue,
    countryValue,
    routeValue,
    modelValue,
    stationValue,
    sujitypeValue,
    boundValue,
    numberValue,
    memoValue,
    isExtraValue,
    // 連結編成数と、前から何個目の編成に乗るか（走行位置MAPで、その編成にだけ車両アイコン・編成番号を出すために使う）
    couplingCountValue: formationBoxHidden() ? "" : (g('formCount') || "1"),
    ridePosValue: formationBoxHidden() ? "" : (g('formPos') || "1")
  };

  // 送信を連打すると同じ内容の投稿が何件もできてしまう対策。
  // 「ユーザー名・乗車時刻・エリア・区分」が直近と全く同じなら、新規送信はせず
  // 今回の分はスキップする（＝最初の1件だけが残り、結果的に上書きと同じ見た目になる）
  const submitKey = [usernameValue, timeValue, areaValue, typeValue].join("|");
  if (submitKey === _lastSubmitKey && Date.now() - _lastSubmitAt < DUPLICATE_GUARD_MS) {
    console.log("同じ内容の投稿が短時間に連続したため、今回の送信はスキップしました:", submitKey);
    alert("同じ内容の投稿を直前に送信済みです（連打防止のため、今回は送信しませんでした）");
    return;
  }
  _lastSubmitKey = submitKey;
  _lastSubmitAt = Date.now();

  // ▼ここにGASのデプロイURLを入れる
  const scriptURL = "https://script.google.com/macros/s/AKfycbzuhYRx9gyb5J1a-6ZuxmcCepIU1hIMnuBo58wh5CTYMWE785YAnuJY4ckm_13-ZHc7/exec";

  // まずローカルに一時保存してから送信する（失敗時は残しておいて、あとで自動リトライする）
  const entryId = Date.now() + "_" + Math.random().toString(36).slice(2);
  const queue = getPendingPosts();
  queue.push({ id: entryId, payload });
  setPendingPosts(queue);

  if (btn) btn.disabled = true;
  try { showLoadingPopup(); } catch (e) { console.error("読み込み表示でエラー:", e); }

  // 1.32.10で「応答を読み取れる送信（Content-Type: text/plain）」に変更したが、
  // rides_gas側がこの方式のレスポンスに対応しておらず、CORSで応答が読めず常に失敗扱いに
  // なってしまい、結果的に過去の乗車記録ベースの候補がほぼ出なくなる重大な不具合を
  // 起こしてしまった。投稿の実送信は、元のmode:"no-cors"のfire-and-forgetに戻す
  fetch(scriptURL, {
    method: "POST",
    mode: "no-cors",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  })
    .then(() => {
      setPendingPosts(getPendingPosts().filter(e => e.id !== entryId));
    })
    .catch(err => {
      console.error("送信エラー（あとで自動的に再送します）:", err);
    });

  // 後処理のどれかで例外が出ても、他の後処理とボタンの復帰が止まらないようにする
  // （以前は途中で例外が出ると、ボタンがdisabledのまま戻らず「押しても反応しない」状態になり得た）
  const safe = (label, fn) => { try { fn(); } catch (e) { console.error(`投稿後の処理でエラー（${label}）:`, e); } };
  setTimeout(() => {
    safe("ログ", () => logAction("post", `投稿: ${routeValue} / ${modelValue} ${numberValue} / ${stationValue} → ${boundValue}`));
    safe("乗り継ぎ記録", () => handleTripBookkeeping(routeValue, boundValue, timeValue, stationValue, sujitypeValue));
    safe("読み込み表示を閉じる", () => hideLoadingPopup());
    safe("スタンプ表示", () => showStampPopup(modelValue, numberValue));
    safe("フォームのクリア", () => resetForm());
    if (btn) btn.disabled = false;
  }, 1000);
  // 念のための保険：何があっても数秒後にはボタンを必ず押せる状態に戻す
  setTimeout(() => { if (btn) btn.disabled = false; }, 5000);
}

// 投稿完了後、次の入力に備えてフォームを全クリアする
function resetForm() {
  ["area", "type", "country", "route", "model", "number"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  ["area_text", "type_text", "country_text", "route_text", "station_text", "sujitype_text", "bound_text", "model_text", "number_text"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  if (typeof toggleTextInputMode === "function") toggleTextInputMode(false);

  const timeEl = document.getElementById("departing_time");
  if (timeEl) timeEl.value = "";
  setSelectedTrainNumberLabel(null);
  _formCountTouched = false;
  setFormCount(1, 1);
  const memoEl = document.getElementById("memo");
  if (memoEl) memoEl.value = "";
  const extraEl = document.getElementById("isExtraTrain");
  if (extraEl) extraEl.checked = false;

  // route/model の変更カスケードを明示的に発火し、駅・種別・行先・車番の選択肢や
  // 併結ブロック（まとまりB）・併結ボタンもまとめてクリアする
  const routeEl = document.getElementById("route");
  if (routeEl) routeEl.dispatchEvent(new Event("change", { bubbles: true }));
  const modelEl = document.getElementById("model");
  if (modelEl) modelEl.dispatchEvent(new Event("change", { bubbles: true }));

  const resultBox = document.getElementById("geoStationResult");
  if (resultBox) resultBox.innerHTML = "";

  // 候補用の乗車記録はキャッシュせず毎回取りに行く（v1.34.0）。投稿直後だけ、GAS側の
  // 書き込みが終わる分（POST_SETTLE_MS）待ってから取得するよう、投稿時刻だけ記録しておく
  _lastPostAt = Date.now();

  // 入力内容の下書きも消す（クリアボタン／投稿完了のどちらでもここを通る）
  localStorage.removeItem("tuts4_form_draft");
}

function setCurrentDateTime() {
  const now = new Date();

  // yyyy-MM-ddTHH:mm の形式に整える
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");

  const localDatetime = `${year}-${month}-${day}T${hours}:${minutes}`;
  document.getElementById("departing_time").value = localDatetime;

}


/* ----------------------------------------
   備考（remark）データの取得
---------------------------------------- */
fetchCachedMasterData("desc", "https://opensheet.elk.sh/1ZooIjdlOwsLZVjQv6KN53h4X2JYUyULYuJTuhbgk95s/desc", data => {
  allRemarkData = data;
});

// 路線が変わったら備考を更新
document.getElementById("route").addEventListener("change", updateRemarkList);

function updateRemarkList() {
  const routeVal = document.getElementById("route").value;
  const descmsg = document.getElementById("desc");

  // 必ず最初に空にする
  descmsg.textContent = "";

  if (!routeVal) return;

  // 路線が一致し、備考が存在するものだけに絞る
  const filtered = allRemarkData.filter(row =>
    row["路線"] === routeVal && row["備考"]
  );

  // 該当路線がスプレッドシートに存在しない場合
  if (filtered.length === 0) {
    descmsg.textContent = "";
    return;
  }

  // 備考の重複を除去
  const items = [...new Set(filtered.map(r => r["備考"]))];

  // p要素なので文字列として結合して表示
  descmsg.textContent = items.join(" / ");
}



/* ----------------------------------------
   ※ 旧「初乗車/○回目」表示（checkRideHistory）は削除
   投稿後のスタンプポップアップ（showStampPopup, index.html側）に統合済み
---------------------------------------- */



/* ----------------------------------------
   現在地から最寄り駅を探す
   HeartRails Express（駅名＋乗り入れ路線をキー無しで取得できる無料API）で
   近くの駅と路線の組を取得し、自分のマスタデータ（station シート：路線・駅名）と
   「駅名・路線名が完全一致」するものだけを候補としてリストアップする。
   選択すると、エリア・区分・会社・路線・乗車駅まで自動で埋まる（ショートカットと同じ仕組み）。
---------------------------------------- */
// 正式社名⇄通称・表記ゆれの対応表（linealiasシート：正式名称・通称）
fetchCachedMasterData("linealias", "https://opensheet.elk.sh/1ZooIjdlOwsLZVjQv6KN53h4X2JYUyULYuJTuhbgk95s/linealias", data => {
  lineAliasData = data
    .map(row => ({ official: row["正式名称"] || "", alias: row["通称"] || "" }))
    .filter(r => r.official && r.alias);
});

// 路線名の接頭辞（会社名部分）の対応表（lineprefixシート：正式接頭辞・通称接頭辞）
// 例: 大阪メトロの各路線がHeartRails側で「大阪○○線」（大阪メトロの「メトロ」が省略された形）
// で返ってくる場合、「大阪」→「大阪メトロ」と1行登録しておけば、○○の部分が何であっても
// まとめて変換できる（路線名を1本ずつ完全一致で登録する必要が無い）
fetchCachedMasterData("lineprefix", "https://opensheet.elk.sh/1ZooIjdlOwsLZVjQv6KN53h4X2JYUyULYuJTuhbgk95s/lineprefix", data => {
  linePrefixData = data
    .map(row => ({ officialPrefix: row["正式接頭辞"] || "", aliasPrefix: row["通称接頭辞"] || "" }))
    .filter(r => r.officialPrefix && r.aliasPrefix);
});

// 駅名の正式名称⇄通称の対応表（stationaliasシート：正式名称・通称）。
// 例: マスタ側は「難波」だがHeartRails側は「なんば」で返ってくる、のような
// 漢字⇔かな等の表記ゆれ（KANA_SIZE_VARIANTSでは吸収できない別物の表記）に対応する。
// linealiasと同じ形式（1つの正式名称に複数の通称を登録してもOK）
fetchCachedMasterData("stationalias", "https://opensheet.elk.sh/1ZooIjdlOwsLZVjQv6KN53h4X2JYUyULYuJTuhbgk95s/stationalias", data => {
  stationAliasData = data
    .map(row => ({ official: row["正式名称"] || "", alias: row["通称"] || "" }))
    .filter(r => r.official && r.alias);
});

// 1つの路線名から、あり得る正規化候補を複数作る（接頭辞を置き換えた版・置き換えない版の両方）。
// どちらか一方だけを正解と決め打ちすると、置き換えが逆に邪魔をするケース
// （例:「大阪環状線」を「大阪メトロ環状線」にしてしまい、本来の「JR大阪環状線」と
// マッチしなくなる）があるため、両方を候補として残し、比較時にどちらかで一致すればOKとする
function normalizeLineNameVariants(name) {
  if (!name) return [""];
  const base = String(name).trim();

  // ① 路線名まるごとの完全一致ルールがあれば、それを候補として使う
  // （同じ正式名称に複数の通称を登録しておけば、両方とも候補として扱われる）
  const exactMatches = lineAliasData.filter(({ official }) => official === base);
  if (exactMatches.length) return exactMatches.map(m => m.alias.trim());

  // ② 通称・部分一致（正式社名の一部を通称に置き換え）を適用したベース版
  let withAlias = base;
  lineAliasData.forEach(({ official, alias }) => { withAlias = withAlias.split(official).join(alias); });
  const variants = [withAlias.trim()];

  // ③ さらに接頭辞（会社名部分）を置き換えた版も候補に追加する（②はそのまま残す）
  const prefixRule = linePrefixData.find(({ officialPrefix }) => base.startsWith(officialPrefix));
  if (prefixRule) {
    let withPrefix = prefixRule.aliasPrefix + base.slice(prefixRule.officialPrefix.length);
    lineAliasData.forEach(({ official, alias }) => { withPrefix = withPrefix.split(official).join(alias); });
    variants.push(withPrefix.trim());
  }

  return variants;
}

// 表記ゆれを吸収したうえで「一致」または「片方がもう片方を包含」していればOKとみなす。
// 双方の候補（接頭辞を置き換えた版・置き換えない版）の組み合わせを全部試し、
// どれか1つでも一致すればマッチとする
function isLineMatch(masterLine, apiLine) {
  const masterVariants = normalizeLineNameVariants(masterLine);
  const apiVariants = normalizeLineNameVariants(apiLine);

  for (const a of masterVariants) {
    for (const b of apiVariants) {
      if (!a || !b) continue;
      if (a === b || a.includes(b) || b.includes(a)) return true;
      // 末尾の「線」を除いた核部分でも比較（さらに表記ゆれに強くする）
      const coreA = a.replace(/線$/, "");
      const coreB = b.replace(/線$/, "");
      if (coreA && coreB && (coreA === coreB || a.includes(coreB) || b.includes(coreA))) return true;
    }
  }
  return false;
}

// 「現在時刻を入力」ボタン（index.html側）から、位置情報取得後に呼ばれる
// 駅名の表記ゆれ（小さい仮名・カタカナ ⇔ 大きい仮名・カタカナ）を吸収する。
// 例:「榴ヶ岡」と「榴ケ岡」、「三軒茶屋」の「や」等が別データソースで揺れるケースに対応
const KANA_SIZE_VARIANTS = [
  ["ヶ", "ケ"], ["ヵ", "カ"],
  ["ぁ", "あ"], ["ぃ", "い"], ["ぅ", "う"], ["ぇ", "え"], ["ぉ", "お"],
  ["っ", "つ"], ["ゃ", "や"], ["ゅ", "ゆ"], ["ょ", "よ"],
  ["ァ", "ア"], ["ィ", "イ"], ["ゥ", "ウ"], ["ェ", "エ"], ["ォ", "オ"],
  ["ッ", "ツ"], ["ャ", "ヤ"], ["ュ", "ユ"], ["ョ", "ヨ"]
];
function normalizeKanaSize(name) {
  let s = String(name || "");
  KANA_SIZE_VARIANTS.forEach(([small, large]) => { s = s.split(small).join(large); });
  return s;
}

// 駅名から、あり得る表記候補を複数作る（stationaliasシートの正式名称⇄通称の置き換え＋
// 小さい仮名⇔大きい仮名の吸収）。normalizeLineNameVariantsの駅名版。
// 例:「難波」→「なんば」のような、KANA_SIZE_VARIANTSでは吸収できない別物の表記ゆれに対応
function normalizeStationNameVariants(name) {
  const base = normalizeKanaSize(name);
  const variants = new Set([base]);
  stationAliasData.forEach(({ official, alias }) => {
    const oNorm = normalizeKanaSize(official), aNorm = normalizeKanaSize(alias);
    if (base === oNorm) variants.add(aNorm);
    if (base === aNorm) variants.add(oNorm);
  });
  return [...variants];
}
// 駅名同士が（表記ゆれ込みで）同じ駅を指しているとみなせるか
function isStationNameMatch(a, b) {
  if (!a || !b) return false;
  const av = normalizeStationNameVariants(a);
  const bv = normalizeStationNameVariants(b);
  return av.some(x => bv.includes(x));
}

// 駅マスタ上で、ある路線・駅の前後にある「実駅」（via_ではない駅）の名前を返す。
// HeartRailsが返してくる隣駅情報と照合して、路線名の表記が一致しなくても
// 物理的に同じ場所（同じ路線）を指していると確認できるようにするために使う
function getMasterNeighborStations(routeVal, stationName) {
  const rows = (allstationData || []).filter(r => r["路線"] === routeVal);
  const idx = rows.findIndex(r => r["駅名"] === stationName);
  if (idx === -1) return { prev: null, next: null };
  let prev = null;
  for (let i = idx - 1; i >= 0; i--) {
    if (!isViaEntry(rows[i]["駅名"])) { prev = rows[i]["駅名"]; break; }
  }
  let next = null;
  for (let i = idx + 1; i < rows.length; i++) {
    if (!isViaEntry(rows[i]["駅名"])) { next = rows[i]["駅名"]; break; }
  }
  return { prev, next };
}

async function findNearbyStationsFromPosition(lat, lon) {
  const resultBox = document.getElementById("geoStationResult");
  openModalLoading("近くの駅を選択", "📍 近くの駅を確認中...");

  try {
    const res = await fetch(`https://express.heartrails.com/api/json?method=getStations&x=${lon}&y=${lat}`);
    const data = await res.json();
    const stations = (data.response && data.response.station) || [];

    // HeartRailsは同じ駅名を「物理的な線路」単位で複数回返すことがあるため、
    // まず駅名でグルーピングしてから処理する（未マッチの候補が駅名ごとに重複表示されるのを防ぐ）。
    // 隣駅（prev/next）はその物理路線1本ごとに別の値なので、路線名とセットで保持しておく
    const byName = {};
    stations.forEach(st => {
      if (!byName[st.name]) byName[st.name] = { distance: st.distance, entries: [] };
      byName[st.name].entries.push({ line: st.line, prev: st.prev || "", next: st.next || "" });
    });

    const matches = [];
    Object.entries(byName).forEach(([name, info]) => {
      // 駅名の一致は、小さい仮名⇔大きい仮名だけでなく、stationaliasシートに登録した
      // 別表記（例: 難波⇔なんば）も吸収する
      const stationRows = (allstationData || []).filter(row => isStationNameMatch(row["駅名"], name));
      if (!stationRows.length) {
        // 駅自体が未登録でも、候補には出す（選ぶとテキスト手入力モードになる）。
        // HeartRails側の実際の路線名を使って、路線ごとに分けて表示する
        const uniqueApiLines = [...new Set(info.entries.map(e => e.line))];
        uniqueApiLines.forEach(apiLine => {
          matches.push({ name, line: apiLine, unregistered: true, confident: false, distance: info.distance });
        });
        return;
      }

      // 自分の路線データのうち、確信ありと判定できたものをmatchedRoutesに集める。
      // 判定は2段構え：
      // ①路線名がHeartRails側と一致（表記ゆれ・部分一致を吸収）。
      //   同じ駅名で「路線名[区間]」のように区間ごとに分けて複数行登録されている場合
      //   （例: 上越妙高駅の「北陸新幹線[東京-上越妙高]」と「北陸新幹線[上越妙高-敦賀]」）、
      //   HeartRails側は区間なしの1つの路線名（例:「北陸新幹線」）しか返してこないので、
      //   findで最初の1行だけを拾うと片方の区間しか候補に出なかった。マッチする行を
      //   全部拾うように変更した
      // ②路線名では一致しなくても、その駅の前後どちらか片方向だけでも隣駅の駅名が
      //   自分のマスタ側の並び順と一致すれば、物理的に同じ場所（同じ路線）を指している
      //   と確実に判定できるので、それも確信ありとして拾う（路線名の別名登録が漏れている
      //   ケースや、路線名の書き方が全然違うケースでも取りこぼさないようにするため）
      const matchedRoutes = new Set();
      info.entries.forEach(apiEntry => {
        stationRows.filter(row => isLineMatch(row["路線"], apiEntry.line)).forEach(row => matchedRoutes.add(row["路線"]));
      });
      info.entries.forEach(apiEntry => {
        stationRows.forEach(row => {
          if (matchedRoutes.has(row["路線"])) return;
          const { prev: mPrev, next: mNext } = getMasterNeighborStations(row["路線"], row["駅名"]);
          const prevHit = apiEntry.prev && mPrev && isStationNameMatch(mPrev, apiEntry.prev);
          const nextHit = apiEntry.next && mNext && isStationNameMatch(mNext, apiEntry.next);
          if (prevHit || nextHit) matchedRoutes.add(row["路線"]);
        });
      });
      const localName = stationRows[0]["駅名"]; // 自分側のマスタでの表記（プルダウンの値と一致させるため）
      matchedRoutes.forEach(route => {
        matches.push({ name: localName, line: route, confident: true, distance: info.distance });
      });

      // 一致しなかった自分の路線候補は、確信ありの候補が1つも無い駅の時だけ出す
      // （既に確信ありの候補があるなら、モデル化してない別路線のノイズは無視してOK）
      if (matchedRoutes.size === 0) {
        const repApiLine = info.entries[0].line;
        stationRows.forEach(row => {
          const m = { name: row["駅名"], line: row["路線"], apiLine: repApiLine, confident: false, distance: info.distance };
          matches.push(m);
          notifyNameMismatch(m); // 選ばれた時ではなく、候補として出た時点で通知する
        });
      }
    });

    // 近い順のまま、ポップアップで選んでもらう（自動確定はしない）
    renderGeoStationResult(matches);
  } catch (e) {
    console.error("駅取得エラー:", e);
    const list = document.getElementById("historyModalList");
    if (list) list.innerHTML = '<p class="modal-loading">近くの駅の取得に失敗しました。</p>';
    if (resultBox) resultBox.textContent = "近くの駅の取得に失敗しました。";
  }
}

function formatDistanceLabel(raw) {
  const s = String(raw || "").trim();
  const m = parseInt(s, 10);
  if (isNaN(m)) return "";
  return m >= 1000 ? (m / 1000).toFixed(1) + "km" : m + "m";
}

function renderGeoStationResult(matches) {
  const resultBox = document.getElementById("geoStationResult");

  if (!matches.length) {
    const list = document.getElementById("historyModalList");
    if (list) list.innerHTML = '<p class="modal-loading">近くに一致する駅データが見つかりませんでした。手動で選択してください。</p>';
    return;
  }

  if (resultBox) resultBox.textContent = "";

  setModalTitle("近くの駅を選択");
  const list = document.getElementById("historyModalList");
  list.innerHTML = "";

  matches.forEach(m => {
    const item = document.createElement("button");
    item.type = "button";
    const label = m.unregistered
      ? `${m.name}（【未登録路線】${m.line}）`
      : m.confident
        ? `${m.name}（${m.line}）`
        : `${m.name}（${m.line}）※駅名のみ一致・正式名称「${m.apiLine}」`;
    const distLabel = formatDistanceLabel(m.distance);
    item.style.display = "flex";
    item.style.justifyContent = "space-between";
    item.style.alignItems = "center";
    item.style.gap = "8px";
    item.innerHTML = `
      <span>${label}</span>
      ${distLabel ? `<span style="color:#999; font-size:12px; white-space:nowrap;">${distLabel}</span>` : ""}
    `;
    item.onclick = () => {
      applyGeoStation(m);
      closeHistoryModal();
    };
    list.appendChild(item);
  });

  document.getElementById("historyModalOverlay").classList.add("show");
}

// 通称・正式名称が一致しない事例が発生したら、運営用Discordチャンネルへ通知する
// （linealias/lineprefixの追加候補として、運営が気づけるようにするため）
const NAME_MISMATCH_WEBHOOK_URL = "https://discord.com/api/webhooks/1533742912897155176/_inKN7ExHtxZUBOPR1M0t70SSLhyflfmK6xsMcwwNibCHxTkBFnEqFsS-Y_2tWgULJ5n";
function notifyNameMismatch(match) {
  if (!NAME_MISMATCH_WEBHOOK_URL || NAME_MISMATCH_WEBHOOK_URL === "YOUR_DISCORD_WEBHOOK_URL") return;
  const uname = localStorage.getItem("username") || "不明";
  const content =
    `⚠️ 通称・正式名称の不一致を検知\n` +
    `駅名: ${match.name}\n` +
    `選ばれた自路線: ${match.line}\n` +
    `HeartRailsの表記: ${match.apiLine}\n` +
    `ユーザー: ${uname}\n` +
    `時刻: ${new Date().toLocaleString("ja-JP")}`;

  fetch(NAME_MISMATCH_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content })
  }).catch(e => console.error("Discord通知の送信に失敗:", e));
}

async function applyGeoStation(match) {
  if (match.unregistered) {
    if (typeof closeHistoryModal === "function") closeHistoryModal();
    if (typeof enableTextInputMode === "function") enableTextInputMode(match.name, match.line);
    return;
  }

  function setAndTrigger(id, val) {
    const el = document.getElementById(id);
    if (!el || !val) return;
    el.value = val;
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }
  function setAndTriggerFirst(selector, val) {
    const el = document.querySelector(selector);
    if (!el || !val) return;
    el.value = val;
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }
  function wait(ms) { return new Promise(r => setTimeout(r, ms)); }

  // 路線から 区分・会社 を特定
  const routeRow = (allrouteData || []).find(r => r["路線"] === match.line);
  if (!routeRow) return;
  const typeVal = routeRow["区分"];
  const companyVal = routeRow["会社"];

  // 方面を選ぶ前のこの時点で、ダイヤ情報の先読みを裏で開始しておく（待たない）
  if (typeof prefetchDiagramDataForRoute === "function") prefetchDiagramDataForRoute(companyVal, match.line);

  // えりあは「現在時刻を入力」ボタン側でGPS→都道府県→地方のマッピングにより
  // 既に正しく設定済みのはずなので、ここでは上書きしない
  // （会社名だけから逆引きすると、複数えりあにまたがる会社の場合に間違ったえりあになるため）
  setAndTrigger("type", typeVal);
  await wait(300);
  setAndTrigger("country", companyVal);
  await wait(300);
  setAndTrigger("route", match.line);
  await wait(300);
  setAndTriggerFirst(".station-select", match.name);

  // 「最寄り駅から選択」経由のときだけ、方面・履歴ポップアップを続けて開く
  startStationPopupFlow();
}



/* ----------------------------------------
   乗車駅を選ぶと、ポップアップで「方面→過去の乗車記録」を選べる
   （「最寄り駅から選択」経由で乗車駅が決まったときだけ自動で開く。
    手動でプルダウンから乗車駅を選んだ場合は開かない）
   時刻表が使えないので、代わりに「station シートに登録されている駅の並び順＝
   路線上の物理的な順番」とみなし、その両端の駅名を方面の目印にする。

   ※ 前提：station シートの各路線の行が、実際の駅の並び順になっている必要がある
      （ループ線・支線・直通運転先の駅は正しく判定できない場合がある）
---------------------------------------- */

function isCircularRoute(routeVal) {
  const row = (allrouteData || []).find(r => r["路線"] === routeVal);
  if (!row) return false;
  const v = row["環状"];
  return v === true || v === 1 || ["true", "TRUE", "1", "はい", "有", "✓"].includes(String(v).trim());
}

// route シートの「環状反転」がTRUEなら、内部の「外回り＝インデックス増加方向」の決め打ちを逆にする
// 駅名が routeName（またはそこから via_ でさらに繋がる先の路線）に実在するかを再帰的に探す。
// 東京の「5直」のような多段の直通運転にも対応できるよう、via_を辿り続ける
// （visitedで既に通った路線を記録し、無限ループ・同じ路線の重複探索を防ぐ）
// via_マーカーの隣にある実駅（via_ではない駅）のraw indexを探す。
// via_自身の行位置は隣同士でもほぼ同じ場所になりがちで方向判定の基準にならないため、
// 実際に隣接する実駅（例: 天王寺）の位置を基準に使う
function findViaNeighborRawIdx(rawNames, viaRawIdx) {
  for (let i = viaRawIdx - 1; i >= 0; i--) {
    if (!isViaEntry(rawNames[i])) return i;
  }
  for (let i = viaRawIdx + 1; i < rawNames.length; i++) {
    if (!isViaEntry(rawNames[i])) return i;
  }
  return viaRawIdx; // 見つからなければ妥協でそのまま
}

// via_の先の路線を辿って行先の駅に届くか調べる。深さ制限付き：直通列車は最大でも
// この路線→直通先→さらにその先（2段）までしか走らないため、それ以上遠回りの経路
// （例：学研都市線から大和路線→おおさか東線→環状線→神戸線→宝塚線と回って新三田に
// 届く）は直通とは見なさない。深さ無制限だと関西の路線網はほぼ全域つながってしまい、
// どのvia_からでもどの行先にも届いてしまって方面判定が意味をなさなくなる。
// depth はこの路線からあと何段先まで辿るか（既定2）。
function isStationReachableViaChain(routeName, boundNameTrim, visited, depth) {
  if (!routeName || visited.has(routeName)) return false;
  if (depth === undefined) depth = 2;
  if (depth < 0) return false;
  visited.add(routeName);

  const rows = (allstationData || []).filter(r => r["路線"] === routeName);
  const stations = rows.map(r => String(r["駅名"] || "").trim());
  const found = stations.some(s => s && !isViaEntry(s) &&
    (s === boundNameTrim || boundNameTrim.includes(s) || s.includes(boundNameTrim)));
  if (found) return true;
  if (depth === 0) return false;

  for (const r of rows) {
    const name = r["駅名"];
    if (isViaEntry(name)) {
      if (isStationReachableViaChain(viaTargetRoute(name), boundNameTrim, visited, depth - 1)) return true;
    }
  }
  return false;
}

function isCircularReversed(routeVal) {
  const row = (allrouteData || []).find(r => r["路線"] === routeVal);
  if (!row) return false;
  const v = row["環状反転"];
  return v === true || v === 1 || ["true", "TRUE", "1", "はい", "有", "✓"].includes(String(v).trim());
}

// ディズニーリゾートラインのような「片方向のみ運行」の環状線に対応。
// route シートの「環状方向限定」列に「外回りのみ」または「内回りのみ」と入れておくと、
// 方面を聞かずに自動でその方向として扱う（null＝両方向あり、通常通り方面を聞く）
function getCircularFixedDirection(routeVal) {
  const row = (allrouteData || []).find(r => r["路線"] === routeVal);
  if (!row) return null;
  const v = String(row["環状方向限定"] || "").trim();
  if (v.includes("外回り")) return "外回り";
  if (v.includes("内回り")) return "内回り";
  return null;
}

// 環状線で「外回り／内回り」を選ぶ時、実際にどっちへ行くか分かるよう隣の駅名を添える
function circularNeighborLabel(routeVal, boardingStation, wantOuter) {
  const rows = (allstationData || []).filter(r => r["路線"] === routeVal).map(r => r["駅名"]).filter(n => !isViaEntry(n));
  const idx = rows.indexOf(boardingStation);
  if (idx === -1 || rows.length < 2) return "";
  const reversed = isCircularReversed(routeVal);
  const goForward = reversed ? !wantOuter : wantOuter;
  const total = rows.length;
  const neighborIdx = goForward ? (idx + 1) % total : (idx - 1 + total) % total;
  return rows[neighborIdx] || "";
}

function startStationPopupFlow() {
  const routeVal = document.getElementById("route").value;
  const stationSelects = document.querySelectorAll(".station-select");
  const boardingStation = stationSelects.length ? stationSelects[0].value : "";
  if (!routeVal || !boardingStation) return;

  const stationsOnRoute = (allstationData || []).filter(r => r["路線"] === routeVal);
  if (stationsOnRoute.length < 2) return;

  // 環状線（山手線・大阪環状線など）は「両端」という概念が無いので、
  // 内回り／外回りの2択で方面を選ぶ専用のフローに分ける
  if (isCircularRoute(routeVal)) {
    const fixedDir = getCircularFixedDirection(routeVal);
    if (fixedDir) {
      // ディズニーリゾートラインのような片方向のみの路線は、方面を聞かず自動で確定させる
      loadAndShowHistoryPopup(routeVal, boardingStation, fixedDir === "外回り" ? "__outer__" : "__inner__");
    } else {
      showCircularDirectionPopup(routeVal, boardingStation);
    }
    return;
  }

  const first = stationsOnRoute[0]["駅名"];
  const last = stationsOnRoute[stationsOnRoute.length - 1]["駅名"];
  if (!first || !last || first === last) return;

  // via_（直通先の目印）が端にある場合は、その路線自体の実際の終着駅（隣の実駅）を
  // 方面名として使う（例:「近鉄吉野線 方面」ではなく「古市 方面」）
  const stationNames = stationsOnRoute.map(r => r["駅名"]);
  function resolveTerminus(name, rawIdx) {
    if (!isViaEntry(name)) return name;
    if (rawIdx === 0) {
      for (let i = 1; i < stationNames.length; i++) if (!isViaEntry(stationNames[i])) return stationNames[i];
    } else {
      for (let i = rawIdx - 1; i >= 0; i--) if (!isViaEntry(stationNames[i])) return stationNames[i];
    }
    return name;
  }
  const resolvedFirst = resolveTerminus(first, 0);
  const resolvedLast = resolveTerminus(last, stationsOnRoute.length - 1);

  // 方面ボタンに「次の駅・終着駅 方面」と出せるよう、乗車駅から見てその方向にある
  // 直近の実駅（via_直通マーカーは飛ばす）も合わせて調べておく
  const boardingRawIdx = stationNames.indexOf(boardingStation);
  function nextStationToward(step) {
    if (boardingRawIdx === -1) return null;
    for (let i = boardingRawIdx + step; i >= 0 && i < stationNames.length; i += step) {
      if (!isViaEntry(stationNames[i])) return stationNames[i];
    }
    return null;
  }
  const backwardNext = nextStationToward(-1);
  const forwardNext = nextStationToward(1);

  // 乗車駅自体が終着駅なら、その駅への「方面」は存在しない（折り返せないので除外）
  const directions = [
    { terminus: resolvedFirst, next: backwardNext },
    { terminus: resolvedLast, next: forwardNext },
  ].filter(d => d.terminus !== boardingStation);
  if (!directions.length) return;

  if (directions.length === 1) {
    // 方面が一意に決まる（終着駅から乗る）場合は、方面選択を飛ばして直接履歴を表示
    loadAndShowHistoryPopup(routeVal, boardingStation, directions[0].terminus);
  } else {
    showDirectionChoicePopup(routeVal, boardingStation, directions);
  }
}

// 環状線用：内回り／外回りの2択を出す（"__inner__" / "__outer__" という特別なdirValを使う）
function showCircularDirectionPopup(routeVal, boardingStation) {
  setModalTitle("方面を選択（環状線）");
  const list = document.getElementById("historyModalList");
  list.innerHTML = "";

  [["外回り", "__outer__", true], ["内回り", "__inner__", false]].forEach(([label, dirVal, wantOuter]) => {
    const neighbor = circularNeighborLabel(routeVal, boardingStation, wantOuter);
    const item = document.createElement("button");
    item.type = "button";
    item.textContent = neighbor ? `${label}（${neighbor}方面）` : label;
    item.onclick = () => loadAndShowHistoryPopup(routeVal, boardingStation, dirVal);
    list.appendChild(item);
  });

  document.getElementById("historyModalOverlay").classList.add("show");
}

// directions: [{ terminus, next }, ...]（nextは乗車駅から見てその方向にある次の実駅。
// 無い/終着駅と同じ場合は終着駅名だけを表示する）
function showDirectionChoicePopup(routeVal, boardingStation, directions) {
  setModalTitle("方面を選択");
  const list = document.getElementById("historyModalList");
  list.innerHTML = "";

  directions.forEach(({ terminus, next }) => {
    const item = document.createElement("button");
    item.type = "button";
    const label = (next && next !== terminus) ? `${next}・${terminus}` : terminus;
    item.textContent = `${label} 方面`;
    item.onclick = () => loadAndShowHistoryPopup(routeVal, boardingStation, terminus);
    list.appendChild(item);
  });

  document.getElementById("historyModalOverlay").classList.add("show");
}

function setModalTitle(text) {
  const title = document.getElementById("modalTitle");
  if (title) title.textContent = text;
  // 「現在地を更新」ボタンは「近くの駅を選択」の時だけ出す（ほかのポップアップでは隠す）
  const geoBtn = document.getElementById("geoRefreshBtn");
  if (geoBtn) geoBtn.style.display = text === "近くの駅を選択" ? "" : "none";
}

// ポップアップを即座に開いて「確認中」等のメッセージを表示する（データが揃う前の状態表示用）
function openModalLoading(title, message) {
  setModalTitle(title);
  const list = document.getElementById("historyModalList");
  if (list) list.innerHTML = `<p class="modal-loading">${message}</p>`;
  const overlay = document.getElementById("historyModalOverlay");
  if (overlay) overlay.classList.add("show");
}

/* 種別・行先の候補提案だけは、自分以外のユーザーの投稿データも使う。
   （ユーザー名は一切表示せず、種別・行先・時刻の傾向を見るだけのため。
    「投稿履歴」「統計」は引き続き自分の分だけ表示・保存する） */
let _rideHistoryPromise = null;
let _ridesAllForFormation = null; // 直近に取得した全員の乗車記録（今日の編成を探す用）
const RIDE_HISTORY_CACHE_KEY = "tuts4_community_ride_cache";

// 投稿の実送信は mode:"no-cors" のfire-and-forgetで、成否を待たず固定1秒後に
// resetForm()（＝投稿時刻の記録）を呼んでいる。GAS側の書き込みがその1秒より
// 遅れることがあり、投稿直後すぐ「もう一度乗る」等でこの関数が呼ばれると、まだ
// スプレッドシートに反映されていない状態のデータを取得してしまうことがあるため、
// 投稿直後の再取得だけは少し間を空けてから実際に取得しにいく
let _lastPostAt = 0;
const POST_SETTLE_MS = 3000; // 投稿からこの時間が経つまでは、再取得を少し待つ

// 候補ポップアップを開くたびに、その都度GASから最新の乗車記録を取りに行く。
// （v1.34.0でキャッシュ保存・即表示・先読みを全部やめた。古いデータが混ざる余地を無くすため）
// 同時に複数箇所から呼ばれても二重に通信しないよう、取得中だけ同じPromiseを共有し、
// 完了したらリセットして次の呼び出しでまた最新を取りに行く。
async function getRideHistoryCached() {
  if (_rideHistoryPromise) return _rideHistoryPromise;

  _rideHistoryPromise = (async () => {
    // 直近の投稿からまだ日が浅い（＝GAS側の書き込みがまだ終わってない可能性がある）
    // 場合は、その分だけ待ってから取得しにいく
    const sincePost = Date.now() - _lastPostAt;
    if (_lastPostAt && sincePost < POST_SETTLE_MS) {
      await new Promise(r => setTimeout(r, POST_SETTLE_MS - sincePost));
    }

    const RIDES_URL = "https://script.google.com/macros/s/AKfycbyWTr6ejDZKkaw9owEM8yLcl6-6w5pHeyk2hWdX6Lw1INNg5ZxuhvCx7PPfOmxWHC17/exec";

    // GASが不安定で失敗することがあるため、少し間隔を空けて数回までリトライする
    const MAX_ATTEMPTS = 3;
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      try {
        const res = await fetch(RIDES_URL);
        if (!res.ok) throw new Error("HTTP " + res.status);
        const all = await res.json();
        if (!Array.isArray(all)) throw new Error("不正なレスポンス形式");
        _ridesAllForFormation = all; // 運用の「今日の編成」を探すのに使う
        return all;
      } catch (e) {
        console.error(`乗車履歴の取得に失敗（${attempt}/${MAX_ATTEMPTS}回目）:`, e);
        if (attempt < MAX_ATTEMPTS) {
          await new Promise(r => setTimeout(r, 800 * attempt));
        }
      }
    }

    // 全部失敗した場合は空配列（キャッシュが無いので過去記録の候補は出ない。ダイヤ候補は出る）
    console.error("乗車履歴の取得に全て失敗したため、過去記録の候補は出せません");
    return [];
  })();

  try {
    return await _rideHistoryPromise;
  } finally {
    _rideHistoryPromise = null;
  }
}

// 旧バージョンが端末に保存していた候補用キャッシュの残骸を一度だけ掃除する
try { localStorage.removeItem(RIDE_HISTORY_CACHE_KEY); } catch (e) { /* ignore */ }

function timeOfDayMinutes(d) {
  return d.getHours() * 60 + d.getMinutes();
}

function formatHM(d) {
  if (!d) return "";
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

/* ----------------------------------------
   平日／土日祝の判定（電車のダイヤは平日ダイヤ・土休日ダイヤで違うことが多いため、
   過去の乗車記録から候補を出す時に、今日と同じ「曜日タイプ」を優先するのに使う）
---------------------------------------- */
let _holidaySetPromise = null;
async function getHolidaySet() {
  if (_holidaySetPromise) return _holidaySetPromise;

  _holidaySetPromise = (async () => {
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
      console.error("祝日データの取得に失敗:", e);
      return new Set();
    }
  })();

  return _holidaySetPromise;
}

function dateKey(d) {
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// true = 土日祝（休日ダイヤ）、false = 平日（平日ダイヤ）
function isWeekendType(d, holidaySet, ctx) {
  if (ctx && window.DayRule && DayRule.overrideKind) { const o = DayRule.overrideKind(ctx, d); if (o) return o === "holiday"; }
  const day = d.getDay();
  if (day === 0 || day === 6) return true;
  return holidaySet.has(dateKey(d));
}

/* ----------------------------------------
   ダイヤデータ（新しい「ダイヤ」スプレッドシート）
   「ダイヤ一覧」シートに 会社・路線・ID・運番・臨時 を登録しておくと、
   各運用シート（<ID>_<運番>）の 駅名・発車時刻 を見て、乗車駅の候補として混ぜる
---------------------------------------- */
const DIAGRAM_SHEET_ID = "1JzY1wIGbj2Z83ItsMnMrz1xQ-cviEv50P0mOHiyi70A";
let _diagramListCache = null;
const DIAGRAM_CACHE_TTL_MS = 14 * 24 * 60 * 60 * 1000; // 2週間（既定値。呼び出し側で個別のTTLを渡すことも可）
function readDiagramCache(key, ttlMs) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "null");
    if (!parsed || !Array.isArray(parsed.data) || !parsed.fetchedAt) return null;
    if (Date.now() - parsed.fetchedAt > (ttlMs || DIAGRAM_CACHE_TTL_MS)) return null; // 期限切れ
    return parsed.data;
  } catch (e) { return null; }
}
function readDiagramCacheMeta(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "null");
    return (parsed && parsed.fetchedAt) ? parsed : null;
  } catch (e) { return null; }
}
function writeDiagramCache(key, data) {
  try { localStorage.setItem(key, JSON.stringify({ data, fetchedAt: Date.now() })); } catch (e) { /* 容量超過等は無視 */ }
}
function readStaleDiagramCache(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "null");
    return (parsed && Array.isArray(parsed.data)) ? parsed.data : null;
  } catch (e) { return null; }
}

const DIAGRAM_LIST_CACHE_TTL_MS = 60 * 1000; // 1分（軽いデータなので短くして、新規追加・変更がほぼすぐ全端末に届くようにする）
const DIAGRAM_FETCH_CONCURRENCY = 16;   // 運番シートを同時に取る本数
const DIAGRAM_SHEET_TIMEOUT_MS = 20000; // 1枚あたりのタイムアウト
const DIAGRAM_SHEET_MEMO_MS = 60 * 1000; // 取ったシートを使い回す時間（先読みと候補で二重に取らない）
async function getDiagramList() {
  const CACHE_KEY = "tuts4_diagram_list_cache";
  const cached = readDiagramCache(CACHE_KEY, DIAGRAM_LIST_CACHE_TTL_MS);
  if (cached) { _diagramListCache = cached; return cached; }

  const url = `https://opensheet.elk.sh/${DIAGRAM_SHEET_ID}/${encodeURIComponent("ダイヤ一覧")}`;
  try {
    const res = await fetch(url);
    const data = await res.json();
    if (Array.isArray(data)) {
      writeDiagramCache(CACHE_KEY, data);
      _diagramListCache = data;
      return data;
    }
  } catch (e) { /* ignore */ }
  const stale = readStaleDiagramCache(CACHE_KEY);
  if (stale) { _diagramListCache = stale; return stale; }
  return [];
}
// ダイヤ一覧の「最終更新」列（運用シートを編集したらその日付を入れてもらう運用）を見て、
// キャッシュした時点より後に更新されていたら、2週間以内でも古いキャッシュを捨てて取り直す。
// これにより、運営が編集するだけで全ユーザーの端末に自動で反映される（手動キャッシュクリア不要）
// 同時に動かす本数を制限して、items を fn で処理する（1件の失敗で止めない）
async function runDiagramPool(items, limit, fn) {
  let idx = 0;
  const worker = async () => {
    while (idx < items.length) {
      const i = idx++;
      try { await fn(items[i], i); } catch (e) { /* 続ける */ }
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
}
const _diagramSheetMemo = new Map(); // シート名 → { t, promise }
function fetchDiagramSheet(id, unban, listRowLastUpdated, company) {
  const st = window.DiagramStatic && DiagramStatic.sheet(id, unban, company); // 静的JSONで取れていればそれを使う（会社込みで探す）
  if (st) return Promise.resolve(st);
  const sheetName = `${id}_${unban}`;
  const m = _diagramSheetMemo.get(sheetName);
  if (m && Date.now() - m.t < DIAGRAM_SHEET_MEMO_MS) return m.promise;
  const promise = fetchDiagramSheetRaw(id, unban, listRowLastUpdated);
  _diagramSheetMemo.set(sheetName, { t: Date.now(), promise });
  return promise;
}
async function fetchDiagramSheetRaw(id, unban, listRowLastUpdated) {
  const sheetName = `${id}_${unban}`;
  const CACHE_KEY = "tuts4_diagram_sheet_" + sheetName;

  let forceRefresh = false;
  if (listRowLastUpdated) {
    const updatedAt = new Date(listRowLastUpdated);
    const cachedMeta = readDiagramCacheMeta(CACHE_KEY);
    if (!isNaN(updatedAt) && cachedMeta && updatedAt.getTime() > cachedMeta.fetchedAt) {
      forceRefresh = true;
    }
  }

  if (!forceRefresh) {
    const cached = readDiagramCache(CACHE_KEY, DIAGRAM_CACHE_TTL_MS);
    if (cached) return cached;
  }

  const url = `https://opensheet.elk.sh/${DIAGRAM_SHEET_ID}/${encodeURIComponent(sheetName)}`;
  try {
    const ctl = typeof AbortController === "function" ? new AbortController() : null;
    const timer = ctl ? setTimeout(() => ctl.abort(), DIAGRAM_SHEET_TIMEOUT_MS) : null;
    let data;
    try {
      const res = await fetch(url, ctl ? { signal: ctl.signal } : undefined);
      data = await res.json();
    } finally { if (timer) clearTimeout(timer); }
    if (Array.isArray(data)) {
      writeDiagramCache(CACHE_KEY, data);
      return data;
    }
  } catch (e) { /* ignore */ }
  const stale = readStaleDiagramCache(CACHE_KEY);
  if (stale) return stale;
  return [];
}
// 最寄り駅を選んだ時点（方面を選ぶ前）で、その路線のダイヤ情報を先読みしてキャッシュしておく
// 路線列は直通対応で「東海道新幹線, 山陽新幹線」のようにカンマ区切りで複数入れられる
function diagramRowMatchesRoute(row, routeVal) {
  return String(row["路線"] || "").split(",").map(s => s.trim()).includes(routeVal);
}

// 静的JSON（無ければnull）→ダメならスプシのダイヤ一覧
async function getDiagramListForRoute(companyVal, routeVal, svcDate) {
  // svcDate: 運行日(Date)。臨時列車（別ファイルの extras）はその日の前日・当日・翌日ぶんを足す
  const s = window.DiagramStatic ? await DiagramStatic.routeList(companyVal, routeVal, svcDate ? { date: svcDate } : undefined) : null;
  return s || await getDiagramList();
}

async function prefetchDiagramDataForRoute(companyVal, routeVal) {
  try {
    const list = await getDiagramListForRoute(companyVal, routeVal);
    const matches = list.filter(d => (list.merged || d["会社"] === companyVal) && diagramRowMatchesRoute(d, routeVal));
    await runDiagramPool(matches, DIAGRAM_FETCH_CONCURRENCY, d => fetchDiagramSheet(d["ID"], d["運番"], d["最終更新"], d["会社"]));
  } catch (e) { /* ignore */ }
}
// ダイヤの時刻セルの読み方（運営ルール）：
//  ・改行等で時刻が2個入っている → 1個目が「到着時刻」、2個目が「発車時刻」
//  ・時刻が1個だけ → 到着＝発車（同じ時刻）
//  ・ただし列車（同じ列車番号のまとまり）の最終行＝終着駅の1個だけは「到着時刻」で、
//    発車という概念が無い（折り返しは別の列車番号になる）ので、発車時刻は無し
// rows（運用シートの行配列）を渡すと、各行に { row, arr, dep } を付けて返す。
// arr / dep は "H:MM" 形式の文字列、無ければ null
function parseDiagramTimes(rows) {
  const out = rows.map(r => {
    const found = String(r["発車時刻"] || "").match(/\d{1,2}:\d{2}/g) || [];
    return { row: r, found, arr: found[0] || null, dep: null };
  });
  // 同じ列車番号が連続するまとまりの最終行を終着駅として扱う
  out.forEach((o, i) => {
    const next = out[i + 1];
    const isLastOfTrain = !next || next.row["列車番号"] !== o.row["列車番号"];
    // 同じ列車番号のまとまりの最後に書いてある行は、その列車の終着（スプシに書いてある最後の駅）として
    // 扱う。時刻が1個だけならそれは「到着時刻」で、発車は無し（行先の駅と一致するかは見ない）
    const isTerminus = isLastOfTrain;
    if (o.found.length >= 2) o.dep = o.found[1];
    else if (o.found.length === 1) o.dep = isTerminus ? null : o.found[0];
  });
  return out;
}
function isFlaggedExtraGeneric(v) {
  return ["true", "TRUE", "1", "はい", "有", "✓"].includes(String(v).trim());
}
// 今選んでいる会社・路線に該当する運用シートを全部見て、この駅を通る発車時刻を候補として集める
// （同じ運用番号のシート内に同じ駅名が複数回出てきてもOK＝折り返しに対応）
async function getDiagramCandidates(routeVal, boardingStation, todayIsWeekendType, svcDate, holidaySet) {
  const companyVal = document.getElementById("country")?.value || "";
  const ovCtx = { company: companyVal, route: routeVal }; // 路線×日付のダイヤ上書き（dayrule.js 1.2.0）
  const list = await getDiagramListForRoute(companyVal, routeVal, svcDate);
  const routeRows = list.filter(d => (list.merged || d["会社"] === companyVal) && diagramRowMatchesRoute(d, routeVal)); // 合体表示(merged)の時は同名路線の全会社
  // 臨時ダイヤ（ダイヤ一覧の「臨時ダイヤ名」に値がある行）が運行日に走る路線では、その日は定期（平日・土休日）は走らないので、
  // 「臨時ダイヤ＋その日の臨時列車（臨時ダイヤ名が空で、曜日区分が日付の列車）」だけを対象にする。
  // 臨時ダイヤの日でなければ、臨時ダイヤの行は対象外にして、臨時列車は通常ダイヤと一緒にその日だけ対象にする
  const ruleHitRow = d => {
    const dayType = String(d["曜日区分"] || "").trim();
    if (!dayType) return false;
    return window.DayRule && holidaySet && svcDate ? DayRule.matches(dayType, svcDate, holidaySet, ovCtx) : false;
  };
  const ovDia = window.DayRule && DayRule.overrideOf && svcDate ? DayRule.overrideOf(ovCtx, svcDate) : null; // "weekday"|"holiday"|"dia:名前"|null
  const diaNameOf = d => String(d["臨時ダイヤ名"] || "").trim();
  const isTempTrainRow = d => !diaNameOf(d) && /\d{1,2}\s*[\/\-月]\s*\d{1,2}/.test(String(d["曜日区分"] || ""));
  const activeDiaRows = !svcDate ? []
    : ovDia === "weekday" || ovDia === "holiday" ? [] // 平日／土日祝ダイヤに上書きされた日は、臨時ダイヤの日にしない
    : ovDia ? routeRows.filter(d => diaNameOf(d) === ovDia.slice(4)) // dia:名前 ＝ その臨時ダイヤ（曜日区分に関係なく）
    : routeRows.filter(d => diaNameOf(d) && ruleHitRow(d));
  const matches = activeDiaRows.length
    ? routeRows.filter(d => activeDiaRows.includes(d) || (isTempTrainRow(d) && ruleHitRow(d)))
    : routeRows.filter(d => {
        if (diaNameOf(d)) return false;
        const dayType = String(d["曜日区分"] || "").trim();
        if (!dayType) return true; // 未指定なら平日・土休日を問わず対象
        if (window.DayRule && svcDate && holidaySet) return DayRule.matches(dayType, svcDate, holidaySet, ovCtx);
        const isHolidayRow = dayType.includes("土") || dayType.includes("休");
        return isHolidayRow === todayIsWeekendType;
      });

  // 運番シートを同時に取る。結果は取れた順ではなく、ダイヤ一覧の順に並べる（毎回同じ並びになる）
  const perSheet = new Array(matches.length).fill(null);
  await runDiagramPool(matches, DIAGRAM_FETCH_CONCURRENCY, async (d, di) => {
    const rows = await fetchDiagramSheet(d["ID"], d["運番"], d["最終更新"], d["会社"]);
    const results = [];
    const isExtra = isFlaggedExtraGeneric(d["臨時"]);
    parseDiagramTimes(rows).forEach(({ row: r, dep }) => {
      if (r["駅名"] !== boardingStation && !isStationNameMatch(r["駅名"], boardingStation)) return; // 通称（ひらがな等）で書いてあっても同じ駅
      // 乗車駅の候補には「発車時刻」を使う（終着駅は発車が無いので候補に出さない）
      if (!dep) return;
      const hm = dep.match(/^(\d{1,2}):(\d{2})$/);
      const now = new Date();
      const time = new Date(now.getFullYear(), now.getMonth(), now.getDate(), Number(hm[1]), Number(hm[2]));

      // 種別・行先は増結対応で「/」区切り（併結時と同じ形式）
      const bounds = String(r["行先"] || "").split("/").map(s => s.trim()).filter(Boolean);
      const types = String(r["種別"] || "").split("/").map(s => s.trim());
      const trainNumber = r["列車番号"] || "";
      // 時刻があっても、種別・行先が両方とも書いてない行は「通過」なので候補に出さない
      if (!bounds.length && !types.some(Boolean)) return;
      if (bounds.length) {
        bounds.forEach((b, i) => {
          results.push({ isDiagram: true, time, unban: d["運番"], diagId: d["ID"], diagCompany: d["会社"] || "", diagRoutes: String(d["路線"] || "").split(",").map(s => s.trim()).filter(Boolean), trainNumber, isExtra, type: types[i] || types[0] || "", bound: b });
        });
      } else {
        results.push({ isDiagram: true, time, unban: d["運番"], diagId: d["ID"], diagCompany: d["会社"] || "", diagRoutes: String(d["路線"] || "").split(",").map(s => s.trim()).filter(Boolean), trainNumber, isExtra, type: "", bound: "" });
      }
    });
    perSheet[di] = results;
  });
  const results = perSheet.flat().filter(Boolean);
  return results;
}

// show.htmlの「キャッシュがあれば即表示→裏で必ず最新を取り直して、変わってたら更新」と
// 同じ考え方。候補ポップアップを開くたびに必ずgetRideHistoryCached()で最新を取りに行き、
// 届いたタイミングでもう一度候補を描き直す。ポップアップが閉じられたり、別の駅・方面で
// 開き直されたりした後の古い結果で上書きしないよう、呼び出しごとにトークンで判定する
let _historyPopupToken = 0;

async function loadAndShowHistoryPopup(routeVal, boardingStation, dirVal) {
  const myToken = ++_historyPopupToken;
  setModalTitle("過去の乗車記録から選ぶ");
  const list = document.getElementById("historyModalList");
  document.getElementById("historyModalOverlay").classList.add("show");

  const stationsOnRoute = (allstationData || []).filter(r => r["路線"] === routeVal);
  const indexOf = name => {
    const i = stationsOnRoute.findIndex(r => r["駅名"] === name);
    return i !== -1 || !name ? i : stationsOnRoute.findIndex(r => isStationNameMatch(r["駅名"], name)); // 通称の行先でも判定できるように
  };
  const isCircular = dirVal === "__outer__" || dirVal === "__inner__";
  const dirIndex = isCircular ? null : indexOf(dirVal);
  const boardingIndex = isCircular ? null : indexOf(boardingStation);
  const totalStations = stationsOnRoute.length;

  // 環状線用：ボーディング駅から見て「外回り方向」に何駅で着くか（乗り換え無しの短い方を採用）
  function circularMatchesDirection(bIndex) {
    const circBoardingIndex = indexOf(boardingStation);
    if (bIndex === -1 || circBoardingIndex === -1 || totalStations < 2) return true;
    const forwardDist = (bIndex - circBoardingIndex + totalStations) % totalStations;
    const backwardDist = totalStations - forwardDist;
    const isOuterForBound = forwardDist <= backwardDist; // 短い方を「外回り」寄りとみなす簡易判定
    return dirVal === "__outer__" ? isOuterForBound : !isOuterForBound;
  }

  // 環状線版：行先が直通先（この路線の駅リストには無い駅）の場合、その行先がどのvia_の
  // 先にある駅かを調べて、そのvia_が外回り／内回りどちら寄りかを判定し、選んでいる方面と比較する
  function circularViaThroughServiceMatchesDirection(boundName) {
    if (boardRawIdx === -1 || totalStations < 2) return null;
    const bTrim = String(boundName || "").trim();
    if (!bTrim) return null;

    // 行先が届くvia_が複数ある場合、最初の1件だけで決めない（非環状版と同じ不具合）。
    // 選んでいる方面のvia_が届けば通す。反対方面のvia_だけが届く場合に限り除外する。
    let wrongWayOnly = false;
    for (let i = 0; i < rawRowNames.length; i++) {
      if (!isViaEntry(rawRowNames[i])) continue;
      const targetRoute = viaTargetRoute(rawRowNames[i]);
      const found = isStationReachableViaChain(targetRoute, bTrim, new Set([routeVal]));
      if (!found) continue;

      const neighborIdx = findViaNeighborRawIdx(rawRowNames, i);
      const forwardDist = (neighborIdx - boardRawIdx + totalStations) % totalStations;
      const backwardDist = totalStations - forwardDist;
      const viaGoesForward = forwardDist <= backwardDist; // このvia_（の隣接実駅）へは前方向で行く方が近いか

      const reversed = isCircularReversed(routeVal);
      const wantsOuter = dirVal === "__outer__";
      const dirGoesForward = reversed ? !wantsOuter : wantsOuter;

      if (viaGoesForward === dirGoesForward) return true;
      wrongWayOnly = true;
    }
    return wrongWayOnly ? false : null;
  }

  // 行先が直通先（この路線の駅リストには無い駅）の場合、その行先がどのvia_の
  // 先にある駅かを調べて、選んでいる方面（前方向／後方向）と一致するか判定する
  const rawRowNames = stationsOnRoute.map(r => r["駅名"]); // via_の目印も含めた生の並び
  const boardRawIdx = rawRowNames.indexOf(boardingStation);
  function viaThroughServiceMatchesDirection(boundName) {
    if (isCircular || boardRawIdx === -1 || dirIndex === -1) return null; // 判定材料が無い
    const dirGoesForward = dirIndex > boardingIndex;
    const bTrim = String(boundName || "").trim();
    if (!bTrim) return null;

    // 行先が届くvia_が複数ある場合、最初の1件だけで決めない（例：学研都市線の新三田行きは
    // 木津側のvia_JR大和路線の連鎖でも届いてしまい、後ろ向きと誤判定して除外されていた）。
    // 進行方向のvia_が届けば通す。反対方向のvia_だけが届く場合に限り除外する。
    let wrongWayOnly = false;
    for (let i = 0; i < rawRowNames.length; i++) {
      if (!isViaEntry(rawRowNames[i])) continue;
      const targetRoute = viaTargetRoute(rawRowNames[i]);
      // 直接この路線に無くても、さらに先のvia_を辿った先に見つかればOK（多段直通対応）
      const found = isStationReachableViaChain(targetRoute, bTrim, new Set([routeVal]));
      if (!found) continue; // この直通先はこのvia_の路線（の先）には無い

      const neighborIdx = findViaNeighborRawIdx(rawRowNames, i);
      // 隣の実駅が乗車駅そのもののとき（via_が乗車駅に隣接。例：岡山の瀬戸大橋線）は
      // neighborIdx === boardRawIdx になって「後ろ向き」と誤判定されるため、その場合は
      // via_自体の位置（i）で判定する。
      const viaGoesForward = neighborIdx === boardRawIdx ? i > boardRawIdx : neighborIdx > boardRawIdx;
      if (viaGoesForward === dirGoesForward) return true;
      wrongWayOnly = true;
    }
    return wrongWayOnly ? false : null; // どこにも届かなければ判定不能
  }

  function computeMatchesDirection(bIndex, b) {
    let matchesDirection = true;
    if (isCircular) {
      matchesDirection = circularMatchesDirection(bIndex);
      if (bIndex === -1) {
        const viaMatch = circularViaThroughServiceMatchesDirection(b);
        if (viaMatch !== null) matchesDirection = viaMatch;
      }
    } else if (bIndex !== -1 && boardingIndex !== -1) {
      matchesDirection = (dirIndex > boardingIndex) ? (bIndex > boardingIndex) : (bIndex < boardingIndex);
    } else if (bIndex === -1) {
      const viaMatch = viaThroughServiceMatchesDirection(b);
      if (viaMatch !== null) matchesDirection = viaMatch;
    }
    return matchesDirection;
  }

  // route シートに「ダイヤ改正日」が入っていれば、それ以降の記録だけを対象にする
  const routeRow = (allrouteData || []).find(r => r["路線"] === routeVal);
  const revisionRaw = routeRow ? routeRow["ダイヤ改正日"] : "";
  const revisionDate = revisionRaw ? new Date(revisionRaw) : null;
  const hasValidRevisionDate = revisionDate && !isNaN(revisionDate);

  const holidaySet = await getHolidaySet();
  const svcDate = window.DayRule ? DayRule.serviceDate(getEffectiveNow()) : getEffectiveNow(); // 運行日（0:00〜2:59は前日）
  const ovCtxRides = { company: document.getElementById("country")?.value || "", route: routeVal }; // 路線×日付のダイヤ上書き（dayrule.js 1.2.0）
  const todayIsWeekendType = isWeekendType(svcDate, holidaySet, ovCtxRides);

  // 同じ路線・同じ乗車駅の記録のみを対象にする（ユーザーは問わない）。
  // 「臨時列車」フラグが立っている記録は、定期的な候補として出すのにふさわしくないので除外する
  function isFlaggedExtra(v) {
    return ["true", "TRUE", "1", "はい", "有", "✓"].includes(String(v).trim());
  }

  // ridesの配列を受け取って候補を組み立て、描画する。即時表示（キャッシュ）と
  // 裏取得後の最新データ、どちらが来た時もこれを呼ぶ。ポップアップが別の駅・方面に
  // 切り替わっていたら（myTokenが古くなっていたら）何もしない
  async function buildAndRender(rides) {
    if (myToken !== _historyPopupToken) return;

    const raw = [];
    rides
      .filter(r => r["路線"] === routeVal && r["乗車駅"] === boardingStation && !isFlaggedExtra(r["臨時"]))
      .forEach(r => {
        const bounds = String(r["行先"] || "").split("/").map(s => s.trim()).filter(Boolean);
        const types = String(r["種別"] || "").split("/").map(s => s.trim());
        const parsedTime = new Date(r["時刻"] || r["発車時刻"] || "");
        const time = isNaN(parsedTime) ? null : parsedTime;

        // ダイヤ改正日より前の記録は、今のダイヤと違う可能性があるので除外
        if (hasValidRevisionDate && time && time < revisionDate) return;

        bounds.forEach((b, i) => {
          const t = types[i] || types[0] || "";
          const bIndex = indexOf(b);

          // 行先が方面判定できる（駅リストにある）場合のみ方向でも絞り込む。
          // 直通先（このルート上には無い駅）は、対応するvia_を探して方向を判定する。
          // それも判定できない場合はとりあえず候補に含める
          if (computeMatchesDirection(bIndex, b)) {
            raw.push({ type: t, bound: b, time, isWeekendType: time ? isWeekendType(time, holidaySet, ovCtxRides) : null });
          }
        });
      });

    // 新しい順に並べ、現在時刻から+30分以内のものを優先。無ければ直近10件にフォールバック
    raw.sort((a, b) => {
      if (!a.time) return 1;
      if (!b.time) return -1;
      return b.time - a.time;
    });

    // 平日ダイヤ・土休日ダイヤは別物なので、今日と同じ「曜日タイプ」の記録があればそちらを優先する
    // （無ければ曜日タイプを問わず全部を対象にフォールバック）
    const sameDayType = raw.filter(c => c.isWeekendType === todayIsWeekendType);
    const dayTypePool = sameDayType.length ? sameDayType : raw;

    // 「5分前〜1時間後」の窓の中にある記録だけを対象にし、近い順に並べる。
    // 窓の中に10件以上あれば近い方から10件、10件未満ならその窓の中の分だけ全部出す。
    // 運営設定で「max10件表示モード」がONなら、この窓の制限を無視して近い順に最大10件出す
    const max10Mode = localStorage.getItem("tuts4_max10_mode") === "TRUE";
    const nowMin = timeOfDayMinutes(getEffectiveNow());
    const refMin = (nowMin - 5 + 1440) % 1440;
    const WINDOW_MINUTES = 65; // 5分前 〜 1時間後 ＝ 合計65分の窓
    const pool = dayTypePool
      .filter(c => c.time)
      .map(c => ({ ...c, _diff: (timeOfDayMinutes(c.time) - refMin + 1440) % 1440 }))
      .filter(c => max10Mode || c._diff <= WINDOW_MINUTES)
      .sort((a, b) => (a._diff - b._diff) || (b.time - a.time))
      .slice(0, 10);

    // 種別・行先・時刻の組み合わせで重複除去（ショートカットを優先して先に登録）。
    // 以前は時刻を見ずに「種別＋行先」だけで1件に絞っていたため、同じ種別・行先でも
    // 時刻違いの記録が複数あるとその中の1件（現在時刻に一番近いもの）しか残らず、
    // さらにそれが下のダイヤ側マージで同じ発車時刻のダイヤ候補に差し替えられてしまうと、
    // 過去の乗車記録ベースの候補が実質0件になり「ダイヤ由来の候補しか出ない」ことがあった。
    // 時刻（分単位）もキーに含め、時刻違いはちゃんと別候補として残すように変更
    const seen = new Set();
    const candidates = [];

    // 事前登録しておいたショートカット。時刻を設定していれば、その時間帯に近い時だけ候補に混ぜる
    // （設定していなければ今まで通り常に候補に混ぜる）
    function shortcutTimeDiffMinutes(hhmm) {
      const parts = String(hhmm || "").split(":").map(Number);
      if (parts.length !== 2 || isNaN(parts[0]) || isNaN(parts[1])) return Infinity;
      const t = parts[0] * 60 + parts[1];
      const diff = Math.abs(t - nowMin);
      return Math.min(diff, 1440 - diff);
    }

    let savedShortcuts = [];
    try { savedShortcuts = JSON.parse(localStorage.getItem("tuts4_shortcuts") || "[]"); } catch (e) { /* ignore */ }
    savedShortcuts
      .filter(s => s.route === routeVal && s.station === boardingStation && s.bound)
      .filter(s => computeMatchesDirection(indexOf(s.bound), s.bound))
      .filter(s => !s.time || shortcutTimeDiffMinutes(s.time) <= 90) // 時刻設定ありは前後90分以内だけ
      .forEach(s => {
        const key = s.sujitype + "|" + s.bound;
        if (!seen.has(key)) {
          seen.add(key);
          candidates.push({
            type: s.sujitype || "", bound: s.bound, time: null,
            isShortcut: true, shortcutName: s.name, shortcutTime: s.time || ""
          });
        }
      });

    pool.forEach(c => {
      const key = c.type + "|" + c.bound + "|" + formatHM(c.time);
      if (!seen.has(key)) { seen.add(key); candidates.push(c); }
    });

    // ダイヤデータ（運用シート）から、今の時間帯に近い発車時刻を候補として混ぜる。
    // 「本当に同じ列車」（発車時刻・行先が両方一致）の乗車記録が既にあれば、そちらは消して
    // 運番が分かるダイヤ側を優先する（行先まで見ずに時刻だけで判定すると、たまたま同じ分に
    // 発車する別方面の記録まで巻き込んで消してしまうことがあったため、行先一致も条件に追加）
    const diagramRaw = await getDiagramCandidates(routeVal, boardingStation, todayIsWeekendType, svcDate, holidaySet);
    if (myToken !== _historyPopupToken) return;
    // 選んだ方面と逆向きの列車は除外（過去の乗車記録側と同じ方向判定。時刻の窓・上位10件に
    // 絞る前にやらないと、逆方向の列車が枠を食ってしまう）。そのあと、同じ時刻・同じ方向で種別／行先が違うものは併結としてまとめる
    mergeCoupledDiagram(diagramRaw.filter(c => !c.bound || computeMatchesDirection(indexOf(c.bound), c.bound)), isThroughRoute(routeVal))
      .map(c => ({ ...c, _diff: (timeOfDayMinutes(c.time) - refMin + 1440) % 1440 }))
      .filter(c => max10Mode || c._diff <= WINDOW_MINUTES)
      .sort((a, b) => a._diff - b._diff)
      .slice(0, 10)
      .forEach(c => {
        const cHM = formatHM(c.time);
        for (let i = candidates.length - 1; i >= 0; i--) {
          const cBounds = c.coupled ? c.coupled.map(m => m.bound) : [c.bound];
          if (!candidates[i].isDiagram && !candidates[i].isShortcut &&
              formatHM(candidates[i].time) === cHM && cBounds.includes(candidates[i].bound)) {
            candidates.splice(i, 1);
          }
        }
        candidates.push(c);
      });

    // 時刻が分かるものは全部まとめて時刻順に。時刻未設定のショートカットだけ先頭に残す
    function sortableMinutes(c) {
      if (c.time) return timeOfDayMinutes(c.time);
      if (c.isShortcut && c.shortcutTime) {
        const [h, m] = c.shortcutTime.split(":").map(Number);
        if (!isNaN(h) && !isNaN(m)) return h * 60 + m;
      }
      return null;
    }
    const noTimeCands = candidates.filter(c => sortableMinutes(c) === null);
    // 0時をまたぐ時は「今の少し前」を先頭にした循環順で並べる（23時台が先、0時台が後。単純に数字で並べると0時台が先に来てしまう）
    const cyc = c => (sortableMinutes(c) - refMin + 1440) % 1440;
    const timedCands = candidates.filter(c => sortableMinutes(c) !== null).sort((a, b) => cyc(a) - cyc(b));
    const sortedCandidates = [...noTimeCands, ...timedCands];

    renderHistoryPopupList(sortedCandidates, routeVal, boardingStation, dirVal);
  }

  // キャッシュは使わず、開くたびにその都度取得して表示する
  list.innerHTML = '<p class="modal-loading">過去の乗車記録を確認中...</p>';
  const fresh = await getRideHistoryCached();
  await buildAndRender(fresh);
}

// 同じ駅を同じ時刻（分）に出るダイヤの候補のうち、同じ列車番号のものを「併結」として1件にまとめる（1.63.6）。
// （運番の違うシート同士でも、1つのセルの「/」区切りでも同じ。行先が空のものだけ別々のまま残す）
// 併結の順番は、ダイヤ一覧・シートに出てくる順
function mergeCoupledDiagram(list, noMerge) {
  // 相互直通で他路線・他会社ファイルに同じ運用・同じ中身が重複している分は1件にする（1.63.4）。
  // これをしないと coupled.length がデータ数ぶんに水増しされ、選んだ時の連結編成数が5などになる。
  // 運番・列車番号のどちらも無い候補は同一判定ができないので dedupe しない（本物の併結を消さないため）
  const seenDup = new Set();
  list = list.filter(c => {
    if (!c.unban) return true; // 運番が無い候補は同一判定ができないので dedupe しない（本物の併結を消さないため）
    // 種別はキーに入れない（同じ運用・同じ列車でも「特急はるか／はるか」のように表記だけ違う重複があるため。1.63.6）
    const k = [formatHM(c.time), c.unban || "", c.trainNumber || "", c.bound || ""].join("|");
    if (seenDup.has(k)) return false;
    seenDup.add(k);
    return true;
  });
  // 同じ列車が運番表記違いで重複している分は、数字3桁運番の方を落とす（1.63.8）。
  // 例：有楽町線 B1727S が運番27Sと727、B1773S が73S(2)とP773 の2件出ていた。
  // 同じ時刻＋同じ列車番号＋同じ行先で、数字3桁でない運番の候補がある場合だけ落とす
  // （数字3桁運番しか無い列車や、本物の併結は消さない）。
  const isThreeDigitUnban = u => /^P?\d{3}$/.test(String(u || "").trim());
  const trainKeysWithOtherUnban = new Set();
  list.forEach(c => {
    if (c.trainNumber && c.unban && !isThreeDigitUnban(c.unban)) {
      trainKeysWithOtherUnban.add([formatHM(c.time), c.trainNumber, c.bound || ""].join("|"));
    }
  });
  list = list.filter(c => {
    if (!c.trainNumber || !isThreeDigitUnban(c.unban)) return true;
    return !trainKeysWithOtherUnban.has([formatHM(c.time), c.trainNumber, c.bound || ""].join("|"));
  });
  // 貫通オンリーの運用（複々線で、同じ分に出る別々の列車が並ぶ等）は、同じ時刻でも
  // 併結とみなさず、そのまま別々の候補にする（1.61.0）。判定は選択中の路線ではなく
  // 運用の所属路線の設定で見る（1.63.9）。noMerge は所属が分からない時の控え。
  // 併結とみなすのは「同じ時刻＋同じ列車番号」の候補だけ（1.63.6）。同じ分に出る別々の列車
  // （例：京都14:30発の新快速3473M・新快速3468M・特急はるか1035M）までまとめると、
  // 連結編成数がその本数ぶん水増しされてしまう。列車番号が無い候補は時刻＋種別でまとめる。
  const groups = new Map(); // 時刻＋列車番号（無ければ時刻＋種別） → [候補]
  list.forEach(c => {
    const k = c.trainNumber ? formatHM(c.time) + "|n|" + c.trainNumber : formatHM(c.time) + "|t|" + (c.type || "");
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(c);
  });
  const out = [];
  groups.forEach(arr => {
    const members = [], rest = [];
    const numCount = new Map();
    arr.forEach(c => { if (c.trainNumber) numCount.set(c.trainNumber, (numCount.get(c.trainNumber) || 0) + 1); });
    // 行先が空でも、同じ列車番号が2つ以上あるものは必ず併結に入れる
    arr.forEach(c => { if (c.bound || (c.trainNumber && numCount.get(c.trainNumber) > 1)) members.push(c); else rest.push(c); });
    // グループ全員が貫通オンリー（所属路線の設定）なら、併結にまとめず別々の候補にする（1.63.9）
    if (members.length >= 2 && members.every(m => candidateThroughOnly(m, noMerge))) {
      arr.forEach(c => out.push(c));
    } else if (members.length >= 2) {
      const first = members[0];
      out.push({
        ...first,
        isExtra: members.some(m => m.isExtra),
        coupled: members.map(m => ({ type: m.type, bound: m.bound, unban: m.unban, trainNumber: m.trainNumber, diagId: m.diagId, diagCompany: m.diagCompany }))
      });
      rest.forEach(c => out.push(c));
    } else {
      arr.forEach(c => out.push(c));
    }
  });
  return out;
}

// 種別チップ（trainpos 1.36.0 と同じ見た目）。色: 回送・臨時・団体は赤、それ以外は sujitype タブの「カラーコード」列（路線，種別）、無ければ枠だけ
const SJ_RED_TYPES = ["回送", "臨時", "団体"];
function sjEsc(v) { return String(v == null ? "" : v).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch])); }
function sujitypeColor(routeVal, type) {
  const t = String(type || "").trim();
  if (!t) return "";
  if (SJ_RED_TYPES.includes(t)) return "#d32f2f";
  const row = (allsujitypeData || []).find(r => String(r["路線"] || "").trim() === routeVal && String(r["種別"] || "").trim() === t);
  let c = row ? String(row["カラーコード"] || "").trim() : "";
  if (/^#[0-9a-f]{3}$/i.test(c)) c = "#" + c.slice(1).split("").map(x => x + x).join("");
  return /^#[0-9a-f]{6}$/i.test(c) ? c.toLowerCase() : "";
}
function sujitypeChipHtml(routeVal, type) {
  const t = String(type || "").trim();
  if (!t) return "";
  const c = sujitypeColor(routeVal, t);
  let style = "";
  if (c) {
    const r = parseInt(c.slice(1, 3), 16), g = parseInt(c.slice(3, 5), 16), b = parseInt(c.slice(5, 7), 16);
    const fg = (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? "#111" : "#fff";
    style = ` style="background:${c};color:${fg};border-color:${c}"`;
  }
  return `<span class="sj-chip"${style}>${sjEsc(t)}</span>`;
}
// 「種別チップ＋行先行き」（行先が無ければ種別だけ）
function sujitypeBoundHtml(routeVal, type, bound) {
  return sujitypeChipHtml(routeVal, type) + (bound ? sjEsc(bound) + "行" : "");
}

function renderHistoryPopupList(candidates, routeVal, boardingStation, dirVal) {
  const list = document.getElementById("historyModalList");
  list.innerHTML = "";

  if (!candidates.length) {
    list.innerHTML = '<p class="modal-loading">この方面での過去の乗車記録が見つかりませんでした。</p>';
  } else {
    candidates.forEach(c => {
      const item = document.createElement("button");
      item.type = "button";
      const timeLabel = formatHM(c.time);

      if (c.isDiagram) {
        // 種別・行先が同じ併結は1つに畳む（1.57.0）。種別は枠付きチップで表示（1.59.0）
        const destParts = c.coupled
          ? [...new Map(c.coupled.map(m => [`${m.type || ""}|${m.bound}`, sujitypeBoundHtml(routeVal, m.type, m.bound)])).values()]
          : (c.bound ? [sujitypeBoundHtml(routeVal, c.type, c.bound)] : []);
        const dest = destParts.join(" + ");
        const mainLabel = `${c.isExtra ? "臨時 " : ""}${timeLabel} ${dest}`.trim();
        item.style.display = "flex";
        item.style.justifyContent = "space-between";
        item.style.alignItems = "center";
        item.style.gap = "8px";
        const unbanLabel = c.coupled
          ? [...new Set(c.coupled.map(m => `運番${m.unban}`))].join(" + ")
          : `運番${c.unban}`;
        const coupledTrainNumber = c.coupled
          ? [...new Set(c.coupled.map(m => m.trainNumber).filter(Boolean))][0]
          : c.trainNumber;
        const rightLabel = coupledTrainNumber ? `${coupledTrainNumber}(${unbanLabel})` : unbanLabel;
        item.innerHTML = `
          <span>${mainLabel}</span>
          <span style="color:#999; font-size:12px; white-space:nowrap;">${rightLabel}</span>
        `;
      } else {
        const dest = sujitypeBoundHtml(routeVal, c.type, c.bound || "") || (c.bound ? sjEsc(c.bound) + "行" : "");
        item.innerHTML = c.isShortcut
          ? `📌 ${c.shortcutTime ? sjEsc(c.shortcutTime) + " " : ""}${dest}（${sjEsc(c.shortcutName)}）`
          : (timeLabel ? `${timeLabel} ${dest}` : dest);
      }
      item.onclick = () => applyHistoryCandidate(c);
      list.appendChild(item);
    });
  }

  const manualBtn = document.createElement("button");
  manualBtn.type = "button";
  manualBtn.className = "descent-transfer-btn";
  manualBtn.textContent = "✏️ この中に無い場合はこちら（手入力）";
  manualBtn.onclick = () => renderManualEntryForm(routeVal);
  list.appendChild(manualBtn);
}

// 候補に無い場合の手入力フォーム（ポップアップを閉じずにその場で種別・行先・時刻を入力できる）
function renderManualEntryForm(routeVal) {
  setModalTitle("種別・行先を入力");
  const list = document.getElementById("historyModalList");

  const sujitypes = sujitypeNamesFor(routeVal);
  const bounds = [...new Set((allboundData || []).filter(r => r["路線"] === routeVal).map(r => r["行先"]))].filter(Boolean);

  const now = new Date();
  const pad = n => String(n).padStart(2, "0");
  const nowVal = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;

  list.innerHTML = `
    <label class="edit-field-label">発車時刻</label>
    <input type="datetime-local" id="manualTimeInput" value="${nowVal}">
    <label class="toggle-row">
      <input type="checkbox" id="manualIsExtraTrain">
      <span>臨時列車（過去の乗車記録の候補には出さない）</span>
    </label>
    <label class="edit-field-label">種別（無ければ「選択してください」のままでOK）</label>
    <select id="manualTypeInput">
      <option value="">選択してください</option>
      ${sujitypes.map(s => `<option value="${s}">${s}</option>`).join("")}
    </select>
    <label class="edit-field-label">行先</label>
    <select id="manualBoundInput">
      <option value="">選択してください</option>
      ${bounds.map(b => `<option value="${b}">${b}</option>`).join("")}
    </select>
    <div style="margin-top:14px;">
      <button type="button" id="manualApplyBtn" class="save-btn">この内容で入力する</button>
      <button type="button" id="manualBackBtn" class="cancel-btn">← 戻る</button>
    </div>
  `;

  document.getElementById("manualBackBtn").onclick = closeHistoryModal;

  document.getElementById("manualApplyBtn").onclick = () => {
    const timeVal = document.getElementById("manualTimeInput").value;
    const typeVal = document.getElementById("manualTypeInput").value;
    const boundVal = document.getElementById("manualBoundInput").value;

    if (!boundVal) {
      alert("行先を選択してください");
      return;
    }

    const typeSel = document.querySelector(".sujitype-select");
    const boundSel = document.querySelector(".bound-select");
    if (typeSel) { typeSel.value = typeVal; typeSel.dispatchEvent(new Event("change", { bubbles: true })); }
    if (boundSel) { boundSel.value = boundVal; boundSel.dispatchEvent(new Event("change", { bubbles: true })); }

    if (timeVal) {
      const timeEl = document.getElementById("departing_time");
      if (timeEl) timeEl.value = timeVal;
    }

    const extraEl = document.getElementById("isExtraTrain");
    const manualExtraEl = document.getElementById("manualIsExtraTrain");
    if (extraEl) extraEl.checked = !!manualExtraEl?.checked;

    setSelectedTrainNumberLabel(null); // 手入力は列番が分からないので消す
    closeHistoryModal();
  };
}

function closeHistoryModal() {
  const overlay = document.getElementById("historyModalOverlay");
  if (overlay) overlay.classList.remove("show");
}

// メモの「ダイヤなし」：ダイヤから選んでいない投稿の目印（メモに書いてある他の文字は消さない）
const NO_DIAGRAM_MEMO = "ダイヤなし";
function setNoDiagramMemo(on) {
  const el = document.getElementById("memo");
  if (!el) return;
  const has = el.value.includes(NO_DIAGRAM_MEMO);
  if (on && !has) el.value = el.value ? NO_DIAGRAM_MEMO + " " + el.value : NO_DIAGRAM_MEMO;
  else if (!on && has) el.value = el.value.split(NO_DIAGRAM_MEMO).join("").replace(/\s{2,}/g, " ").trim();
  else return;
  el.dispatchEvent(new Event("input", { bubbles: true })); // 下書き保存にも反映
}
// 手で時刻を変えた時（プログラムが入れた時は反応しない）
document.getElementById("departing_time")?.addEventListener("change", e => {
  if (e.isTrusted) { setNoDiagramMemo(true); setSelectedTrainNumberLabel(null); }
});

// 候補を選択した時、発車時刻の下に列番を文字で出す（1.63.10）。表示だけ。
// 併結で列番が複数ある場合は重複を除いて並べる。列番が無ければ消す
function setSelectedTrainNumberLabel(c) {
  const el = document.getElementById("selectedTrainNumber");
  if (!el) return;
  const numbers = c
    ? [...new Set([c.trainNumber, ...(c.coupled || []).map(m => m.trainNumber)]
        .map(v => String(v || "").trim()).filter(Boolean))]
    : [];
  el.textContent = numbers.length ? `列番：${numbers.join(" + ")}` : "";
  el.style.display = numbers.length ? "" : "none";
}

function applyHistoryCandidate(c) {
  // ダイヤの候補ならメモの「ダイヤなし」を外し、過去の乗車記録（ダイヤ以外の履歴）なら付ける
  if (c.isDiagram) setNoDiagramMemo(false);
  else if (!c.isShortcut) setNoDiagramMemo(true);
  // 列番表示：ダイヤ候補ならその列番を出し、過去の乗車記録・ショートカットなら消す
  setSelectedTrainNumberLabel(c.isDiagram ? c : null);
  if (c.isDiagram) {
    const pad = n => String(n).padStart(2, "0");
    const now = new Date();
    const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate(), c.time.getHours(), c.time.getMinutes());
    const timeEl = document.getElementById("departing_time");
    if (timeEl) {
      timeEl.value = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
    }
    const extraEl = document.getElementById("isExtraTrain");
    if (extraEl) extraEl.checked = !!c.isExtra;

    // 併結：種別・行先が違うぶんだけブロックを分ける。全部同じならブロックは1つで、連結編成数だけを併結の数にする
    if (c.coupled && c.coupled.length >= 2) {
      resetRideBlocksToOne();
      const uniq = [];
      c.coupled.forEach(m => {
        if (!uniq.some(u => (u.type || "") === (m.type || "") && u.bound === m.bound)) uniq.push(m);
      });
      for (let i = 1; i < uniq.length; i++) addCoupling();
      const blocks = document.querySelectorAll("#rideBlocks .ride-block");
      uniq.forEach((m, i) => {
        const blk = blocks[i]; if (!blk) return;
        const ts = blk.querySelector(".sujitype-select"), bs = blk.querySelector(".bound-select");
        if (ts) { ts.value = m.type || ""; ts.dispatchEvent(new Event("change", { bubbles: true })); }
        if (bs) { bs.value = m.bound; bs.dispatchEvent(new Event("change", { bubbles: true })); }
      });
      if (uniq.length < c.coupled.length) {
        _formCountTouched = true; // ブロック数への自動同期で上書きされないようにする
        setFormCount(c.coupled.length);
      }
      closeHistoryModal();
      autofillFormationFromToday(c); // 連結でも、乗車位置に対応する編成が投稿済みなら入れる（1.63.5）
      return;
    }

    const typeSel = document.querySelector(".sujitype-select");
    const boundSel = document.querySelector(".bound-select");
    if (c.bound) {
      if (typeSel) { typeSel.value = c.type || ""; typeSel.dispatchEvent(new Event("change", { bubbles: true })); }
      if (boundSel) { boundSel.value = c.bound; boundSel.dispatchEvent(new Event("change", { bubbles: true })); }
    }

    closeHistoryModal();
    autofillFormationFromToday(c); // この運用の今日の編成が他の人の投稿で分かっていれば入れる（裏で実行。失敗しても何も起きない）
    return;
  }

  const typeSel = document.querySelector(".sujitype-select");
  const boundSel = document.querySelector(".bound-select");

  if (typeSel) {
    typeSel.value = c.type || "";
    typeSel.dispatchEvent(new Event("change", { bubbles: true }));
  }
  if (boundSel) {
    boundSel.value = c.bound;
    boundSel.dispatchEvent(new Event("change", { bubbles: true }));
  }

  // 発車時刻も、選んだ記録の時刻（今日の日付換算）に合わせる
  const pad = n => String(n).padStart(2, "0");
  if (c.time) {
    const now = new Date();
    const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate(), c.time.getHours(), c.time.getMinutes());
    const timeEl = document.getElementById("departing_time");
    if (timeEl) {
      timeEl.value = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
    }
  } else if (c.shortcutTime) {
    const now = new Date();
    const timeEl = document.getElementById("departing_time");
    if (timeEl) {
      timeEl.value = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${c.shortcutTime}`;
    }
  }

  clearAutoFormationCandidate(); // ダイヤ候補でないものを選んだら、乗車位置変更での差し替え対象から外す
  closeHistoryModal();
}



/* ----------------------------------------
   運用の「今日の編成」の自動入力
   乗車記録には運番が保存されていないので、運番シートの列車（駅・時刻・行先）と一致する「今日の投稿」から探す
   （走行位置MAPが編成を決めるのと同じ考え方。折り返すと列車番号は変わっても、同じ運用は同じ編成のまま走るため、運用の全列車を見る）。
   複数あれば乗車時刻がいちばん新しい1件。取り込むのは 車両形式・車番・連結編成数（乗車位置は投稿した人ごとに違うので取り込まない）
---------------------------------------- */
function _splitSlash1(v) { return String(v == null ? "" : v).split("/").map(x => x.trim()).filter(Boolean); }
function _ymdKey(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }

// 運番シートの行 → 列車ごとの停車（時刻は秒。日跨ぎは+24h、始発が0:00〜2:59の列車は前日の運行日の続きとして+24h）
function _unitTrips(rows) {
  const groups = [];
  let cur = null, curNum = null;
  rows.forEach(r => {
    const num = r["列車番号"];
    if (cur && num === curNum) cur.push(r); else { cur = [r]; curNum = num; groups.push(cur); }
  });
  return groups.map(g => {
    let prev = null;
    const stops = [];
    g.forEach((r, i) => {
      const found = [...String(r["発車時刻"] || "").matchAll(/(\d{1,2}):(\d{2})(?::(\d{2}))?/g)]
        .map(m => (Number(m[1]) % 24) * 3600 + Number(m[2]) * 60 + (m[3] ? Number(m[3]) : 0));
      const isTerminus = i === g.length - 1;
      let a = found.length ? found[0] : null;
      let d = found.length >= 2 ? found[1] : (found.length === 1 ? (isTerminus ? null : found[0]) : null);
      [["a", a], ["d", d]].forEach(([k, v]) => {
        if (v == null) return;
        let t = v;
        while (prev != null && t < prev - 12 * 3600) t += 86400;
        prev = t;
        if (k === "a") a = t; else d = t;
      });
      if (r["駅名"]) stops.push({ s: String(r["駅名"]).trim(), a, d });
    });
    const first = stops[0] && (stops[0].d != null ? stops[0].d : stops[0].a);
    if (first != null && first < 3 * 3600) stops.forEach(sp => { if (sp.a != null) sp.a += 86400; if (sp.d != null) sp.d += 86400; });
    const bounds = new Set();
    g.forEach(r => _splitSlash1(r["行先"]).forEach(b => bounds.add(b)));
    return { stops, bounds };
  }).filter(t => t.stops.length);
}

// 今日（運行日）の他の人の投稿から、この運用の編成を探す。見つからなければ null
async function findTodayFormationForUnit(diagId, unban, allRides, diagCompany, pos) {
  const rows = await fetchDiagramSheet(diagId, unban, undefined, diagCompany);
  if (!rows || !rows.length) return null;
  const now = getEffectiveNow();
  const svc = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getHours() < 3 ? 1 : 0)); // 運行日は3:00で切り替え
  // 「日付|HH:MM」→ その時刻の投稿
  const idx = new Map();
  (allRides || []).forEach(r => {
    const d = new Date(String(r["時刻"] || "").trim().replace(" ", "T"));
    if (isNaN(d)) return;
    const k = `${_ymdKey(d)}|${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    if (!idx.has(k)) idx.set(k, []);
    idx.get(k).push({ r, d });
  });
  let best = null, bestPos = null; // bestPos: 乗車位置が一致する投稿（連結の位置ごとの編成用。1.63.5）
  _unitTrips(rows).forEach(trip => {
    trip.stops.forEach(sp => {
      [sp.a, sp.d].forEach(sec => {
        if (sec == null) return;
        const dt = new Date(svc.getFullYear(), svc.getMonth(), svc.getDate() + Math.floor(sec / 86400));
        const hh = Math.floor((sec % 86400) / 3600), mm = Math.floor((sec % 3600) / 60);
        const list = idx.get(`${_ymdKey(dt)}|${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`);
        if (!list) return;
        list.forEach(({ r, d }) => {
          const st = String(r["乗車駅"] || "").trim();
          if (st !== sp.s && !isStationNameMatch(sp.s, st)) return;
          const rb = _splitSlash1(r["行先"]);
          if (rb.length && trip.bounds.size && !rb.some(b => trip.bounds.has(b))) return; // 行先が違う列車の投稿は別の運用
          const model = _splitSlash1(r["車両形式"])[0] || "";
          const number = cleanFormationNumber(_splitSlash1(r["車番"])[0] || "");
          if (!model && !number) return;
          const hit = { d, model, number, count: parseInt(r["連結編成数"], 10) || 0, ridePos: parseInt(r["乗車位置"], 10) || 0 };
          if (!best || d >= best.d) best = hit;
          if (pos && hit.ridePos === pos && (!bestPos || d >= bestPos.d)) bestPos = hit;
        });
      });
    });
  });
  if (bestPos) return { ...bestPos, posMatch: true };
  return best;
}

// 車番投稿（trainpos/linemap から上げる投稿）のGAS。GET ?date=YYYY-MM-DD でその日の投稿一覧 {ok,date,posts:[{ts,date,company,route,diaId,unban,model,number,trainNo,pos,poster}]}
const FORMATION_POSTS_URL = "https://script.google.com/macros/s/AKfycbzr8L-dw5CNC-YA9vkEAHMZnLQOFFIp8X9sjM9DptcIcbVIKEcTo50NDB4DojJKrlJ4SQ/exec";
const FORMATION_POSTS_STALE_MS = 60 * 1000; // これより古いキャッシュは、そのまま使いつつ裏で取り直す
// 運行日 → { posts（取れた一覧。まだ無ければnull）, t（取れた時刻）, promise（取得中なら）}
const _fmPostsCache = new Map();
function _svcDateKeyNow() { // 表示中（今の）運行日。3:00で切り替え（0:00〜2:59は前日）
  const now = getEffectiveNow();
  return _ymdKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getHours() < 3 ? 1 : 0)));
}
function _loadFormationPosts(dk) {
  let e = _fmPostsCache.get(dk);
  if (!e) { e = { posts: null, t: 0, promise: null }; _fmPostsCache.set(dk, e); }
  if (e.promise) return e.promise; // 取得中なら同じものを待つ
  e.promise = fetch(FORMATION_POSTS_URL + "?date=" + encodeURIComponent(dk), { cache: "no-store" })
    .then(r => r.json())
    .then(j => {
      if (j && j.ok && Array.isArray(j.posts)) { e.posts = j.posts; e.t = Date.now(); }
      return e.posts; // 失敗した時は、前に取れていた分があればそれを残す（無ければnull）
    })
    .catch(() => e.posts)
    .then(v => { e.promise = null; return v; });
  return e.promise;
}
// 運用を選んだ時に使う。キャッシュがあれば待たずに返し（古ければ裏で取り直す）、まだ無い時だけ取りに行く
function fetchFormationPosts(dk) {
  const e = _fmPostsCache.get(dk);
  if (e && e.posts) {
    if (Date.now() - e.t > FORMATION_POSTS_STALE_MS && !e.promise) _loadFormationPosts(dk);
    return Promise.resolve(e.posts);
  }
  return _loadFormationPosts(dk);
}
// ページを開いた時に、表示中の運行日の車番投稿を先に取っておく（運用を選んだ時に待たなくて済むように）。
// 日付が変わった（3:00）後や、画面に戻ってきた時も、その時の運行日分を取り直す
function prefetchFormationPosts() {
  try {
    const dk = _svcDateKeyNow();
    const e = _fmPostsCache.get(dk);
    if (!e || !e.posts || Date.now() - e.t > FORMATION_POSTS_STALE_MS) _loadFormationPosts(dk);
  } catch (err) { /* ignore */ }
}
prefetchFormationPosts();
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") prefetchFormationPosts(); });
// 今日（運行日）の車番投稿から、ダイヤID×運番×編成位置が一致する最後の1件を探す。無ければ null
async function findPostedFormation(diagId, unban, pos) {
  const posts = await fetchFormationPosts(_svcDateKeyNow()); // 表示中の運行日（3:00切り替え）の分
  if (!posts) return null;
  let hit = null;
  posts.forEach(x => { // 時系列順に来るので、後のものが前のものを上書き＝最後の1件
    if (String(x.diaId || "") === String(diagId) && String(x.unban || "") === String(unban) && (parseInt(x.pos, 10) || 1) === pos) hit = x;
  });
  if (!hit) return null;
  const model = String(hit.model || "").trim();
  if (!model) return null;
  return { model, number: cleanFormationNumber(String(hit.number || "")), count: 0, fromPost: true };
}

// 選んだダイヤ候補と、自動で入れた編成の控え（乗車位置を変えた時の差し替え用。1.63.5）
// 手で車番・形式を直していたら、乗車位置を変えても上書きしない判定に使う
let _autoFmCandidate = null;
let _autoFmApplied = null; // { model, number, pos } 実際にフォームへ入れた値
function clearAutoFormationCandidate() { _autoFmCandidate = null; _autoFmApplied = null; }

// 候補（単独／連結）の運用一覧。連結は各併結メンバーが1運用。
// メンバーに diagId が無い場合（走行位置からの入力など）は候補自体の運用だけを見る
function _autoFmUnits(c) {
  if (c.coupled && c.coupled.length >= 2) {
    const units = c.coupled.filter(m => m && m.diagId && m.unban)
      .map(m => ({ diagId: m.diagId, unban: m.unban, diagCompany: m.diagCompany || c.diagCompany || "" }));
    if (units.length) return units;
  }
  return (c.diagId && c.unban) ? [{ diagId: c.diagId, unban: c.unban, diagCompany: c.diagCompany || "" }] : [];
}

// 乗車位置 pos に対応する編成を探す。
// 優先順位は従来どおり 乗車記録（他の人の今日の投稿）＞ 車番投稿。
// 連結では位置が一致するものだけ使う（別の位置の編成を入れないため）。
// 探す順は、位置に対応するメンバー（前から pos 個目）を先に、残りのメンバーを後に見る
// （車番投稿は、どのメンバーの運用キーで上げられているか分からないため）
async function _findFormationForPos(c, pos) {
  const units = _autoFmUnits(c);
  if (!units.length) return null;
  const coupled = !!(c.coupled && c.coupled.length >= 2);
  const ordered = units.map((u, i) => ({ u, i }))
    .sort((a, b) => (Math.abs(a.i - (pos - 1)) - Math.abs(b.i - (pos - 1))) || (a.i - b.i))
    .map(x => x.u);
  const all = _ridesAllForFormation;
  if (all && all.length) {
    for (const u of ordered) {
      const f = await findTodayFormationForUnit(u.diagId, u.unban, all, u.diagCompany, pos);
      if (f && f.model && (!coupled || f.posMatch)) return f;
    }
  }
  for (const u of ordered) {
    const f = await findPostedFormation(u.diagId, u.unban, pos);
    if (f && f.model) return f;
  }
  // 単独候補で位置一致の投稿が無い時は、従来どおり位置1の車番投稿も見る
  if (!coupled && pos !== 1) {
    for (const u of ordered) {
      const f = await findPostedFormation(u.diagId, u.unban, 1);
      if (f && f.model) return f;
    }
  }
  return null;
}

async function autofillFormationFromToday(c, opts) {
  try {
    const fromPosChange = !!(opts && opts.fromPosChange);
    if (!fromPosChange) { _autoFmCandidate = c; _autoFmApplied = null; } // 運番が分からない候補でも、前の候補は差し替え対象から外す
    if (!c || !c.isDiagram || !_autoFmUnits(c).length) return; // 運番が分かるダイヤ候補（連結含む）だけ
    const pos = Number(document.getElementById("formPos")?.value) || 1;
    const modelSel = document.getElementById("model");
    const numSel = document.getElementById("number");
    if (!modelSel) return;
    // 乗車位置の変更時は、手で直した車番・形式を上書きしない
    // （自動で入れた値のままか、空の時だけ差し替える）
    if (fromPosChange) {
      const curModel = modelSel.value || "", curNumber = numSel ? (numSel.value || "") : "";
      const untouched = (!curModel && !curNumber) ||
        (_autoFmApplied && curModel === _autoFmApplied.model && curNumber === _autoFmApplied.number);
      if (!untouched) return;
    }
    const f = await _findFormationForPos(c, pos);
    // 取得中に別の候補へ切り替わっていたら、古い結果で上書きしない
    if (_autoFmCandidate !== c) return;
    if (!f || !f.model) {
      // その位置の投稿が無ければ、自動で入れた前の位置の編成を残さない
      if (fromPosChange && _autoFmApplied) {
        modelSel.value = "";
        modelSel.dispatchEvent(new Event("change", { bubbles: true }));
        _autoFmApplied = null;
        showFormationAutoNote(`前から${pos}個目の編成の投稿は見つかりませんでした`);
      }
      return;
    }
    if (![...modelSel.options].some(o => o.value === f.model)) return; // この路線の車両形式に無ければ何もしない
    modelSel.value = f.model;
    modelSel.dispatchEvent(new Event("change", { bubbles: true })); // 車番の選択肢がこの形式のものに入れ替わる
    let numOk = false;
    if (f.number && numSel && [...numSel.options].some(o => o.value === f.number)) {
      numSel.value = f.number;
      numSel.dispatchEvent(new Event("change", { bubbles: true }));
      numOk = true;
    }
    _autoFmApplied = { model: f.model, number: numOk ? f.number : "", pos };
    const coupledCount = (c.coupled && c.coupled.length >= 2) ? c.coupled.length : 0;
    const count = Math.max(f.count || 0, coupledCount);
    if (count > 0 && typeof formationBoxHidden === "function" && !formationBoxHidden()) {
      _formCountTouched = true; // 併結の数に合わせ直されないように
      setFormCount(count, pos);
    }
    showFormationAutoNote(`${f.fromPost ? "車番投稿から入れました：" : "他の人の今日の投稿から入れました："}${f.model}${numOk ? " " + formatFormationLabel(f.number) : ""}${count > 1 ? `（前から${pos}個目／${count}連結）` : ""}`);
  } catch (e) { console.warn("今日の編成の自動入力に失敗:", e); }
}

// 「前から何個目の編成に乗る？」が変わったら、その位置の編成に車番・形式を差し替える（1.63.5）
function onFormPosChanged() {
  if (!_autoFmCandidate) return;
  autofillFormationFromToday(_autoFmCandidate, { fromPosChange: true });
}

function showFormationAutoNote(text) {
  let el = document.getElementById("fmAutoNote");
  if (!el) {
    el = document.createElement("div");
    el.id = "fmAutoNote";
    el.style.cssText = "font-size:12px;color:#0a7a3d;margin:4px 0 0;";
    const anchor = document.getElementById("numberTriggerBtn") || document.getElementById("modelTriggerBtn");
    if (!anchor || !anchor.parentNode) return;
    anchor.parentNode.insertBefore(el, anchor.nextSibling);
  }
  el.textContent = text;
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.textContent = ""; }, 10000);
}

/* ----------------------------------------
   乗り継ぎ（旅）記録
   投稿の瞬間はまだ「どこで降りるか」分からないので、次に別の乗車を投稿した
   タイミングで「前回はどこで降りましたか？」と聞く（直前の1件だけ）。
   「乗り継ぎ中」を選べば同じ旅IDのまま続き、「ここで旅を終える」を選べば
   旅IDをリセットする（次の投稿からは新しい旅として扱う）。
   答えなかった場合は消える（次の投稿で上書きされる）。過去分をまとめて遡って
   聞く機能は無し。過去分は show.html（乗車履歴）から1件ずつ選んで記録する。

   ※ transfers用のGASデプロイURLを発行したら、下のTRANSFERS_URLに貼ってください
      （transfers_gas.gs を参照）
---------------------------------------- */
const TRANSFERS_URL = "https://script.google.com/macros/s/AKfycbwOzhHMk2WRtcUHvSMfnrimIQxUk-_dZN_43I-m8fpMNVxomE7emhevGGyC3UnLR3ejBw/exec";

// 降車駅の送信も「ローカルに一時保存→裏で送信→成功したら消す」キューで管理する。
// ページ側（show.htmlなど）はこのキューを見て「⏳ 送信待ち」を表示できる。
const PENDING_TRANSFERS_KEY = "tuts4_pending_transfers";
function getPendingTransfers() {
  try { return JSON.parse(localStorage.getItem(PENDING_TRANSFERS_KEY) || "[]"); }
  catch (e) { return []; }
}
function setPendingTransfers(list) {
  localStorage.setItem(PENDING_TRANSFERS_KEY, JSON.stringify(list));
}
function isTransferPending(username, rideTime) {
  return getPendingTransfers().some(e => e.payload.username === username && e.payload.rideTime === rideTime);
}

// transfers用GASへの送信は no-cors をやめて、実際に成否を確認できる形で送る。
// Content-Type を text/plain にするとブラウザがCORSプリフライトを送らずに済み、
// GASの{status:"ok"|"error"}という返事をそのまま読める（no-corsだと成否が一切分からないため）
async function postToTransfersGAS(payload) {
  const res = await fetch(TRANSFERS_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error("HTTP " + res.status);
  const data = await res.json();
  if (data && data.status && data.status !== "ok") {
    throw new Error(data.message || "GAS側でエラーが発生しました");
  }
  return data;
}

// 投稿が成功するたびに呼ばれる。前回の投稿を「次に聞く1件」として保留する
function handleTripBookkeeping(routeValue, boundValue, timeValue, stationValue, sujitypeValue) {
  const username = localStorage.getItem("username");
  if (!username) return;

  const prevPendingRaw = localStorage.getItem("tuts4_pending_descent");

  let tripId = localStorage.getItem("tuts4_current_trip_id");
  if (!tripId) {
    tripId = username + "_" + timeValue;
    localStorage.setItem("tuts4_current_trip_id", tripId);
  }

  // 前回の投稿があれば、それを「次に聞く1件」として保留する
  // （答えないまま、さらに次の投稿をすると上書きされて消える＝直前の1件だけを聞く仕様）
  if (prevPendingRaw) {
    try {
      const prev = JSON.parse(prevPendingRaw);
      if (prev.username === username) {
        localStorage.setItem("tuts4_awaiting_descent_answer", prevPendingRaw);
      }
    } catch (e) { /* 壊れてたら無視 */ }
  }

  const newPending = {
    username, rideTime: timeValue, route: routeValue, bound: boundValue,
    station: stationValue || "", sujitype: sujitypeValue || "", tripId
  };
  localStorage.setItem("tuts4_pending_descent", JSON.stringify(newPending));
  prefetchTransferCandidates(); // 降車ダイアログが開くまでに、この乗車駅の乗換候補を先読みしておく
  if (typeof refreshNavDescentButton === "function") refreshNavDescentButton();
  if (typeof navMaybeRefreshRideData === "function") navMaybeRefreshRideData(true);
}

// スタンプポップアップを閉じたあと、聞くべき質問が残っていれば開く
// 投稿直後に自動で呼ばれる方（スタンプ帳を閉じた時など）。
// 「前回の乗車」についてだけ聞く。今回投稿した分自体をすぐ聞いてしまわないよう、
// pending側へのフォールバックはしない
function maybeAskDescentStation() {
  const raw = localStorage.getItem("tuts4_awaiting_descent_answer");
  if (!raw) return;
  localStorage.removeItem("tuts4_awaiting_descent_answer"); // 二重に聞かないよう先に消しておく
  if (typeof refreshNavDescentButton === "function") refreshNavDescentButton();

  let prev;
  try { prev = JSON.parse(raw); } catch (e) { return; }

  openDescentPopup(prev);
}

// ヘッダーの「降車駅未回答」ボタンから手動で開く方。次の投稿を待たずに答えたい場合、
// awaiting側がまだ無くても pending側（直近の投稿自体）を対象にする
function openPendingDescentManually() {
  let raw = localStorage.getItem("tuts4_awaiting_descent_answer");
  if (raw) {
    localStorage.removeItem("tuts4_awaiting_descent_answer");
    if (typeof refreshNavDescentButton === "function") refreshNavDescentButton();
  } else {
    raw = localStorage.getItem("tuts4_pending_descent");
  }
  if (!raw) return;

  let prev;
  try { prev = JSON.parse(raw); } catch (e) { return; }

  openDescentPopup(prev);
}

function formatRideTimeLabel(rideTime) {
  const d = new Date(rideTime);
  if (isNaN(d)) return String(rideTime || "");
  const pad = n => String(n).padStart(2, "0");
  const weekday = ["日", "月", "火", "水", "木", "金", "土"][d.getDay()];
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}(${weekday}) ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/* ----------------------------------------
   降車駅ダイアログの「乗り換えっぽさ」（1.51.0で新設、1.52.0で降車駅ごとの判定、1.53.0で駅名選択の画面の乗換駅を光らせる形に）
   駅名選択の画面で、乗り換えっぽい駅のボタンを光らせるかどうかを駅ごとに決める。
   このダイアログは、次の乗車を投稿した時に「前の乗車はどこで降りた？」と聞く形で開くので、手がかりは「次の乗車」（保留中の投稿 tuts4_pending_descent）。
   ・降車駅＝次の乗車駅 で、路線が違う → 乗り換えた可能性が高い（+70）。路線が同じなら +25（同じ路線で折り返し・乗り直しの可能性）
   ・降車駅が他の路線とも接続する駅 +10
   ・2つの乗車の間隔が90分以内 +15／4時間以内 +5／4時間より長い −40
   ・同じ旅（tripId が同じ）+10
   ・降車駅が前の乗車の乗車駅そのもの −30
   次の乗車が分からない時や、降車駅が次の乗車駅と違う時は、光らせない（接続駅というだけでは誤爆しやすいため）。TRANSFER_GLOW_MIN 点以上で光る。
---------------------------------------- */
const TRANSFER_GLOW_MIN = 70;
/* ----------------------------------------
   乗換候補（徒歩で乗り換えられる別名の駅）。linemap の乗換ボタンと同じ仕組み・同じ端末キャッシュ（XF_CACHE_KEY）
   ①HeartRailsで駅名から位置を特定（同名駅は隣駅の一致で判別）→②その位置から XF_MAX_M 以内の駅を探し、駅マスタの路線に当てはめる
   hits = [{ route, name, dist, same }]（その駅から乗り換えられる、ほかの路線の駅）
---------------------------------------- */
const XF_API = "https://express.heartrails.com/api/json";
const XF_MAX_M = 800;            // この距離（m）より遠いヒットは乗換にしない
const XF_CACHE_KEY = "tuts4_xfer_v2";
const XF_TTL = 30 * 86400 * 1000;
function xfCanon(n) { return String(n || "").trim().replace(/駅$/, ""); }
function xfSame(a, b) { return !!a && !!b && isStationNameMatch(xfCanon(a), xfCanon(b)); }
function xfBaseRoute(r) { return String(r || "").replace(/\[[^\]]*\]\s*$/, "").trim(); }
function xfNameVariants(name) {
  const base = xfCanon(name);
  const set = new Set([base]);
  (stationAliasData || []).forEach(r => { if (xfCanon(r.official) === base) set.add(xfCanon(r.alias)); if (xfCanon(r.alias) === base) set.add(xfCanon(r.official)); });
  return [...set];
}
function xfNeighbors(route, name) {
  const rows = (allstationData || []).filter(r => r["路線"] === route);
  const idx = rows.findIndex(r => r["駅名"] === name);
  let prev = null, next = null;
  if (idx === -1) return { prev, next };
  for (let i = idx - 1; i >= 0; i--) if (!isViaEntry(rows[i]["駅名"])) { prev = rows[i]["駅名"]; break; }
  for (let i = idx + 1; i < rows.length; i++) if (!isViaEntry(rows[i]["駅名"])) { next = rows[i]["駅名"]; break; }
  return { prev, next };
}
async function xfApi(q) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), 8000);
  try {
    const r = await fetch(XF_API + "?" + q, { signal: c.signal });
    const j = await r.json();
    return (j.response && j.response.station) || [];
  } catch (e) { return null; } finally { clearTimeout(t); }
}
let _xfMem = null;
function xfCache() {
  if (_xfMem) return _xfMem;
  try { _xfMem = JSON.parse(localStorage.getItem(XF_CACHE_KEY) || "{}") || {}; } catch (e) { _xfMem = {}; }
  return _xfMem;
}
function xfSave() { try { localStorage.setItem(XF_CACHE_KEY, JSON.stringify(_xfMem || {})); } catch (e) { /* 容量超過等は無視 */ } }
function xfGet(route, name) { // 同期で読める。無ければ undefined（先読み前・期限切れ）
  const e = xfCache()[route + "|" + name];
  return e && Date.now() - e.t < XF_TTL ? e.hits : undefined;
}
const _xfInflight = new Map();
function xfResolve(route, name) { // 取れなければ null（その時は名前一致だけにフォールバック。保存しない）
  const key = route + "|" + name;
  if (_xfInflight.has(key)) return _xfInflight.get(key);
  const p = (async () => {
    const nb = xfNeighbors(route, name);
    let pos = null;
    for (const q of xfNameVariants(name)) {
      const ents = await xfApi("method=getStations&name=" + encodeURIComponent(q));
      if (ents === null) return null; // 繋がらない
      const ok = e => (!nb.prev && !nb.next) || [e.prev, e.next].some(x => x && (xfSame(x, nb.prev) || xfSame(x, nb.next)));
      pos = ents.find(ok) || null;
      if (pos) break;
    }
    let hits = [];
    if (pos) {
      const near = await xfApi(`method=getStations&x=${encodeURIComponent(pos.x)}&y=${encodeURIComponent(pos.y)}`);
      if (near === null) return null;
      const curBase = xfBaseRoute(route), byRoute = new Map();
      near.forEach(h => {
        const dist = parseInt(String(h.distance || "0"), 10) || 0;
        if (dist > XF_MAX_M) return;
        const rows = (allstationData || []).filter(r => r["駅名"] && !isViaEntry(r["駅名"]) && xfSame(r["駅名"], h.name));
        const routes = new Set();
        rows.forEach(r => { if (isLineMatch(r["路線"], h.line)) routes.add(r["路線"]); });
        rows.forEach(r => {
          if (routes.has(r["路線"])) return;
          const n = xfNeighbors(r["路線"], r["駅名"]);
          if ((h.prev && n.prev && xfSame(n.prev, h.prev)) || (h.next && n.next && xfSame(n.next, h.next)) ||
              (h.prev && n.next && xfSame(n.next, h.prev)) || (h.next && n.prev && xfSame(n.prev, h.next))) routes.add(r["路線"]);
        });
        routes.forEach(rt => {
          if (rt === route || xfBaseRoute(rt) === curBase) return;
          const row = rows.find(r => r["路線"] === rt);
          const cur = byRoute.get(rt);
          if (!cur || dist < cur.dist) byRoute.set(rt, { route: rt, name: row["駅名"], dist, same: xfSame(row["駅名"], name) });
        });
      });
      hits = [...byRoute.values()].sort((a, b) => (b.same - a.same) || (a.dist - b.dist));
    }
    xfCache()[key] = { t: Date.now(), hits };
    xfSave();
    return hits;
  })().catch(() => null).finally(() => _xfInflight.delete(key));
  _xfInflight.set(key, p);
  return p;
}
// 保留中の次の乗車（tuts4_pending_descent）の乗車駅の乗換候補を先読みする（駅マスタが読めてから。キャッシュ済みなら何もしない）
function prefetchTransferCandidates() {
  try {
    if (!allstationData || !allstationData.length) return null;
    let next = null;
    try { next = JSON.parse(localStorage.getItem("tuts4_pending_descent") || "null"); } catch (e) { next = null; }
    if (!next || !next.route || !next.station) return null;
    if (next.username && next.username !== localStorage.getItem("username")) return null;
    if (xfGet(next.route, next.station) !== undefined) return null;
    return xfResolve(next.route, next.station);
  } catch (e) { return null; }
}

function computeTransferHint(prev, alightStation) {
  const out = { score: 0, likely: false, reasons: [] };
  try {
    if (!alightStation) return out;
    let next = null;
    try { next = JSON.parse(localStorage.getItem("tuts4_pending_descent") || "null"); } catch (e) { next = null; }
    if (!next || next.username !== prev.username || !next.station || !next.route) return out;
    const tPrev = new Date(prev.rideTime), tNext = new Date(next.rideTime);
    if (isNaN(tPrev) || isNaN(tNext) || tNext <= tPrev) return out; // 同じ乗車（手動で開いた）や古い投稿は手がかりにしない
    // 降車駅＝次の乗車駅。名前の一致に加えて、徒歩で乗り換えられる別名の駅（次の乗車駅の乗換候補）も同じ扱い。候補が取れていなければ名前一致だけ
    let walkAlias = false;
    const exactMatch = isStationNameMatch(alightStation, next.station);
    if (!exactMatch) {
      const hits = xfGet(next.route, next.station);
      walkAlias = !!hits && hits.some(h => isStationNameMatch(h.name, alightStation));
      if (!walkAlias) return out; // 次の乗車駅と別の駅で降りたなら、乗り換えとは言えない
    }
    out.score += next.route !== prev.route ? 70 : 25;
    if (exactMatch) { out.score += 30; out.reasons.push("降車駅が次の乗車駅と完全に同じ駅"); }
    out.reasons.push(next.route !== prev.route ? (walkAlias ? "次の乗車駅の乗換駅で降り、路線が違う" : "次の乗車駅で降り、路線が違う") : "次の乗車駅で降りた（同じ路線）");
    const routesHere = new Set((allstationData || []).filter(x => !isViaEntry(x["駅名"]) && isStationNameMatch(x["駅名"], alightStation)).map(x => x["路線"]));
    if (routesHere.size >= 2) { out.score += 10; out.reasons.push("他路線と接続する駅"); }
    const gapMin = (tNext - tPrev) / 60000;
    if (gapMin <= 90) { out.score += 15; out.reasons.push("乗車の間隔が短い"); }
    else if (gapMin <= 240) out.score += 5;
    else { out.score -= 40; out.reasons.push("間隔が長い"); }
    if (prev.tripId && next.tripId && prev.tripId === next.tripId) out.score += 10;
    if (prev.station && isStationNameMatch(prev.station, alightStation)) { out.score -= 30; out.reasons.push("乗車駅に戻っただけ"); }
    out.likely = out.score >= TRANSFER_GLOW_MIN;
  } catch (e) { /* 判定できなければ光らせない */ }
  return out;
}

function openDescentPopup(prev) {
  setModalTitle("降車駅の記録");

  const list = document.getElementById("historyModalList");
  const timeLabel = formatRideTimeLabel(prev.rideTime);
  const typeLabel = prev.sujitype ? `${prev.sujitype}` : "";
  const rideSummary = `${timeLabel}<br>${prev.route}<br>${prev.station || "(乗車駅不明)"} → ${typeLabel}${prev.bound}行き`;

  const chain = []; // [{ junction, nextRoute }, ...]
  let currentRoute = prev.route;
  let legRefStation = prev.station; // 今の路線に入ってきた側の基準駅（方向判定に使う）
  const circularFixedDir = isCircularRoute(prev.route) ? getCircularFixedDirection(prev.route) : null;
  let circularDir = circularFixedDir; // 片方向のみの路線は自動確定、それ以外は選択後にセット
  let mode = (isCircularRoute(prev.route) && !circularFixedDir) ? "circularDir" : "station"; // "circularDir" | "station" | "junction" | "route"
  let submitting = false;

  function breadcrumbHTML() {
    if (!chain.length) return "";
    let html = `<span>${prev.route}</span>`;
    chain.forEach(h => { html += ` → <span style="color:#888;">[${h.junction}]</span> → <span>${h.nextRoute}</span>`; });
    return `<div class="descent-breadcrumb">${html}</div>`;
  }

  function stationNamesFor(routeName) {
    const rows = (allstationData || []).filter(r => r["路線"] === routeName);
    return [...new Set(rows.map(r => r["駅名"]))];
  }

  // 駅一覧をボタン用アイテムに変換する。via_はその「位置」から直接、隣の拠点駅を割り出して
  // 使うので、同じ文字列のvia_が路線の両端にあっても（例: 東西線の中野側・西船橋側）、
  // 別々の候補としてちゃんと区別できる（indexOfによる名前検索に頼らないため）
  function buildStationItems(routeName) {
    const rawRows = (allstationData || []).filter(r => r["路線"] === routeName).map(r => r["駅名"]);
    const refRawIdx = legRefStation ? rawRows.indexOf(legRefStation) : -1;
    const circular = isCircularRoute(routeName);
    const reversed = circular ? isCircularReversed(routeName) : false;
    const seen = new Set();
    const items = [];

    rawRows.forEach((name, rawIdx) => {
      if (isViaEntry(name)) {
        const nextRoute = viaTargetRoute(name);

        let neighbor = null;
        const tryBackward = () => { for (let i = rawIdx - 1; i >= 0; i--) if (!isViaEntry(rawRows[i])) return rawRows[i]; return null; };
        const tryForward = () => { for (let i = rawIdx + 1; i < rawRows.length; i++) if (!isViaEntry(rawRows[i])) return rawRows[i]; return null; };

        if (circular && circularDir) {
          // 環状線は「基準駅がvia_より前か後ろか」という直線的な判定が通用しない
          // （ループ上ではどちら向きでもいずれ基準駅に辿り着けるため）。
          // なので、すでに選んである内回り／外回りの向きをそのまま使う
          const wantsOuter = circularDir === "外回り";
          const goForward = reversed ? !wantsOuter : wantsOuter;
          // 列車が「forward」方向に進んでいるなら、via_マーカーに来た側（直前の駅）は
          // raw位置としては「backward」側にあるので、探す順序を逆にする
          neighbor = goForward ? (tryBackward() || tryForward()) : (tryForward() || tryBackward());
        } else if (refRawIdx !== -1) {
          // 基準駅（乗車駅、または前の乗換駅）がvia_より前か後ろかを見て、
          // 同じ側にある実駅を優先して探す（分からなければ従来通り前方向を優先）
          neighbor = refRawIdx > rawIdx ? (tryForward() || tryBackward()) : (tryBackward() || tryForward());
        } else {
          neighbor = tryBackward() || tryForward();
        }
        if (!neighbor) return; // 隣の実駅が見つからない場合はスキップ

        const key = "via|" + neighbor + "|" + nextRoute;
        if (seen.has(key)) return;
        seen.add(key);
        items.push({
          label: `→ ${nextRoute}へ直通（${neighbor}）`,
          onClick: () => {
            chain.push({ junction: neighbor, nextRoute });
            currentRoute = nextRoute;
            legRefStation = neighbor;
            render();
          }
        });
      } else {
        const key = "st|" + name;
        if (seen.has(key)) return;
        seen.add(key);
        items.push({
          label: name,
          extraClass: computeTransferHint(prev, name).likely ? "descent-glow" : "", // 乗り換えっぽい駅は枠を光らせる（1.53.0）
          onClick: () => finishAndSubmit(name)
        });
      }
    });

    return items;
  }

  function render() {
    let promptText = "";
    let items = [];

    if (mode === "circularDir") {
      promptText = `↑${currentRoute}は環状線です。この乗車はどちら回りでしたか？`;
      items = [["外回り", true], ["内回り", false]].map(([label, wantOuter]) => {
        const neighbor = circularNeighborLabel(currentRoute, prev.station, wantOuter);
        return {
          label: neighbor ? `${label}（${neighbor}方面）` : label,
          onClick: () => { circularDir = label; mode = "station"; render(); }
        };
      });
    } else if (mode === "station") {
      promptText = chain.length
        ? `↑${currentRoute}のどこで降りましたか？`
        : "↑この乗車、どこで降りましたか？";
      items = buildStationItems(currentRoute);
    } else if (mode === "junction") {
      promptText = `↑${currentRoute}のどの駅で乗り換え・直通しますか？`;
      items = stationNamesFor(currentRoute)
        .filter(n => !isViaEntry(n))
        .map(n => ({
          label: n,
          onClick: () => { chain.push({ junction: n, nextRoute: null }); mode = "route"; render(); }
        }));
      items.push({
        label: "← 戻る",
        extraClass: "descent-back-btn",
        onClick: () => { mode = "station"; render(); }
      });
    } else if (mode === "route") {
      promptText = "↑次はどの路線に直通しますか？";
      const allRoutes = [...new Set((allrouteData || []).map(r => r["路線"]))].filter(Boolean).sort();
      items = allRoutes.map(n => ({
        label: n,
        onClick: () => {
          chain[chain.length - 1].nextRoute = n;
          currentRoute = n;
          legRefStation = chain[chain.length - 1].junction;
          mode = "station";
          render();
        }
      }));
      items.push({
        label: "← 戻る",
        extraClass: "descent-back-btn",
        onClick: () => { chain.pop(); mode = "junction"; render(); }
      });
    }

    const itemsHTML = items.map((it, i) =>
      `<button type="button" class="${it.extraClass || ""}" data-i="${i}">${it.label}</button>`
    ).join("");

    list.innerHTML = `
      <div class="descent-ride-summary">${rideSummary}</div>
      ${breadcrumbHTML()}
      <p class="modal-loading" style="margin-bottom:8px;">${promptText}</p>
      <div class="modal-list">${itemsHTML}</div>
      <button type="button" id="skipDescentBtn" style="background:none; color:#999; border:none; text-decoration:underline; padding:8px 0 0;">あとで答える</button>
    `;

    const buttons = list.querySelectorAll(".modal-list button");
    buttons.forEach(btn => { btn.disabled = true; });
    setTimeout(() => { if (!submitting) buttons.forEach(btn => { btn.disabled = false; }); }, 450);

    buttons.forEach((btn, i) => {
      btn.onclick = () => { if (!submitting && !btn.disabled) items[i].onClick(); };
    });

    document.getElementById("skipDescentBtn").onclick = () => closeHistoryModal();

    // 光らせた駅（乗換駅）が一覧の見えない位置にあれば、見える位置までスクロールする
    const glowBtn = list.querySelector(".modal-list button.descent-glow");
    if (glowBtn) setTimeout(() => { try { glowBtn.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) { /* ignore */ } }, 50);
  }

  function finishAndSubmit(finalStation) {
    let alightValue = finalStation;
    if (chain.length) {
      alightValue = chain.map(h => `${h.junction}@${h.nextRoute}`).join("|") + "|" + finalStation;
    }
    if (circularDir) {
      alightValue = `[環状:${circularDir}]${alightValue}`;
    }

    list.innerHTML = `
      <div class="descent-ride-summary">${rideSummary}</div>
      ${breadcrumbHTML()}
      <p class="modal-loading" style="margin-bottom:8px;">↓${finalStation}で降車として記録します</p>
      <button type="button" id="continueTripBtn">🚃 乗り継ぎ中（旅を続ける）</button>
      <button type="button" id="endTripBtn">🏁 ここで旅を終える</button>
    `;

    document.getElementById("continueTripBtn").onclick = () => {
      submitting = true;
      document.getElementById("continueTripBtn").disabled = true;
      document.getElementById("endTripBtn").disabled = true;
      document.getElementById("continueTripBtn").textContent = "送信中...";
      submitDescentValue(prev, alightValue, false);
    };
    document.getElementById("endTripBtn").onclick = () => {
      submitting = true;
      document.getElementById("continueTripBtn").disabled = true;
      document.getElementById("endTripBtn").disabled = true;
      document.getElementById("endTripBtn").textContent = "送信中...";
      submitDescentValue(prev, alightValue, true);
    };
  }

  render();
  document.getElementById("historyModalOverlay").classList.add("show");
}

let _submittingDescent = false;

// スプシ側の時刻（"yyyy-MM-dd HH:mm"）とローカルのdatetime-local由来の時刻
// （"yyyy-MM-ddTHH:mm"）は文字列表記が違うだけで同じ時刻を指していることがあるため、
// 単純な文字列一致がダメならDateとして比較する（show.htmlのtimeKeyMatchと同じ方式）
function _timeKeyMatch(a, b) {
  if (!a || !b) return false;
  if (String(a) === String(b)) return true;
  const da = new Date(a), db = new Date(b);
  return !isNaN(da) && !isNaN(db) && da.getTime() === db.getTime();
}

async function submitDescentValue(prev, alightStation, tripEnd) {
  if (_submittingDescent) return; // 連打防止
  if (!alightStation) return;

  _submittingDescent = true;

  // 旧形式：単独の「via_路線名」を直接選んだ場合は、そのままその路線へフォームをジャンプする
  // （新しい「🔀 別路線に直通する」チェーンを使った場合は、ここではジャンプしない＝連続入力を妨げない）
  const viaJump = isViaEntry(alightStation);
  const effectiveTripEnd = viaJump ? false : tripEnd;

  const payload = {
    username: prev.username,
    rideTime: prev.rideTime,
    alightStation,
    tripId: prev.tripId,
    tripEnd: effectiveTripEnd
  };

  const entryId = Date.now() + "_" + Math.random().toString(36).slice(2);
  const queue = getPendingTransfers();
  queue.push({ id: entryId, payload });
  setPendingTransfers(queue);

  // このライドの降車駅を今まさに記録したので、pending側にまだ残っていれば消しておく
  // （次の投稿時にもう一度「どこで降りましたか」と聞かれてしまうのを防ぐ）
  try {
    const pendingRaw = localStorage.getItem("tuts4_pending_descent");
    if (pendingRaw) {
      const pending = JSON.parse(pendingRaw);
      if (pending.username === prev.username && _timeKeyMatch(pending.rideTime, prev.rideTime)) {
        localStorage.removeItem("tuts4_pending_descent");
      }
    }
  } catch (e) { /* ignore */ }

  // ローカルの降車データキャッシュにもその場で反映しておく（サーバー取得を待つと、
  // その間にヘッダーの自動判定が「まだ未回答」と誤って再判定してしまうため）
  try {
    const TCACHE_KEY = "tuts4_transfers_cache_" + prev.username;
    const cached = JSON.parse(localStorage.getItem(TCACHE_KEY) || "[]");
    const idx = cached.findIndex(t => String(t["ユーザー名"]) === String(prev.username) && _timeKeyMatch(t["元の乗車時刻"], prev.rideTime));
    const newEntry = { "ユーザー名": prev.username, "元の乗車時刻": prev.rideTime, "降車駅": alightStation };
    if (idx !== -1) cached[idx] = newEntry; else cached.push(newEntry);
    localStorage.setItem(TCACHE_KEY, JSON.stringify(cached));
  } catch (e) { /* ignore */ }

  if (typeof refreshNavDescentButton === "function") refreshNavDescentButton();

  // 裏で実際に送信する（結果を待たず、1秒後にUIを先に進める）
  postToTransfersGAS(payload)
    .then(() => { setPendingTransfers(getPendingTransfers().filter(e => e.id !== entryId)); })
    .catch(e => console.error("降車駅の送信に失敗（あとで自動的に再送します）:", e));

  await new Promise(r => setTimeout(r, 1000));
  if (typeof navMaybeRefreshRideData === "function") navMaybeRefreshRideData(true);

  _submittingDescent = false;

  if (effectiveTripEnd) {
    localStorage.removeItem("tuts4_current_trip_id");
  }

  closeHistoryModal();

  if (viaJump) {
    jumpToRoute(viaTargetRoute(alightStation));
  }
}

// 直通先の路線名がわかっている場合、フォームのエリア〜路線までを自動で合わせてジャンプする
async function jumpToRoute(routeName) {
  function setAndTrigger(id, val) {
    const el = document.getElementById(id);
    if (!el || !val) return;
    el.value = val;
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }
  function wait(ms) { return new Promise(r => setTimeout(r, ms)); }

  const routeRow = (allrouteData || []).find(r => r["路線"] === routeName);
  if (!routeRow) return;
  const typeVal = routeRow["区分"];
  const companyVal = routeRow["会社"];
  const countryRow = (allCountryData || []).find(r => r["区分"] === typeVal && r["会社"] === companyVal);
  const areaVal = countryRow ? countryRow["えりあ"] : "";

  setAndTrigger("area", areaVal);
  setAndTrigger("type", typeVal);
  await wait(300);
  setAndTrigger("country", companyVal);
  await wait(300);
  setAndTrigger("route", routeName);

  window.scrollTo({ top: 0, behavior: "smooth" });
}



/* ----------------------------------------
   入力内容の下書き保存
   リロードしても入力中の内容が消えないよう、変更のたびに localStorage に保存し、
   ページを開いた時に復元する。消えるのは「クリア」ボタンを押した時と、投稿完了時のみ。
---------------------------------------- */
const DRAFT_KEY = "tuts4_form_draft";
let _restoringDraft = false; // 復元中はポップアップ等の副作用を止めるためのフラグ

function saveDraft() {
  if (_restoringDraft) return;

  const rideBlocks = [...document.querySelectorAll(".ride-block")].map(block => ({
    station: block.querySelector(".station-select")?.value || "",
    sujitype: block.querySelector(".sujitype-select")?.value || "",
    bound: block.querySelector(".bound-select")?.value || ""
  }));

  const draft = {
    area: document.getElementById("area")?.value || "",
    type: document.getElementById("type")?.value || "",
    country: document.getElementById("country")?.value || "",
    route: document.getElementById("route")?.value || "",
    model: document.getElementById("model")?.value || "",
    number: document.getElementById("number")?.value || "",
    memo: document.getElementById("memo")?.value || "",
    formCount: document.getElementById("formCount")?.value || "1",
    formPos: document.getElementById("formPos")?.value || "1",
    formCountTouched: _formCountTouched,
    departing_time: document.getElementById("departing_time")?.value || "",
    rideBlocks
  };

  localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
}

// フォーム内の変更をまとめて拾って下書き保存する（併結で増えたブロックにも自動で効く）
document.querySelector("main")?.addEventListener("change", saveDraft);
document.querySelector("main")?.addEventListener("input", saveDraft);

async function restoreDraft() {
  const raw = localStorage.getItem(DRAFT_KEY);
  if (!raw) return;

  let draft;
  try { draft = JSON.parse(raw); } catch (e) { localStorage.removeItem(DRAFT_KEY); return; }

  function setAndTrigger(id, val) {
    const el = document.getElementById(id);
    if (!el || !val) return;
    el.value = val;
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }
  function wait(ms) { return new Promise(r => setTimeout(r, ms)); }

  _restoringDraft = true;
  try {
    if (draft.departing_time) {
      const timeEl = document.getElementById("departing_time");
      if (timeEl) timeEl.value = draft.departing_time;
    }
    if (draft.memo) {
      const memoEl = document.getElementById("memo");
      if (memoEl) memoEl.value = draft.memo;
    }

    setAndTrigger("area", draft.area);
    setAndTrigger("type", draft.type);
    await wait(400);
    setAndTrigger("country", draft.country);
    await wait(400);
    setAndTrigger("route", draft.route);
    await wait(400);

    // 併結ブロックが複数あった場合は、必要な数だけ追加してから値を復元する
    if (draft.rideBlocks && draft.rideBlocks.length > 1 && typeof addCoupling === "function") {
      for (let i = 1; i < draft.rideBlocks.length; i++) addCoupling();
      await wait(200);
    }

    const stationSelects = document.querySelectorAll(".station-select");
    const sujitypeSelects = document.querySelectorAll(".sujitype-select");
    const boundSelects = document.querySelectorAll(".bound-select");

    (draft.rideBlocks || []).forEach((b, i) => {
      if (stationSelects[i] && b.station) {
        stationSelects[i].value = b.station;
        stationSelects[i].dispatchEvent(new Event("change", { bubbles: true }));
      }
      if (sujitypeSelects[i] && b.sujitype) sujitypeSelects[i].value = b.sujitype;
      if (boundSelects[i] && b.bound) boundSelects[i].value = b.bound;
    });

    await wait(300);
    setAndTrigger("model", draft.model);
    await wait(300);
    setAndTrigger("number", draft.number);
    // 連結編成数・乗車位置の復元（手で変えていた場合は、その値を維持する）
    if (draft.formCountTouched) { _formCountTouched = true; setFormCount(Number(draft.formCount) || 1, Number(draft.formPos) || 1); }
    else { syncFormCountToBlocks(); rebuildFormPos(Number(draft.formPos) || 1); }
  } finally {
    _restoringDraft = false;
  }
}

// マスタデータ（路線・車両形式）が実際に読み込まれるまで待ってから下書きを復元する
// （固定時間待ちだと、マスタデータの読み込みが増えた分、間に合わず復元に失敗することがあった）
window.addEventListener("load", () => {
  waitForMasterDataThenRestore();
});

async function waitForMasterDataThenRestore() {
  const maxWaitMs = 6000;
  const start = Date.now();
  while (
    (!allrouteData || !allrouteData.length || !allmodelData || !allmodelData.length) &&
    (Date.now() - start < maxWaitMs)
  ) {
    await new Promise(r => setTimeout(r, 150));
  }
  restoreDraft();
  if (new URLSearchParams(location.search).get("prefill") === "1") applyTrainPrefillFromMap();
}

// 走行位置MAPのアイコンから来た時：その列車の内容をフォームに入れて、車両形式の入力に進める
async function applyTrainPrefillFromMap() {
  let p = null;
  try { p = JSON.parse(localStorage.getItem("tuts4_prefill") || "null"); localStorage.removeItem("tuts4_prefill"); } catch (e) { /* ignore */ }
  if (!p || !p.route || Date.now() - (p.t || 0) > 5 * 60 * 1000) return;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const fire = (el, v) => { el.value = v; el.dispatchEvent(new Event("change", { bubbles: true })); };
  try {
    resetRideBlocksToOne();
    // プルダウンは選択肢が出そろってから1つずつ入れる（固定時間待ちだと間に合わず、エリア・区分が入らないことがあった）
    const setWhenReady = async (id, v, ms) => {
      const el = document.getElementById(id);
      if (!el || !v) return false;
      const end = Date.now() + (ms || 4000);
      while (Date.now() < end) {
        if ([...el.options].some(o => o.value === v)) { fire(el, v); return el.value === v; }
        await wait(100);
      }
      return false;
    };
    const routeRows = (allrouteData || []).filter(r => r["路線"] === p.route);
    const routeRow = routeRows.find(r => !p.company || r["会社"] === p.company) || routeRows[0];
    if (!routeRow) return;
    const typeVal = routeRow["区分"], companyVal = routeRow["会社"];
    // 同じ会社・区分が複数のエリアにまたがる場合に備えて、候補のエリアを順に試す
    const areas = [...new Set((allCountryData || []).filter(r => r["区分"] === typeVal && r["会社"] === companyVal).map(r => r["えりあ"]))];
    let ok = false;
    for (const area of areas) {
      if (!(await setWhenReady("area", area))) continue;
      if (!(await setWhenReady("type", typeVal))) continue;
      if (await setWhenReady("country", companyVal, 1500)) { ok = true; break; }
    }
    if (!ok) return;
    if (!(await setWhenReady("route", p.route))) return;
    await wait(700);
    const stSel = document.querySelector(".station-select");
    if (stSel && p.station) { fire(stSel, p.station); await wait(500); }
    const d = new Date();
    if (p.sec != null) d.setHours(Math.floor(p.sec / 3600) % 24, Math.floor((p.sec % 3600) / 60), 0, 0);
    applyHistoryCandidate({
      isDiagram: true, time: d, isExtra: !!p.isExtra, type: p.type || "", bound: p.bound || "",
      trainNumber: p.trainNumber || "",
      coupled: p.coupled && p.coupled.length >= 2 ? p.coupled : null
    });
    await wait(400);
    // 車両形式を選ぶポップ（→選ぶと車番のポップへ進む）をそのまま開く
    const btn = document.getElementById("modelTriggerBtn");
    if (btn) btn.scrollIntoView({ behavior: "smooth", block: "center" });
    if (typeof openModelPicker === "function") openModelPicker();
  } catch (e) { console.warn("走行位置からの入力に失敗:", e); }
}



/* ----------------------------------------
   投稿の一時保存＆裏送信キュー
   GASの応答が遅いことがあるので、投稿ボタンを押したら1秒だけ「送信中」にして先に進める。
   実際のスプシへの送信はローカルに一時保存したうえで裏で行い、成功したら消す。
   タブを開いた時・オンライン復帰時・定期的（30秒おき）に、残っている分を自動で再送する。
---------------------------------------- */
const PENDING_POSTS_KEY = "tuts4_pending_posts";
const PENDING_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzuhYRx9gyb5J1a-6ZuxmcCepIU1hIMnuBo58wh5CTYMWE785YAnuJY4ckm_13-ZHc7/exec";

function getPendingPosts() {
  try { return JSON.parse(localStorage.getItem(PENDING_POSTS_KEY) || "[]"); }
  catch (e) { return []; }
}
function setPendingPosts(list) {
  // 端末の保存容量(localStorage)がいっぱいだとsetItemが例外を投げる。ここで例外を出すと
  // 投稿処理そのものが途中で止まって「押しても反応しない」ことになるので握りつぶす
  // （その場合は未送信の控えが残せないだけで、送信自体は続行する）
  try {
    localStorage.setItem(PENDING_POSTS_KEY, JSON.stringify(list));
    return true;
  } catch (e) {
    console.warn("未送信キューの保存に失敗しました（保存容量がいっぱいの可能性）:", e);
    return false;
  }
}

let _flushingPendingPosts = false;
async function flushPendingPosts() {
  if (_flushingPendingPosts) return;
  _flushingPendingPosts = true;

  try {
    const queue = getPendingPosts();
    if (!queue.length) return;

    const stillPending = [];
    for (const entry of queue) {
      try {
        await fetch(PENDING_SCRIPT_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entry.payload),
        });
        // no-corsなので成功したかどうかは分からないが、ネットワーク自体が通れば送れたとみなす
      } catch (e) {
        console.error("投稿の再送信に失敗（次回また試します）:", e);
        stillPending.push(entry);
      }
    }
    setPendingPosts(stillPending);
  } finally {
    _flushingPendingPosts = false;
  }
}

window.addEventListener("load", () => setTimeout(flushPendingPosts, 1500));
window.addEventListener("online", flushPendingPosts);
setInterval(flushPendingPosts, 30000);

let _flushingPendingTransfers = false;
async function flushPendingTransfers() {
  if (_flushingPendingTransfers) return;
  _flushingPendingTransfers = true;

  try {
    const queue = getPendingTransfers();
    if (!queue.length) return;

    const stillPending = [];
    for (const entry of queue) {
      try {
        await postToTransfersGAS(entry.payload);
      } catch (e) {
        console.error("降車駅の再送信に失敗（次回また試します）:", e);
        stillPending.push(entry);
      }
    }
    setPendingTransfers(stillPending);
  } finally {
    _flushingPendingTransfers = false;
  }
}

window.addEventListener("load", () => setTimeout(flushPendingTransfers, 1500));
window.addEventListener("online", flushPendingTransfers);
setInterval(flushPendingTransfers, 30000);



/* ----------------------------------------
   「運営」アカウント専用：現在地に頼らず、エリア〜駅名を手動で選んで
   「最寄り駅から選んだ後」と同じ動作（方面→過去の乗車記録）を他の駅でもテストできるようにする
---------------------------------------- */
function openAdminStationPicker() {
  let mode = "area";
  let areaVal = "", typeVal = "", countryVal = "", routeVal = "";

  function backItem(fn) {
    return { label: "← 戻る", extraClass: "descent-back-btn", onClick: fn };
  }

  function render() {
    let title = "";
    let items = [];

    if (mode === "area") {
      title = "【運営テスト】エリアを選択";
      const areas = [...new Set((allCountryData || []).map(r => r["えりあ"]))].filter(Boolean);
      items = areas.map(a => ({ label: a, onClick: () => { areaVal = a; mode = "type"; render(); } }));
    } else if (mode === "type") {
      title = "【運営テスト】区分を選択";
      const types = [...new Set((allCountryData || [])
        .filter(r => r["えりあ"] === areaVal)
        .map(r => r["区分"]))].filter(Boolean);
      items = types.map(t => ({ label: t, onClick: () => { typeVal = t; mode = "country"; render(); } }));
      items.push(backItem(() => { mode = "area"; render(); }));
    } else if (mode === "country") {
      title = "【運営テスト】会社を選択";
      const companies = [...new Set((allCountryData || [])
        .filter(r => r["えりあ"] === areaVal && r["区分"] === typeVal)
        .map(r => r["会社"]))].filter(Boolean);
      items = companies.map(c => ({ label: c, onClick: () => { countryVal = c; mode = "route"; render(); } }));
      items.push(backItem(() => { mode = "type"; render(); }));
    } else if (mode === "route") {
      title = "【運営テスト】路線を選択";
      const routes = [...new Set((allrouteData || [])
        .filter(r => r["区分"] === typeVal && r["会社"] === countryVal)
        .map(r => r["路線"]))].filter(Boolean);
      items = routes.map(r => ({ label: r, onClick: () => { routeVal = r; mode = "station"; render(); } }));
      items.push(backItem(() => { mode = "country"; render(); }));
    } else if (mode === "station") {
      title = "【運営テスト】駅名を選択";
      const stations = [...new Set((allstationData || [])
        .filter(r => r["路線"] === routeVal)
        .map(r => r["駅名"]))].filter(n => !isViaEntry(n));
      items = stations.map(s => ({ label: s, onClick: () => applyAdminStation(areaVal, typeVal, countryVal, routeVal, s) }));
      items.push(backItem(() => { mode = "route"; render(); }));
    }

    setModalTitle(title);
    const list = document.getElementById("historyModalList");
    list.innerHTML = `<div class="modal-list">${items.map((it, i) => `<button type="button" class="${it.extraClass || ""}" data-i="${i}">${it.label}</button>`).join("")}</div>`;

    list.querySelectorAll(".modal-list button").forEach((btn, i) => {
      btn.onclick = () => items[i].onClick();
    });

    document.getElementById("historyModalOverlay").classList.add("show");
  }

  const _glowSig = () => { try { return buildStationItems(currentRoute).filter(it => it.extraClass).map(it => it.label).join("|"); } catch (e) { return ""; } };
  const _glowBefore = _glowSig();
  render();
  // 乗換候補の先読みがまだ終わっていなければ、終わった時に光る駅が変わる場合だけ、駅選択の一覧を描き直す
  const _xfPending = prefetchTransferCandidates();
  if (_xfPending) _xfPending.then(() => { if (mode === "station" && _glowSig() !== _glowBefore) render(); });
}

async function applyAdminStation(areaVal, typeVal, countryVal, routeVal, stationVal) {
  function setAndTrigger(id, val) {
    const el = document.getElementById(id);
    if (!el || !val) return;
    el.value = val;
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }
  function setAndTriggerFirst(selector, val) {
    const el = document.querySelector(selector);
    if (!el || !val) return;
    el.value = val;
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }
  function wait(ms) { return new Promise(r => setTimeout(r, ms)); }

  if (typeof prefetchDiagramDataForRoute === "function") prefetchDiagramDataForRoute(countryVal, routeVal);

  setAndTrigger("area", areaVal);
  setAndTrigger("type", typeVal);
  await wait(300);
  setAndTrigger("country", countryVal);
  await wait(300);
  setAndTrigger("route", routeVal);
  await wait(300);
  setAndTriggerFirst(".station-select", stationVal);

  // 「最寄り駅から選択」経由の時と同じく、続けて方面・履歴ポップアップを開く
  startStationPopupFlow();
}


/* ----------------------------------------
   車両検索：入力した車番（各号車のいずれか）を含む編成を、今選んでいる路線に
   走ってる車両形式に絞って検索し、一覧表示する
---------------------------------------- */
function updateNumberTriggerLabel() {
  const btn = document.getElementById("numberTriggerBtn");
  if (!btn) return;
  const val = document.getElementById("number").value;
  btn.textContent = val ? formatFormationLabel(val) : "選択してください";
  btn.classList.toggle("placeholder", !val);
}
document.getElementById("number")?.addEventListener("change", updateNumberTriggerLabel);

function updateModelTriggerLabel() {
  const btn = document.getElementById("modelTriggerBtn");
  if (!btn) return;
  const val = document.getElementById("model").value;
  btn.textContent = val || "選択してください";
  btn.classList.toggle("placeholder", !val);
}
document.getElementById("model")?.addEventListener("change", updateModelTriggerLabel);

function openModelPicker() {
  const routeVal = document.getElementById("route").value;
  if (!routeVal) {
    alert("先に路線を選んでください");
    return;
  }
  // 会社共通の列車（model シートの A列に会社名を入れた行）を出すための会社名
  const companyVal = document.getElementById("country")?.value || "";

  setModalTitle("車両形式を選択");
  const list = document.getElementById("historyModalList");

  const routeModels = [...new Set((allmodelData || []).filter(r => r["路線"] === routeVal).map(r => r["車両形式"]))].filter(Boolean);
  const companyModels = companyVal
    ? [...new Set((allmodelData || []).filter(r => r["路線"] === companyVal).map(r => r["車両形式"]))].filter(Boolean)
    : [];

  // 形式カード1枚分（「その他列車」「← 路線の形式に戻る」も各形式と同じ見た目）
  const cardHtml = (label, imgSrc) => `
        <div class="car-search-result">
          <div class="csr-main">
            <img class="csr-icon" src="${imgSrc}" loading="lazy"
                 onerror="this.onerror=null;this.src='${FALLBACK_TRAIN_IMAGE}';">
            <div class="csr-info">
              <div class="csr-header"><span>${label}</span></div>
            </div>
          </div>
        </div>
      `;

  function pickModel(m) {
    const modelSelect = document.getElementById("model");
    // 会社共通の形式は裏の select に無いことがあるので、無ければ追加してから選ぶ
    if (![...modelSelect.options].some(o => o.value === m)) {
      const opt = document.createElement("option");
      opt.value = m;
      opt.textContent = m;
      modelSelect.appendChild(opt);
    }
    modelSelect.value = m;
    modelSelect.dispatchEvent(new Event("change", { bubbles: true }));
    closeHistoryModal();
  }

  // 路線の形式一覧（一番上に「その他列車」）
  function renderRouteList() {
    const body = routeModels.length
      ? routeModels.map(m => cardHtml(m, resolveTrainImage({ 車両形式: m }, routeVal))).join("")
      : '<p class="modal-loading">この路線の車両形式データがありません</p>';
    list.innerHTML = cardHtml("その他列車", FALLBACK_TRAIN_IMAGE) + body;
    const cards = list.querySelectorAll(".car-search-result");
    cards[0].onclick = renderCompanyList; // 一番上の「その他列車」
    routeModels.forEach((m, i) => { cards[i + 1].onclick = () => pickModel(m); });
  }

  // 会社共通の形式一覧（一番上に「← 路線の形式に戻る」）
  function renderCompanyList() {
    const body = companyModels.length
      ? companyModels.map(m => cardHtml(m, resolveTrainImage({ 車両形式: m }, routeVal))).join("")
      : '<p class="modal-loading">この会社のその他列車はまだ登録されていません</p>';
    list.innerHTML = cardHtml("← 路線の形式に戻る", FALLBACK_TRAIN_IMAGE) + body;
    const cards = list.querySelectorAll(".car-search-result");
    cards[0].onclick = renderRouteList;
    companyModels.forEach((m, i) => { cards[i + 1].onclick = () => pickModel(m); });
  }

  renderRouteList();

  document.getElementById("historyModalOverlay").classList.add("show");
}

// number シートの車番が "*" で囲まれている（例: ***32651***）ものは「注目の編成」として
// 一覧の先頭に来るようにソートする
// number シートの車番が "****7連****" のように"*"で囲まれている行は、実際の編成ではなく
// 「ここから次の見出しまでは7連グループ」というグループ見出し行として扱う
function formationGroupHeaderLabel(raw) {
  const m = String(raw || "").trim().match(/^\*+(.+?)\*+$/);
  return m ? m[1].trim() : null;
}

// 指定した車両形式の number シート行を、見出し行を区切りにしてグループ分けする
// （見出し行自体は編成としては返さない。見出しが無い状態の行は label:null のグループに入る）
function parseFormationGroups(modelVal) {
  const rows = (allnumberData || []).filter(r => r["車両形式"] === modelVal);
  const groups = [];
  let current = { label: null, formations: [] };

  rows.forEach(r => {
    const headerLabel = formationGroupHeaderLabel(r["車番"]);
    if (headerLabel !== null) {
      if (current.formations.length) groups.push(current);
      current = { label: headerLabel, formations: [] };
    } else {
      current.formations.push(r);
    }
  });
  if (current.formations.length) groups.push(current);

  return groups;
}

function openFormationPicker() {
  const modelVal = document.getElementById("model").value;
  const routeVal = document.getElementById("route").value;
  if (!modelVal) {
    alert("先に車両形式を選んでください");
    return;
  }

  setModalTitle(`${modelVal} の編成を選択`);
  const list = document.getElementById("historyModalList");

  const groups = parseFormationGroups(modelVal);
  const allFormations = groups.flatMap(g => g.formations);
  const namedGroups = groups.filter(g => g.label); // ドロップダウンに出すのは見出し付きグループのみ

  list.innerHTML = `
    ${namedGroups.length ? `
      <select id="formationFilterSelect" class="formation-filter-select">
        <option value="all">すべて表示</option>
        ${namedGroups.map(g => `<option value="${g.label}">${g.label}</option>`).join("")}
      </select>
    ` : ""}
    <div id="formationResultsArea"></div>
  `;

  function render(filterLabel) {
    const formations = (filterLabel && filterLabel !== "all")
      ? (namedGroups.find(g => g.label === filterLabel)?.formations || [])
      : allFormations;

    const area = document.getElementById("formationResultsArea");

    if (!formations.length) {
      area.innerHTML = '<p class="modal-loading">該当する編成がありません</p>';
      return;
    }

    area.innerHTML = formations.map((r, i) => `
        <div class="car-search-result" data-i="${i}">
          <div class="csr-main">
            <img class="csr-icon" src="${resolveTrainImage(r, routeVal)}" loading="lazy"
                 onerror="this.onerror=null;this.src='${FALLBACK_TRAIN_IMAGE}';">
            <div class="csr-info">
              <div class="csr-header"><span>${formatFormationLabel(r["車番"])}</span></div>
              ${noteBadgeHtml(r)}
            </div>
          </div>
        </div>
      `).join("");

    area.querySelectorAll(".car-search-result").forEach((el, i) => {
      el.onclick = () => {
        const chosen = formations[i];
        const numberSelect = document.getElementById("number");
        numberSelect.value = cleanFormationNumber(chosen["車番"]);
        numberSelect.dispatchEvent(new Event("change", { bubbles: true }));
        closeHistoryModal();
      };
    });
  }

  function scrollToTop() {
    const listEl = document.getElementById("historyModalList");
    if (listEl) listEl.scrollTop = 0;
    const panelEl = document.querySelector(".modal-panel");
    if (panelEl) panelEl.scrollTop = 0;
  }

  if (namedGroups.length) {
    document.getElementById("formationFilterSelect").onchange = e => { render(e.target.value); scrollToTop(); };
  }
  render("all");
  scrollToTop();

  document.getElementById("historyModalOverlay").classList.add("show");
}

function openCarSearchPopup() {
  setModalTitle("🔍 車両検索");
  const list = document.getElementById("historyModalList");

  list.innerHTML = `
    <input type="text" id="carSearchInput" placeholder="車番を入力（部分一致）"
      style="width:100%; padding:9px; border-radius:8px; border:1px solid #ccc; margin-bottom:10px; box-sizing:border-box;">
    <button type="button" id="carSearchGoBtn" style="width:100%; margin-bottom:12px;">検索</button>
    <div id="carSearchResults"></div>
  `;

  document.getElementById("carSearchGoBtn").onclick = runCarSearch;
  document.getElementById("carSearchInput").addEventListener("keydown", e => {
    if (e.key === "Enter") runCarSearch();
  });

  document.getElementById("historyModalOverlay").classList.add("show");
  setTimeout(() => document.getElementById("carSearchInput")?.focus(), 100);
}

function cleanFormationNumber(num) {
  return String(num || "").trim().replace(/\*/g, "");
}

function noteBadgeHtml(r) {
  const note = String((r && r["備考"]) || "").trim();
  if (!note) return "";
  return note.split(",").map(s => s.trim()).filter(Boolean)
    .map(s => `<span class="csr-note-badge">${s}</span>`).join("");
}

function formatFormationLabel(num) {
  const s = cleanFormationNumber(num);
  if (!s) return s;
  if (s.includes("編成") || /F$/i.test(s)) return s; // 既に「F」や「編成」で終わってるなら重複させない
  return `${s}編成`;
}

// 画像が無い時に表示するフォールバック画像
const FALLBACK_TRAIN_IMAGE = "https://img.elesite-next.com/hatena.webp";

// Google Driveの共有リンク（.../file/d/【ID】/view?... など）を、<img>で直接表示できる
// サムネイルURLに変換する。既に直リンクや通常のhttp(s)画像URLならそのまま返す
function toDisplayableImageUrl(url) {
  const s = String(url || "").trim();
  if (!s) return "";
  // https://drive.google.com/file/d/【ID】/view?usp=sharing 形式
  let m = s.match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if (m) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w300`;
  // https://drive.google.com/open?id=【ID】 や ...?id=【ID】 形式
  m = s.match(/[?&]id=([^&]+)/);
  if (m && s.includes("drive.google.com")) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w300`;
  return s; // それ以外のURLはそのまま
}

// 編成の画像URLを決める（優先順位：①その編成専用 ②形式の基本 ③フォールバック）
function resolveTrainImage(numberRow, routeVal) {
  if (numberRow) {
    const own = toDisplayableImageUrl(numberRow["画像URL"]);
    if (own) return own;

    // 直通等で同じ車両形式が複数路線の行にまたがっていることがあるため、
    // まず「今選んでいる路線」の行を優先してチェックし、無ければ他のどの行でもいいので探す
    const modelRows = (allmodelData || []).filter(r => r["車両形式"] === numberRow["車両形式"]);
    if (routeVal) {
      const preferred = modelRows.find(r => r["路線"] === routeVal);
      if (preferred) {
        const preferredImg = toDisplayableImageUrl(preferred["画像URL"]);
        if (preferredImg) return preferredImg;
      }
    }
    for (const row of modelRows) {
      const modelImg = toDisplayableImageUrl(row["画像URL"]);
      if (modelImg) return modelImg;
    }
  }
  return FALLBACK_TRAIN_IMAGE;
}

function getCarNumbers(r) {
  const carKeys = Object.keys(r)
    .filter(k => /号車$/.test(k))
    .sort((a, b) => (parseInt(a) || 0) - (parseInt(b) || 0));
  const cars = carKeys.map(k => String(r[k] || "").trim()).filter(Boolean);
  return cars.length ? cars : [String(r["車番"] || "").trim()].filter(Boolean);
}

function runCarSearch() {
  const query = document.getElementById("carSearchInput").value.trim();
  const resultsDiv = document.getElementById("carSearchResults");
  const routeVal = document.getElementById("route").value;

  if (!query) {
    resultsDiv.innerHTML = '<p class="modal-loading">車番を入力してください</p>';
    return;
  }

  // 今選んでいる路線で使われている車両形式に絞る
  const modelsOnRoute = new Set((allmodelData || []).filter(r => r["路線"] === routeVal).map(r => r["車両形式"]));

  const matches = (allnumberData || []).filter(r => {
    if (formationGroupHeaderLabel(r["車番"]) !== null) return false; // グループ見出し行は除外
    if (routeVal && !modelsOnRoute.has(r["車両形式"])) return false;
    const cars = getCarNumbers(r);
    return cars.some(c => c.includes(query));
  });

  if (!matches.length) {
    resultsDiv.innerHTML = '<p class="modal-loading">見つかりませんでした</p>';
    return;
  }

  resultsDiv.innerHTML = matches.map((r, i) => {
    const cars = getCarNumbers(r);
    const chips = cars.map(c => `<span class="csr-car${c.includes(query) ? " highlight" : ""}">${c}</span>`).join("");
    return `
      <div class="car-search-result" data-i="${i}">
        <div class="csr-main">
          <img class="csr-icon" src="${resolveTrainImage(r, routeVal)}" loading="lazy"
               onerror="this.onerror=null;this.src='${FALLBACK_TRAIN_IMAGE}';">
          <div class="csr-info">
            <div class="csr-header">
              <span>${r["車両形式"]}</span>
              <span class="csr-number">${formatFormationLabel(r["車番"])}</span>
            </div>
            ${noteBadgeHtml(r)}
            <div class="csr-cars">${chips}</div>
          </div>
        </div>
      </div>
    `;
  }).join("");

  resultsDiv.querySelectorAll(".car-search-result").forEach((el, i) => {
    el.onclick = () => {
      const chosen = matches[i];
      const modelSelect = document.getElementById("model");
      modelSelect.value = chosen["車両形式"];
      modelSelect.dispatchEvent(new Event("change", { bubbles: true }));
      setTimeout(() => {
        const numberSelect = document.getElementById("number");
        numberSelect.value = cleanFormationNumber(chosen["車番"]);
        numberSelect.dispatchEvent(new Event("change", { bubbles: true }));
      }, 300);
      closeHistoryModal();
    };
  });
}


