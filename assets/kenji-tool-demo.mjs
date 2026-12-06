// Illustrative walkthroughs only; never read real tool inputs.
const examples = {
  "qr": [
    "https://kenji-smart-tools.vercel.app/",
    "Generate QR code",
    "QR code ready to scan"
  ],
  "whatsapp": [
    "Example phone number + message",
    "Create link",
    "Click-to-chat link ready"
  ],
  "invoice": [
    "2 items × $25",
    "Calculate invoice",
    "Subtotal: $50"
  ],
  "image": [
    "800 × 600 px",
    "Resize to 400 × 300",
    "400 × 300 px"
  ],
  "age-calculator": [
    "Born: 2000-01-01; reference: 2026-01-01",
    "Calculate age",
    "26 years"
  ],
  "case-converter": [
    "hello world",
    "Uppercase",
    "HELLO WORLD"
  ],
  "json-formatter": [
    "{\"name\":\"Kenji\"}",
    "Format JSON",
    "{\n  \"name\": \"Kenji\"\n}"
  ],
  "password-generator": [
    "Length: 16",
    "Generate password",
    "16-character password (hidden)"
  ],
  "percentage-calculator": [
    "20% of 150",
    "Calculate",
    "30"
  ],
  "tip-calculator": [
    "$100 bill · 15% tip · 2 people",
    "Calculate total",
    "$57.50 per person"
  ],
  "unit-converter": [
    "1 kilometre",
    "Convert to metres",
    "1,000 metres"
  ],
  "word-counter": [
    "Work smarter every day.",
    "Count words",
    "4 words"
  ]
};
const controls={"en":["Play","Pause","Replay"],"zh-Hans":["播放","暂停","重播"],"zh-Hant":["播放","暫停","重播"],"ms":["Main","Jeda","Main semula"],"th":["เล่น","หยุดชั่วคราว","เล่นอีกครั้ง"],"es":["Reproducir","Pausar","Repetir"],"id":["Putar","Jeda","Putar ulang"],"vi":["Phát","Tạm dừng","Phát lại"],"ja":["再生","一時停止","再生し直す"],"ko":["재생","일시 정지","다시 재생"],"fr":["Lire","Pause","Rejouer"],"de":["Abspielen","Pause","Erneut abspielen"],"pt":["Reproduzir","Pausar","Repetir"],"ar":["تشغيل","إيقاف مؤقت","إعادة التشغيل"],"hi":["चलाएँ","रोकें","फिर चलाएँ"]};
const actions={"zh-Hans":["生成二维码","创建链接","计算发票","调整至 400 × 300","计算年龄","转换为大写","格式化 JSON","生成密码","计算","计算总额","转换为米","统计字数"],"zh-Hant":["產生 QR 碼","建立連結","計算發票","調整至 400 × 300","計算年齡","轉換為大寫","格式化 JSON","產生密碼","計算","計算總額","轉換為公尺","統計字數"],"ms":["Jana kod QR","Cipta pautan","Kira invois","Ubah saiz ke 400 × 300","Kira umur","Huruf besar","Format JSON","Jana kata laluan","Kira","Kira jumlah","Tukar kepada meter","Kira perkataan"],"th":["สร้างคิวอาร์โค้ด","สร้างลิงก์","คำนวณใบแจ้งหนี้","ปรับขนาดเป็น 400 × 300","คำนวณอายุ","แปลงเป็นตัวพิมพ์ใหญ่","จัดรูปแบบ JSON","สร้างรหัสผ่าน","คำนวณ","คำนวณยอดรวม","แปลงเป็นเมตร","นับคำ"],"es":["Generar código QR","Crear enlace","Calcular factura","Redimensionar a 400 × 300","Calcular edad","Mayúsculas","Formatear JSON","Generar contraseña","Calcular","Calcular total","Convertir a metros","Contar palabras"],"id":["Buat kode QR","Buat tautan","Hitung faktur","Ubah ukuran ke 400 × 300","Hitung usia","Huruf kapital","Format JSON","Buat kata sandi","Hitung","Hitung total","Konversi ke meter","Hitung kata"],"vi":["Tạo mã QR","Tạo liên kết","Tính hóa đơn","Đổi kích thước thành 400 × 300","Tính tuổi","Chữ hoa","Định dạng JSON","Tạo mật khẩu","Tính toán","Tính tổng","Đổi sang mét","Đếm từ"],"ja":["QRコードを生成","リンクを作成","請求額を計算","400 × 300 に変更","年齢を計算","大文字に変換","JSONを整形","パスワードを生成","計算","合計を計算","メートルに変換","単語数を数える"],"ko":["QR 코드 생성","링크 만들기","송장 계산","400 × 300으로 조절","나이 계산","대문자로 변환","JSON 정리","비밀번호 생성","계산","합계 계산","미터로 변환","단어 수 계산"],"fr":["Générer le code QR","Créer le lien","Calculer la facture","Redimensionner à 400 × 300","Calculer l’âge","Mettre en majuscules","Formater le JSON","Générer un mot de passe","Calculer","Calculer le total","Convertir en mètres","Compter les mots"],"de":["QR-Code erstellen","Link erstellen","Rechnung berechnen","Auf 400 × 300 skalieren","Alter berechnen","Großbuchstaben","JSON formatieren","Passwort erstellen","Berechnen","Summe berechnen","In Meter umrechnen","Wörter zählen"],"pt":["Gerar código QR","Criar link","Calcular fatura","Redimensionar para 400 × 300","Calcular idade","Maiúsculas","Formatar JSON","Gerar senha","Calcular","Calcular total","Converter em metros","Contar palavras"],"ar":["إنشاء رمز QR","إنشاء رابط","حساب الفاتورة","تغيير الحجم إلى 400 × 300","حساب العمر","تحويل إلى أحرف كبيرة","تنسيق JSON","إنشاء كلمة مرور","حساب","حساب المجموع","التحويل إلى أمتار","عد الكلمات"],"hi":["QR कोड बनाएँ","लिंक बनाएँ","चालान की गणना करें","400 × 300 में बदलें","आयु की गणना करें","बड़े अक्षर","JSON फ़ॉर्मेट करें","पासवर्ड बनाएँ","गणना करें","कुल की गणना करें","मीटर में बदलें","शब्द गिनें"]};
const resultIds=["qr","whatsapp","invoice","age-calculator","password-generator","tip-calculator","unit-converter","word-counter"];
const results={"zh-Hans":["二维码已生成，可扫描","聊天链接已生成","小计：$50","26岁","16位密码（已隐藏）","每人 $57.50","1,000 米","4个单词"],"zh-Hant":["QR 碼已產生，可掃描","聊天連結已產生","小計：$50","26歲","16位密碼（已隱藏）","每人 $57.50","1,000 公尺","4個單字"],"ms":["Kod QR sedia diimbas","Pautan sembang sedia","Subjumlah: $50","26 tahun","Kata laluan 16 aksara (tersembunyi)","$57.50 seorang","1,000 meter","4 perkataan"],"th":["คิวอาร์โค้ดพร้อมสแกน","ลิงก์แชทพร้อมใช้งาน","ยอดรวมย่อย: $50","26 ปี","รหัสผ่าน 16 ตัว (ซ่อนอยู่)","$57.50 ต่อคน","1,000 เมตร","4 คำ"],"es":["Código QR listo para escanear","Enlace de chat listo","Subtotal: $50","26 años","Contraseña de 16 caracteres (oculta)","$57.50 por persona","1.000 metros","4 palabras"],"id":["Kode QR siap dipindai","Tautan chat siap","Subtotal: $50","26 tahun","Kata sandi 16 karakter (tersembunyi)","$57.50 per orang","1.000 meter","4 kata"],"vi":["Mã QR sẵn sàng để quét","Liên kết trò chuyện đã sẵn sàng","Tạm tính: $50","26 tuổi","Mật khẩu 16 ký tự (đã ẩn)","$57.50 mỗi người","1.000 mét","4 từ"],"ja":["QRコードを読み取れます","チャットリンクが完成","小計：$50","26歳","16文字のパスワード（非表示）","1人 $57.50","1,000 メートル","4単語"],"ko":["QR 코드 스캔 준비 완료","채팅 링크 준비 완료","소계: $50","26세","16자 비밀번호 (숨김)","1인당 $57.50","1,000미터","4단어"],"fr":["Code QR prêt à scanner","Lien de discussion prêt","Sous-total : 50 $","26 ans","Mot de passe de 16 caractères (masqué)","57,50 $ par personne","1 000 mètres","4 mots"],"de":["QR-Code zum Scannen bereit","Chatlink bereit","Zwischensumme: 50 $","26 Jahre","Passwort mit 16 Zeichen (verborgen)","57,50 $ pro Person","1.000 Meter","4 Wörter"],"pt":["Código QR pronto para escanear","Link de conversa pronto","Subtotal: $50","26 anos","Senha de 16 caracteres (oculta)","$57.50 por pessoa","1.000 metros","4 palavras"],"ar":["رمز QR جاهز للمسح","رابط المحادثة جاهز","المجموع الفرعي: $50","26 سنة","كلمة مرور من 16 حرفًا (مخفية)","$57.50 لكل شخص","1,000 متر","4 كلمات"],"hi":["QR कोड स्कैन के लिए तैयार","चैट लिंक तैयार","उप-योग: $50","26 वर्ष","16 अक्षरों का पासवर्ड (छिपा हुआ)","प्रति व्यक्ति $57.50","1,000 मीटर","4 शब्द"]};
const inputIds=["whatsapp","invoice","age-calculator","password-generator","percentage-calculator","tip-calculator","unit-converter"];
const inputs={"zh-Hans":["示例电话号码 + 消息","2项 × $25","出生：2000-01-01；参考：2026-01-01","长度：16","150 的 20%","账单 $100 · 小费 15% · 2人","1 公里"],"zh-Hant":["範例電話號碼 + 訊息","2項 × $25","出生：2000-01-01；參考：2026-01-01","長度：16","150 的 20%","帳單 $100 · 小費 15% · 2人","1 公里"],"ms":["Contoh nombor telefon + mesej","2 item × $25","Lahir: 2000-01-01; rujukan: 2026-01-01","Panjang: 16","20% daripada 150","Bil $100 · tip 15% · 2 orang","1 kilometer"],"th":["ตัวอย่างเบอร์โทร + ข้อความ","2 รายการ × $25","เกิด: 2000-01-01; อ้างอิง: 2026-01-01","ความยาว: 16","20% ของ 150","บิล $100 · ทิป 15% · 2 คน","1 กิโลเมตร"],"es":["Número de ejemplo + mensaje","2 artículos × $25","Nacimiento: 2000-01-01; referencia: 2026-01-01","Longitud: 16","20% de 150","Cuenta $100 · propina 15% · 2 personas","1 kilómetro"],"id":["Contoh nomor telepon + pesan","2 barang × $25","Lahir: 2000-01-01; acuan: 2026-01-01","Panjang: 16","20% dari 150","Tagihan $100 · tip 15% · 2 orang","1 kilometer"],"vi":["Số điện thoại mẫu + tin nhắn","2 mặt hàng × $25","Sinh: 2000-01-01; tham chiếu: 2026-01-01","Độ dài: 16","20% của 150","Hóa đơn $100 · boa 15% · 2 người","1 kilômét"],"ja":["電話番号の例 + メッセージ","2品 × $25","生年月日：2000-01-01；基準日：2026-01-01","長さ：16","150 の 20%","請求 $100 · チップ 15% · 2人","1 キロメートル"],"ko":["예시 전화번호 + 메시지","2개 × $25","출생: 2000-01-01; 기준: 2026-01-01","길이: 16","150의 20%","청구액 $100 · 팁 15% · 2명","1킬로미터"],"fr":["Numéro exemple + message","2 articles × 25 $","Naissance : 2000-01-01 ; référence : 2026-01-01","Longueur : 16","20 % de 150","Addition 100 $ · pourboire 15 % · 2 personnes","1 kilomètre"],"de":["Beispielnummer + Nachricht","2 Artikel × 25 $","Geburt: 2000-01-01; Stichtag: 2026-01-01","Länge: 16","20 % von 150","Rechnung 100 $ · Trinkgeld 15 % · 2 Personen","1 Kilometer"],"pt":["Número de exemplo + mensagem","2 itens × $25","Nascimento: 2000-01-01; referência: 2026-01-01","Comprimento: 16","20% de 150","Conta $100 · gorjeta 15% · 2 pessoas","1 quilômetro"],"ar":["رقم هاتف تجريبي + رسالة","عنصران × $25","الميلاد: 2000-01-01؛ المرجع: 2026-01-01","الطول: 16","20% من 150","فاتورة $100 · إكرامية 15% · شخصان","1 كيلومتر"],"hi":["उदाहरण फ़ोन नंबर + संदेश","2 वस्तुएँ × $25","जन्म: 2000-01-01; संदर्भ: 2026-01-01","लंबाई: 16","150 का 20%","बिल $100 · टिप 15% · 2 लोग","1 किलोमीटर"]};
export function mountDemo(root) {
 const output=root.querySelector("[data-demo-output]"), toggle=root.querySelector("[data-demo-toggle]"), replay=root.querySelector("[data-demo-replay]");
 const next=root.querySelector("[data-demo-next]"), progress=root.querySelector("[data-demo-step]");
 let timer=null, step=0, frames=[], activeId=null;
 const labels=()=>controls[document.documentElement.lang]||controls.en;
 function updateControls(){toggle.textContent=labels()[timer===null?0:1];replay.textContent=labels()[2];}
 new MutationObserver(()=>{updateControls();render();}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
 updateControls();
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 function stop(){clearInterval(timer);timer=null;updateControls();}
 function render(){if(progress)progress.textContent=frames.length?["Step 1 of 3 · Example input","Step 2 of 3 · Action","Step 3 of 3 · Example result"][step]:"";if(next)next.disabled=!frames.length||step>=frames.length-1;const translated=actions[document.documentElement.lang]?.[Object.keys(examples).indexOf(activeId)];const result=results[document.documentElement.lang]?.[resultIds.indexOf(activeId)];const input=inputs[document.documentElement.lang]?.[inputIds.indexOf(activeId)];output.textContent=(step===0&&input?input:step===1&&translated?translated:step===2&&result?result:frames[step])||"";}
 function play(){stop();if(!frames.length)return;if(step>=frames.length-1)step=0;render();timer=setInterval(()=>{step++;render();if(step>=frames.length-1)stop();},1800);updateControls();}
 toggle.addEventListener("click",()=>timer!==null?stop():play());
 next?.addEventListener("click",()=>{stop();if(step<frames.length-1){step++;render();}});
 replay.addEventListener("click",()=>{stop();step=0;render();if(!reduced.matches)play();});
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
 reduced.addEventListener("change",()=>{if(reduced.matches)stop();});
 return id=>{stop();activeId=id;frames=examples[id]||[];step=0;render();if(frames.length&&!reduced.matches&&!document.hidden)play();};
}
