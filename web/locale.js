const locales={zh:'简体中文',tw:'繁體中文',en:'English',ja:'日本語',de:'Deutsch'};
const baseURL='https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/';
const localeCodes={zh:'zh-CN',tw:'zh-TW',en:'en',ja:'ja',de:'de'};
const tradMap={"与":"與","专":"專","两":"兩","个":"個","临":"臨","为":"為","义":"義","仅":"僅","从":"從","价":"價","众":"眾","会":"會","传":"傳","体":"體","侧":"側","内":"內","写":"寫","决":"決","减":"減","几":"幾","击":"擊","删":"刪","别":"別","务":"務","动":"動","区":"區","单":"單","压":"壓","双":"雙","发":"發","变":"變","叠":"疊","号":"號","吗":"嗎","听":"聽","围":"圍","图":"圖","场":"場","块":"塊","声":"聲","处":"處","备":"備","够":"夠","头":"頭","夹":"夾","实":"實","宽":"寬","宾":"賓","对":"對","导":"導","层":"層","带":"帶","帧":"幀","应":"應","开":"開","异":"異","张":"張","当":"當","录":"錄","径":"徑","总":"總","担":"擔","择":"擇","损":"損","换":"換","据":"據","数":"數","断":"斷","无":"無","时":"時","显":"顯","机":"機","条":"條","来":"來","标":"標","样":"樣","检":"檢","横":"橫","欢":"歡","残":"殘","没":"沒","测":"測","浏":"瀏","满":"滿","点":"點","独":"獨","现":"現","着":"著","码":"碼","确":"確","离":"離","种":"種","称":"稱","竖":"豎","笔":"筆","签":"簽","简":"簡","紧":"緊","级":"級","纵":"縱","纸":"紙","纹":"紋","纺":"紡","线":"線","组":"組","织":"織","绍":"紹","经":"經","结":"結","给":"給","统":"統","绣":"繡","继":"繼","续":"續","绷":"繃","编":"編","缘":"緣","缩":"縮","网":"網","罗":"羅","节":"節","芸":"蕓","苏":"蘇","获":"獲","装":"裝","视":"視","览":"覽","计":"計","订":"訂","认":"認","议":"議","记":"記","设":"設","证":"證","识":"識","试":"試","语":"語","误":"誤","说":"說","请":"請","调":"調","谱":"譜","负":"負","贴":"貼","资":"資","轨":"軌","转":"轉","软":"軟","轴":"軸","载":"載","较":"較","辑":"輯","输":"輸","边":"邊","迁":"遷","过":"過","还":"還","这":"這","远":"遠","连":"連","适":"適","选":"選","递":"遞","遗":"遺","邻":"鄰","针":"針","链":"鏈","错":"錯","长":"長","闭":"閉","问":"問","间":"間","际":"際","陈":"陳","随":"隨","页":"頁","项":"項","顺":"順","须":"須","预":"預","频":"頻","题":"題","额":"額","后":"後","余":"餘","复":"複","制":"製","准":"準","松":"鬆"};
globalThis.trad=s=>s.replace(/现/g,"現").replace(/夹/g,"夾").replace(/径/g,"徑").replace(/候选/g,"候選").replace(/报/g,"報").replace(/写/g,"寫").replace(/区/g,"區").replace(/导/g,"導").replace(/录/g,"錄").replace(/并针/g,"併針").replace(/并成/g,"併成").replace(/要并/g,"要併").replace(/匀/g,"勻").replace(/侧/g,"側").replace(/两/g,"兩").replace(/骤/g,"驟").replace(/进/g,"進").replace(/总/g,"總").replace(/从/g,"從").replace(/样/g,"樣").replace(/书/g,"書").replace(/签/g,"籤").replace(/听/g,"聽").replace(/标/g,"標").replace(/关/g,"關").replace(/闭/g,"閉").replace(/单/g,"單").replace(/机/g,"機").replace(/没/g,"沒").replace(/转/g,"轉").replace(/试/g,"試").replace(/组/g,"組").replace(/类/g,"類").replace(/资/g,"資").replace(/码/g,"碼").replace(/录/g,"錄").replace(/记/g,"記").replace(/声/g,"聲").replace(/采样/g,"取樣").replace(/专辑/g,"專輯").replace(/张/g,"張").replace(/读/g,"讀").replace(/头/g,"頭").replace(/标/g,"標").replace(/变/g,"變").replace(/轨/g,"軌").replace(/顺/g,"順").replace(/验/g,"驗").replace(/证/g,"證").replace(/仅/g,"僅").replace(/较/g,"較").replace(/无/g,"無").replace(/织/g,"織").replace(/检/g,"檢").replace(/满/g,"滿").replace(/条/g,"條").replace(/销/g,"銷").replace(/这/g,"這").replace(/终/g,"終").replace(/内/g,"內").replace(/会/g,"會").replace(/来/g,"來").replace(/号/g,"號").replace(/个/g,"個").replace(/点/g,"點").replace(/当/g,"當").replace(/于/g,"於").replace(/铺/g,"鋪").replace(/压/g,"壓").replace(/宽/g,"寬").replace(/文件夹/g,'資料夾').replace(/文件/g,'檔案').replace(/信息/g,'資訊').replace(/软件/g,'軟體').replace(/数据/g,'資料').replace(/视频/g,'影片').replace(/音频/g,'音訊').replace(/打印/g,'列印').replace(/默认/g,'預設').replace(/链接/g,'連結').replace(/下载/g,'下載').replace(/保存/g,'儲存').replace(/粘贴/g,'貼上').replace(/复制/g,'複製').replace(/搜索/g,'搜尋').replace(/厘米/g,'公分').replace(/英寸/g,'英吋').replace(/重复/g,'重複').replace(/标题/g,'標題').replace(/处理/g,'處理').replace(/标签/g,'標籤').replace(/输入/g,'輸入').replace(/后/g,'後').replace(/里/g,'裡').replace(/[一-鿿]/g,c=>tradMap[c]||c);
function initialLanguage(){
 const requested=new URLSearchParams(location.search).get('lang');
 if(Object.hasOwn(locales,requested))return requested;
 try{let saved=localStorage.getItem('tool-lang');if(Object.hasOwn(locales,saved))return saved}catch{}
 for(let l of navigator.languages||[navigator.language]){
  if(/^zh-(tw|hant|hk|mo)/i.test(l))return 'tw';
  let code=l.split('-')[0];if(Object.hasOwn(locales,code))return code
 }
 return 'en'
}
globalThis.L=initialLanguage();
const T=(zh,en,ja,de)=>({zh,en,ja,de,tw:trad(zh)})[L];
const words={
brand:['随手工具箱','Pocket Tools','お手軽ツール','Werkzeugkiste'],
private:['文件只在此浏览器中处理，不会上传。','Your files stay in this browser. Nothing is uploaded.','ファイルはブラウザ内だけで処理されます。','Alle Dateien bleiben im Browser. Kein Upload.'],
project:['开源项目','Source code','ソースコード','Quellcode'],
heading:['今天想解决什么问题？','What would you like to do?','何をしたいですか？','Was möchtest du erledigen?'],
lead:['搜用途、文件格式或工具编号，点开就能试。','Search by task, file type or tool number. Try a sample instantly.','目的・ファイル形式・番号で検索。すぐに例を試せます。','Suche nach Aufgabe, Dateityp oder Nummer und probiere ein Beispiel aus.'],
search:['搜索工具，例如「字幕」或 CSV','Search tools, e.g. CSV','検索（例：編み物、CSV）','Werkzeug suchen, z. B. CSV'],
all:['全部','All','すべて','Alle'],
audio:['音频整理','Audio','音声','Audio'],
craft:['手工计算','Crafts','手芸','Handarbeit'],
data:['文件检查','Files','ファイル','Dateien'],
open:['打开工具','Open tool','開く','Öffnen'],
none:['未找到，显示全部工具','No match. Show all tools','見つかりません。すべて表示','Keine Treffer. Alle anzeigen'],
copied:['已复制，可以粘贴了','Copied to clipboard','コピーしました','Kopiert'],
copyAsk:['请选中后复制','Select and copy','選択してコピー','Markieren und kopieren'],
back:['全部工具','All tools','ツール一覧','Alle Werkzeuge'],
inputs:['填写资料','Your input','入力','Eingabe'],
example:['载入示例','Try example','入力例を試す','Beispiel laden'],
sample:['正在展示示例','Sample data','入力例を表示中','Beispieldaten'],
start:['用自己的数据','Start fresh','自分のデータを使う','Eigene Daten eingeben'],
result:['结果','Result','結果','Ergebnis'],
wait:['填好必填项，结果会自动显示。','Fill in the required fields to see your result.','必須項目を入力すると結果が表示されます。','Fülle die Pflichtfelder aus. Das Ergebnis erscheint automatisch.'],
error:['请检查输入','Check your entries','入力を確認してください','Eingaben prüfen'],
replace:['用示例替换当前输入？','Replace your input with the example?','入力を例で置き換えますか？','Eingaben durch das Beispiel ersetzen?'],
file:['选择文件，或拖到这里','Choose or drop a file','ファイルを選択・ドロップ','Datei auswählen oder hier ablegen'],
change:['更换','Change','変更','Ändern'],
size:['文件超过 5 MB，请只粘贴需要的部分。','Over 5 MB. Paste only the part you need.','5 MB を超えています。必要な部分を貼り付けてください。','Über 5 MB. Füge nur den benötigten Teil ein.'],
encoding:['请另存为 UTF-8 文本，或直接粘贴文字。','Save as UTF-8 or paste the text.','UTF-8 で保存するか、テキストを貼り付けてください。','Als UTF-8 speichern oder Text einfügen.'],
preview:['示例结果','Example result','結果の例','Beispielergebnis'],
your:['你的结果','Your result','計算・処理結果','Dein Ergebnis'],
limit:['仅预览前 300 行，下载可获取完整结果。','Showing 300 rows. Download for all rows.','先頭300行のみ表示。全件はダウンロードできます。','Vorschau der ersten 300 Zeilen. Der Download enthält alle Zeilen.'],
sheet:['下载可打印校对表','Save printable sheet','印刷用シートを保存','Prüfbogen speichern'],
labels:['下载标签文件','Save labels','ラベルを保存','Textmarken speichern'],
save:['保存结果','Save result','結果を保存','Ergebnis speichern'],
copy:['复制文字','Copy text','テキストをコピー','Text kopieren'],
next:['直接生成校对表','Make a review sheet','校正シートを作る','Prüfbogen erstellen'],
notes:['只有时间和标题？先生成标签','Only have notes? Create labels','メモからラベルを作る','Nur Notizen? Textmarken erstellen'],
share:['分享','Share','共有','Teilen'],
offline:['只下载这个工具','Download this tool','このツールだけ保存','Einzeldownload'],
extra:['更多选项','More options','詳細設定','Weitere Optionen'],
add:['再加一个','Add another','追加','Hinzufügen'],
remove:['删除此项','Remove','削除','Entfernen'],
time:['时间','Time','時刻','Zeit'],
title:['章节标题','Chapter title','章タイトル','Kapiteltitel'],
count:['条数','Quantity','本数','Anzahl'],
length:['长度（英寸）','Length (in)','長さ（インチ）','Länge (Zoll)'],
paste:['粘贴笔记或选择文件','Paste notes or open a file','貼り付け・ファイルを開く','Text einfügen oder Datei öffnen'],
rows:['逐行填写','Enter one at a time','1行ずつ入力','Einzeln eingeben'],
rowhint:['每行填一项，用加号添加。','Enter one value per row. Use + to add more.','1行に1件入力し、＋で追加します。','Ein Wert pro Zeile. Mit + weitere hinzufügen.'],
empty:['请填写','Please enter','入力してください','Bitte ausfüllen'],
lang:['语言','Language','言語','Sprache'],
downloadHelp:['解压后双击 index.html，断网也能使用。','Unzip and open index.html to use offline.','解凍後、index.html を開くとオフラインで使えます。','ZIP entpacken und index.html offline öffnen.'],
optional:['可选','Optional','任意','Optional']
};
const w=k=>T(...words[k]);
const entries={
27:['Check relocated family photos|Compare a tree with selected files by old folder and spot missing or ambiguous names.|Check attachments','家系図の写真の移動先を確認|元のフォルダーごとに選択漏れや同名のファイルを確認します。|添付ファイルを確認','Verschobene Familienfotos prüfen|Fehlende und mehrdeutige Dateinamen nach ursprünglichem Ordner finden.|Anhänge prüfen','GEDCOM Gramps media missing paths genealogy NAS lost links 家谱 照片 丢失 路径 附件 遺失 家系図 Stammbaum Bilder'],
6:['Decrease evenly across a row|Enter the starting count and how many stitches to remove for step-by-step instructions.|Show decreases','一段で均等に減らし目するには？|元の目数と減らす目数から、まとめる位置を順に表示します。|手順を見る','Maschen gleichmäßig abnehmen|Ausgangszahl und Anzahl der Abnahmen eingeben und der Reihe Schritt für Schritt folgen.|Schritte anzeigen','knitting k2tog ssk space decreases edge stitches 减针 并针 減針 併針 棒针 編み物 減目 Stricken Randmaschen'],
14:['Audiobook bookmarks|Mark stories as you listen and jump back by time.|Sort bookmarks','オーディオブックのしおり|音声を聴きながら印を付け、時刻で戻れます。|しおりを整理','Hörbuch-Lesezeichen|Beim Hören Geschichten markieren und per Zeitangabe zurückspringen.|Lesezeichen sortieren','MP3 chapters stories bookmark 书签 有聲書 章节 章節 朗読 Kapitel Hörspiel'],
24:['Repeated family tree events|Find matching dates and places within one person’s records.|Check events','家系図の重複イベント|同じ人物の記録で日付と場所が一致する出来事を探します。|重複を確認','Doppelte Ereignisse im Stammbaum|Pro Person Einträge mit gleichem Datum und Ort finden.|Ereignisse prüfen','GEDCOM Gramps genealogy duplicate birth death family tree 家谱 族譜 家系図 Geburt Tod'],
15:['FLAC channel check|Compare tracks with the original album for changes in channels, sample rate or bit depth.|Check tracks','FLAC分割後の確認|元のアルバムと各曲のチャンネル数、周波数、ビット深度を比較。|曲を確認','FLAC-Kanäle prüfen|Kanalzahl, Abtastrate und Bittiefe mit dem Originalalbum vergleichen.|Titel prüfen','5.1 surround stereo Audacity downmix 分轨 混音 環繞聲 多声道 サラウンド Mehrkanal'],
10:['Knitting repeat counter|Tap after each row and pause at your chosen checkpoint.|Show current row','編み物の段数カウンター|1段ごとにタップし、指定の段で条件を確認します。|現在の段を表示','Reihenzähler für Strickrapporte|Nach jeder Reihe tippen und an der gewählten Reihe die Anleitung prüfen.|Aktuelle Reihe anzeigen','German short rows knitting repeat checkpoint 引返 德式 短行 計數 棒针 棒針 引き返し編み verkürzte Reihen'],
7:['Quilt backing and batting sizes|Enter the top size and extra per edge for each layer.|Calculate cuts','裏布とキルト芯の裁ち寸法|トップの寸法と各辺の余白から2枚のサイズを計算します。|寸法を計算','Zuschnitt für Quiltrückseite und Vlies|Maße des Tops und Zugabe je Seite für beide Lagen eingeben.|Zuschnitt berechnen','quilting wadding longarm patchwork 背布 裏布 鋪棉 拼布 被子 パッチワーク Steppdecke'],
20:['Pair JPEG picks with RAWs|Find missing files, duplicate names and rating differences.|Check pairs','JPEG と RAW の照合|対応漏れ、同名ファイル、評価の違いを確認します。|照合する','JPEG-Auswahl mit RAWs abgleichen|Fehlende Dateien, doppelte Namen und Bewertungsunterschiede finden.|Abgleichen','Lightroom photography JPG JPEG RAW ARW NEF CR3 DNG culling 选片 配对 评分 攝影 写真 Fotos'],
19:['Audit photo exports|Check ExifTool reports for location, serial numbers or custom tags.|Check report','写真の書き出しを確認|ExifTool レポートで位置情報や指定タグを確認します。|確認する','Fotoexport prüfen|ExifTool-Berichte auf Standort, Seriennummern und eigene Tags prüfen.|Bericht prüfen','Lightroom photography GPS EXIF JSON metadata 元数据 相片 照片 攝影 隐私 定位'],
4:['Check sleeve pickups|Compare the next stitch count with and without decreases.|Compare counts','袖の拾い目を確認|減らす場合と減らさない場合の目数を比較します。|目数を比較','Ärmelmaschen prüfen|Vergleiche die Maschenzahl mit und ohne Abnahmen.|Vergleichen','sleeve pickup armhole deficit knitting stitches 袖窿 挑针 編み物 Stricken'],
5:['Plan a V-neck|Compare right-side and both-face decreases by row.|Compare plans','Vネックの開始段|表だけと表裏両方の減目を比較します。|比較する','V-Ausschnitt planen|Abnahmen in Hinreihen oder beidseitig vergleichen.|Pläne vergleichen','V neck knitting sweater neckline 领口 分领 減針 編み物 Stricken'],
23:['Repeated media links|Find repeated links within a single GEDCOM entry.|Check links','家系図の重複添付|同じ項目内の重複したメディア参照を探します。|参照を確認','Doppelte Medienverweise|Mehrfache Anhänge im selben GEDCOM-Eintrag finden.|Verweise prüfen','media links genealogy duplicate 家谱 附件 照片 GEDCOM FTM OBJE'],
11:['Audio labels|Turn chapter times and titles into an Audacity label file.|Create labels','音声の章ラベルを作る|時刻とタイトルから Audacity 用のラベルを作成します。|ラベルを作る','Kapitelmarken erstellen|Aus Zeiten und Titeln Textmarken für Audacity erstellen.|Textmarken erstellen','label clock podcast chapters 字幕 播客 章节 时间轴 音轨 音声 播客剪辑 時間軸 ポッドキャスト Kapitelliste TXT TSV CSV'],
12:['Split transcript review|Divide a transcript into printable sections for your team.|Create sheet','文字起こしの校正を分担|文字量で分けた時刻付きの校正シートを作ります。|校正シートを作る','Transkript aufteilen|Verteile Text nach Länge auf druckbare Prüfbögen.|Prüfbogen erstellen','review sheet transcript audacity 校对 分组 文字起こし 校對 Korrektur TXT HTML'],
13:['Extract CUE tracks|Create Audacity labels from one album cue sheet.|Extract tracks','CUE から曲を抽出|アルバムの曲の開始時刻をラベルに変換します。|曲を抽出','CUE-Titel auslesen|Die Startzeiten eines Albums als Textmarken speichern.|Titel auslesen','cue folder album tracks 曲目 音轨 アルバム FLAC'],
21:['Compare CSV columns|Spot missing, extra and reordered columns before importing.|Compare headers','CSV 列を比較|列の不足、追加、並び順の違いを確認します。|見出しを比較','CSV-Spalten vergleichen|Fehlende, neue und verschobene Spalten erkennen.|Spalten vergleichen','header watch Excel 表格 表头 错列 TSV spreadsheet Tabellenkopf'],
25:['Check a family tree|Find possible missing middle names and GEDCOM tag changes.|Check tree','家系図の移行を確認|ミドルネームや独自タグの欠落を調べます。|確認する','Stammbaum prüfen|Fehlende weitere Vornamen und geänderte GEDCOM-Tags erkennen.|Stammbaum prüfen','ged inventory gramps wikitree genealogy 家谱 族谱 家系図 Ahnenforschung'],
1:['Plan sleeve shaping|See exactly which rows need increases or decreases.|Plan rows','袖の増減目を計算|増し目・減らし目をする段を一覧にします。|段を計算','Ärmel stricken|Plane die Reihen für Zu- und Abnahmen.|Reihen planen','sleeve rows knit knitting 编织 袖口 收放针 编み物 編み物 毛线 织毛衣 增针 减针 袖子 针织'],
2:['Cut quilt binding|Allow for diagonal joins and different fabric lengths.|Plan cuts','キルトの縁取り|布の長さと斜めの継ぎ目から裁断寸法を求めます。|裁断寸法を計算','Quilteinfassung zuschneiden|Berechne Zuschnitte für verschieden lange Stoffreste.|Zuschnitt planen','binding mix 布料 拼布 パッチワーク Patchwork'],
3:['Check sweater fit|Compare sizes using your actual stitch gauge.|Compare sizes','セーターのサイズ選び|編み地のゲージから、着たときのゆとりを比べます。|サイズを比較','Pullovergröße wählen|Vergleiche die Passform mit deiner Maschenprobe.|Größen vergleichen','gauge drift knit ease 样片 松量 毛衣 编织 編み物 Stricken'],
8:['How much can I weave?|Estimate finished pieces from the warp on your loom.|Estimate pieces','何枚織れる？|たて糸の長さから織れる枚数を求めます。|枚数を計算','Wie viel kann ich weben?|Berechne die Stückzahl aus der verfügbaren Kettlänge.|Stückzahl berechnen','warp capacity weaving towels 织布 纺织 機織り Webstuhl'],
9:['Choose an embroidery hoop|Find the smallest hoop that fits your chart and fabric.|Find a hoop','刺しゅう枠を選ぶ|図案と布に合う最小の枠を探します。|枠を探す','Stickrahmen auswählen|Finde den kleinsten passenden Rahmen für Muster und Stoff.|Rahmen finden','hoop fit cross stitch 十字绣 刺绣 绣框 刺繍 クロスステッチ Kreuzstich']
};
