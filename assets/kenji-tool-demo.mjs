// Illustrative walkthroughs only; never read real tool inputs.
const examples = {
  "qr": [
    "https://example.com",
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
export function mountDemo(root) {
 const output=root.querySelector("[data-demo-output]"), toggle=root.querySelector("[data-demo-toggle]"), replay=root.querySelector("[data-demo-replay]");
 let timer=null, step=0, frames=[], activeId=null;
 const labels=()=>controls[document.documentElement.lang]||controls.en;
 function updateControls(){toggle.textContent=labels()[timer===null?0:1];replay.textContent=labels()[2];}
 new MutationObserver(()=>{updateControls();render();}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
 updateControls();
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 function stop(){clearInterval(timer);timer=null;updateControls();}
 function render(){const translated=actions[document.documentElement.lang]?.[Object.keys(examples).indexOf(activeId)];output.textContent=(step===1&&translated?translated:frames[step])||"";}
 function play(){stop();if(step>=frames.length-1)step=0;render();timer=setInterval(()=>{step++;render();if(step>=frames.length-1)stop();},1800);updateControls();}
 toggle.addEventListener("click",()=>timer?stop():play());
 replay.addEventListener("click",()=>{stop();step=0;render();if(!reduced.matches)play();});
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
 reduced.addEventListener("change",()=>{if(reduced.matches)stop();});
 return id=>{stop();activeId=id;frames=examples[id]||[];step=0;render();if(frames.length&&!reduced.matches&&!document.hidden)play();};
}
