import {getLocale} from './kenji-locale.mjs';
const rows=[
['#home h1','Reply faster.','回复更快。','回覆更快。','Responde más rápido.','ตอบกลับเร็วขึ้น','Balas lebih pantas.'],
['#home .gradient-text','Grow your business.','拓展你的业务。','拓展你的業務。','Haz crecer tu negocio.','ขยายธุรกิจของคุณ','Kembangkan perniagaan anda.'],
['#home .hero-copy','Free daily business tools + AI customer reply assistant in one workspace. Get 20 free credits on sign-up.','免费日常商业工具与AI客服助手，尽在同一工作台。注册获20免费积分。','免費日常商業工具與AI客服助手，盡在同一工作台。註冊獲20免費積分。','Herramientas gratuitas y asistente de atención al cliente con IA. Recibe 20 créditos gratis al registrarte.','เครื่องมือธุรกิจฟรีและผู้ช่วยตอบลูกค้าด้วย AI รับ 20 เครดิตฟรีเมื่อสมัคร','Alat perniagaan percuma dan pembantu AI dalam satu ruang kerja. Dapatkan 20 kredit percuma apabila mendaftar.'],
['#home a.secondary','Explore tools','探索工具','探索工具','Explorar herramientas','สำรวจเครื่องมือ','Terokai alat'],
['#all-tools h2','12 Free Business Tools','12款免费商业工具','12款免費商業工具','12 herramientas empresariales gratuitas','12 เครื่องมือธุรกิจฟรี','12 alat perniagaan percuma'],
['#all-tools .section-intro','Use all 12 free tools without signing in or spending AI Credits.','无需登录或消耗AI积分即可使用全部12款工具。','無需登入或消耗AI積分即可使用全部12款工具。','Usa las 12 herramientas sin iniciar sesión ni gastar créditos de IA.','ใช้ทั้ง 12 เครื่องมือโดยไม่ต้องเข้าสู่ระบบหรือใช้เครดิต AI','Gunakan semua 12 alat tanpa log masuk atau menggunakan kredit AI.'],
['#customer-communication h2','Work Smarter with AI','使用AI高效工作','使用AI高效工作','Trabaja mejor con IA','ทำงานอย่างชาญฉลาดด้วย AI','Bekerja lebih bijak dengan AI'],
['#web-services-title','Website design services','网站设计服务','網站設計服務','Servicios de diseño web','บริการออกแบบเว็บไซต์','Perkhidmatan reka bentuk laman web'],
['#about h2','Your Choice. Your Productivity.','你的选择，你的效率。','你的選擇，你的效率。','Tu elección. Tu productividad.','ทางเลือกของคุณ ประสิทธิภาพของคุณ','Pilihan anda. Produktiviti anda.'],
['#feedback-title','Every Little Heart Matters.','每一份支持都很重要。','每一份支持都很重要。','Cada corazón cuenta.','ทุกหัวใจมีความหมาย','Setiap sokongan bermakna.']
];
rows.push(...[["#customer-communication .section-intro","Generate customer replies, create professional content, write code, and improve your daily workflow and business productivity with AI.","使用AI生成客服回复、专业文案及代码，提高日常工作效率。","使用AI產生客服回覆、專業文案及程式碼，提高日常工作效率。","Genera respuestas, contenido profesional y código con IA para mejorar tu productividad.","สร้างคำตอบลูกค้า เนื้อหา และโค้ดด้วย AI เพื่อเพิ่มประสิทธิภาพการทำงาน","Jana balasan pelanggan, kandungan profesional dan kod dengan AI untuk meningkatkan produktiviti."],["#customer-communication .glass > p","Get 20 free AI Credits with a new eligible verified account. Explore AI first, then subscribe or purchase more Credits when you need them.","符合资格的新账户完成验证后可获20免费AI积分。按需订阅或购买积分。","符合資格的新帳戶完成驗證後可獲20免費AI積分。按需訂閱或購買積分。","Recibe 20 créditos de IA gratis con una cuenta nueva elegible y verificada. Suscríbete o compra créditos cuando los necesites.","รับ 20 เครดิต AI ฟรีเมื่อยืนยันบัญชีใหม่ที่มีสิทธิ์ สมัครสมาชิกหรือซื้อเครดิตเมื่อจำเป็น","Dapatkan 20 kredit AI percuma dengan akaun baharu yang layak dan disahkan. Langgan atau beli kredit apabila diperlukan."],["#customer-communication .btn:not(.secondary)","Explore AI Workspace","探索AI工作台","探索AI工作台","Explorar espacio de IA","สำรวจพื้นที่ทำงาน AI","Terokai ruang kerja AI"],["#customer-communication .btn.secondary","Explore Membership Plans","查看会员方案","查看會員方案","Ver planes de membresía","ดูแผนสมาชิก","Lihat pelan keahlian"],["#web-services .service-head > p","Need a professional website for your business? Explore design packages and secure checkout.","需要专业商业网站？查看设计套餐及安全结账。","需要專業商業網站？查看設計方案及安全結帳。","¿Necesitas un sitio web profesional? Explora paquetes de diseño y pago seguro.","ต้องการเว็บไซต์ธุรกิจมืออาชีพหรือไม่ ดูแพ็กเกจออกแบบและการชำระเงินที่ปลอดภัย","Perlukan laman web profesional? Terokai pakej reka bentuk dan pembayaran selamat."],["#web-services .btn","Explore website services & packages →","查看网站服务及套餐 →","查看網站服務及方案 →","Ver servicios y paquetes web →","ดูบริการและแพ็กเกจเว็บไซต์ →","Lihat perkhidmatan dan pakej laman web →"],["#kenji-like-panel > p:first-of-type","Each little heart you send gives me real strength to keep building.","你的每一份支持都是我继续开发的动力。","你的每一份支持都是我繼續開發的動力。","Cada corazón me da fuerza para seguir creando.","ทุกกำลังใจช่วยให้ฉันพัฒนาต่อไป","Setiap sokongan memberi saya semangat untuk terus membina."],["#kenji-like-panel > p:nth-of-type(2)","Global Likes","全球点赞","全球按讚","Me gusta globales","ยอดถูกใจทั่วโลก","Suka global"],[".support-actions button[aria-controls] span","Feedback","反馈","意見回饋","Comentarios","ข้อเสนอแนะ","Maklum balas"],[".support-actions a span","Contact","联系","聯絡","Contacto","ติดต่อ","Hubungi"]]);
rows.push(...[
 [
  "#about .glass>p:first-of-type",
  "KenJi Smart Tools helps people and businesses worldwide reduce their workload and save time. We provide the tools — you decide how to work.",
  "KENJI Smart Tools 帮助各地用户和企业减轻工作量、节省时间。选择适合自己的工具和工作方式。",
  "KENJI Smart Tools 幫助各地使用者和企業減輕工作量、節省時間。選擇適合自己的工具和工作方式。",
  "KENJI Smart Tools ayuda a personas y empresas a ahorrar tiempo y trabajo. Tú eliges cómo usar las herramientas.",
  "KENJI Smart Tools ช่วยผู้ใช้และธุรกิจทั่วโลกลดงานและประหยัดเวลา เลือกวิธีทำงานของคุณเอง",
  "KENJI Smart Tools membantu pengguna dan perniagaan menjimatkan masa dan mengurangkan beban kerja. Anda memilih cara bekerja."
 ],
 [
  "#privacy",
  "Free browser tools process inputs on your device. AI messages are sent to an AI service to generate replies. Hosting and advertising providers may process technical information.",
  "免费工具在你的设备上处理输入。AI 消息会发送给 AI 服务商生成回复。托管和广告服务商可能处理技术信息。",
  "免費工具在你的裝置上處理輸入。AI 訊息會發送給 AI 服務商生成回覆。託管和廣告服務商可能處理技術資訊。",
  "Las herramientas gratis procesan los datos en tu dispositivo. Los mensajes se envían al servicio de IA para generar respuestas. Los proveedores de alojamiento y anuncios pueden procesar datos técnicos.",
  "เครื่องมือฟรีประมวลผลในอุปกรณ์ ข้อความ AI ส่งไปยังผู้ให้บริการเพื่อสร้างคำตอบ ผู้ให้บริการโฮสติ้งและโฆษณาอาจประมวลผลข้อมูลทางเทคนิค",
  "Alat percuma memproses input pada peranti anda. Mesej AI dihantar kepada penyedia AI untuk menjana balasan. Penyedia hos dan iklan mungkin memproses maklumat teknikal."
 ],
 [
  "#homeSignupCta",
  "Create free account",
  "创建免费账户",
  "建立免費賬戶",
  "Crear cuenta gratis",
  "สร้างบัญชีฟรี",
  "Cipta akaun percuma"
 ],
 [
  "footer a[href=\"/privacy.html\"]",
  "Privacy Policy",
  "隐私政策",
  "隱私政策",
  "Política de privacidad",
  "นโยบายความเป็นส่วนตัว",
  "Dasar privasi"
 ],
 [
  "footer a[href=\"/terms.html\"]",
  "Terms of Service",
  "服务条款",
  "服務條款",
  "Condiciones de servicio",
  "ข้อกำหนดบริการ",
  "Terma perkhidmatan"
 ],
 [
  ".tv-free",
  "12 FREE TOOLS",
  "12 个免费工具",
  "12 個免費工具",
  "12 HERRAMIENTAS GRATIS",
  "12 เครื่องมือฟรี",
  "12 ALAT PERCUMA"
 ],
 [
  ".tv-ai",
  "AI WORKSPACE",
  "AI 工作区",
  "AI 工作區",
  "ESPACIO DE IA",
  "พื้นที่ AI",
  "RUANG AI"
 ],
 [
  ".tv-controls span",
  "Muted · Demo",
  "静音 · 演示",
  "靜音 · 演示",
  "Demo sin sonido",
  "ตัวอย่างปิดเสียง",
  "Demo senyap"
 ]
]);
const langs=['en','zh-CN','zh-TW','es','th','ms'];
const tools=[
['QR Code Generator','二维码生成器','QR Code 產生器','Generador de códigos QR','สร้าง QR Code','Penjana kod QR'],
['WhatsApp Link Generator','WhatsApp链接生成器','WhatsApp連結產生器','Generador de enlaces WhatsApp','สร้างลิงก์ WhatsApp','Penjana pautan WhatsApp'],
['Invoice Generator','发票生成器','發票產生器','Generador de facturas','สร้างใบแจ้งหนี้','Penjana invois'],
['Image Resizer','图片尺寸调整','圖片尺寸調整','Redimensionar imágenes','ปรับขนาดรูปภาพ','Ubah saiz imej'],
['Word Counter','字数统计','字數統計','Contador de palabras','นับคำ','Pengira perkataan'],
['Case Converter','大小写转换','大小寫轉換','Conversor de mayúsculas','แปลงตัวพิมพ์','Penukar huruf'],
['JSON Formatter','JSON格式化','JSON格式化','Formateador JSON','จัดรูปแบบ JSON','Pemformat JSON'],
['Password Generator','密码生成器','密碼產生器','Generador de contraseñas','สร้างรหัสผ่าน','Penjana kata laluan'],
['Percentage Calculator','百分比计算器','百分比計算器','Calculadora de porcentajes','คำนวณเปอร์เซ็นต์','Kalkulator peratusan'],
['Tip Calculator','小费计算器','小費計算器','Calculadora de propinas','คำนวณทิป','Kalkulator tip'],
['Age Calculator','年龄计算器','年齡計算器','Calculadora de edad','คำนวณอายุ','Kalkulator umur'],
['Unit Converter','单位转换器','單位轉換器','Conversor de unidades','แปลงหน่วย','Penukar unit']
];
const descriptions=[
 ['Create and download QR codes','生成并下载二维码','建立並下載 QR 碼','Crea y descarga códigos QR','สร้างและดาวน์โหลด QR','Cipta dan muat turun kod QR'],
 ['Create click-to-chat links','生成一键聊天链接','建立一鍵聊天連結','Crea enlaces de chat','สร้างลิงก์เริ่มแชต','Cipta pautan sembang'],
 ['Prepare and print invoices','制作和打印发票','製作並列印發票','Prepara e imprime facturas','สร้างและพิมพ์ใบแจ้งหนี้','Sediakan dan cetak invois'],
 ['Resize images in your browser','在浏览器内调整图片尺寸','在瀏覽器調整圖片尺寸','Cambia el tamaño en el navegador','ปรับขนาดรูปในเบราว์เซอร์','Ubah saiz imej dalam pelayar'],
 ['Count words and characters','统计词数和字符数','統計詞數和字元數','Cuenta palabras y caracteres','นับคำและอักขระ','Kira perkataan dan aksara'],
 ['Convert upper, lower and title case','转换大小写及标题格式','轉換大小寫及標題格式','Cambia mayúsculas, minúsculas e iniciales','แปลงตัวพิมพ์ใหญ่ เล็ก และชื่อเรื่อง','Tukar huruf besar, kecil dan tajuk'],
 ['Format and validate JSON','格式化和验证 JSON','格式化並驗證 JSON','Formatea y valida JSON','จัดรูปแบบและตรวจ JSON','Format dan sahkan JSON'],
 ['Generate a random password','生成随机密码','產生隨機密碼','Genera una contraseña aleatoria','สร้างรหัสผ่านสุ่ม','Jana kata laluan rawak'],
 ['Calculate percentages and changes','计算百分比和变化率','計算百分比和變化率','Calcula porcentajes y variaciones','คำนวณเปอร์เซ็นต์และการเปลี่ยนแปลง','Kira peratus dan perubahan'],
 ['Estimate tips and split a bill','估算小费并分摊账单','估算小費並分攤帳單','Calcula la propina y divide la cuenta','คำนวณทิปและแบ่งบิล','Anggar tip dan bahagi bil'],
 ['Calculate age from date of birth','根据出生日期计算年龄','依出生日期計算年齡','Calcula la edad según la fecha de nacimiento','คำนวณอายุจากวันเกิด','Kira umur daripada tarikh lahir'],
 ['Convert common measurements','换算常用计量单位','換算常用計量單位','Convierte unidades habituales','แปลงหน่วยวัดทั่วไป','Tukar unit ukuran biasa']
];
const sections=[
 ['welcome','欢迎','歡迎','Bienvenida','ยินดีต้อนรับ','Selamat datang'],
 ['free tools','免费工具','免費工具','Herramientas gratuitas','เครื่องมือฟรี','Alat percuma'],
 ['AI & membership','AI 与会员','AI 與會員','IA y membresía','AI และสมาชิก','AI dan keahlian'],
 ['website services','网站服务','網站服務','Servicios web','บริการเว็บไซต์','Perkhidmatan web'],
 ['about & privacy','关于与隐私','關於與隱私','Información y privacidad','เกี่ยวกับเราและความเป็นส่วนตัว','Perihal dan privasi'],
 ['connect & support','联系与客服','聯絡與客服','Contacto y soporte','ติดต่อและช่วยเหลือ','Hubungi dan sokongan']
];
function render(lang){document.documentElement.lang=lang;const i=Math.max(0,langs.indexOf(lang));document.querySelectorAll('#home .eyebrow,.section-kicker').forEach(el=>{
 const node=[...el.childNodes].find(n=>n.nodeType===3 && /^\s*0[1-6]/.test(n.data));
 if(node){const number=node.data.trim().slice(0,2);node.data=' '+number+' / '+sections[Number(number)-1][i];}
});
for(const [selector,...values] of rows){const el=document.querySelector(selector);if(!el || (selector==="#homeSignupCta" && !el.hasAttribute("data-signup-entry")))continue;if(selector==='#home h1'){const node=[...el.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(node)node.textContent=values[i];}else el.textContent=values[i];}document.querySelectorAll('.tool-directory .tool-launch small').forEach((el,n)=>{if(descriptions[n])el.textContent=descriptions[n][i]});
document.querySelectorAll('.tool-directory .tool-launch strong').forEach((el,n)=>{if(tools[n])el.textContent=tools[n][i]});}
const signup=document.querySelector('#homeSignupCta');
if(signup)new MutationObserver(()=>{
 const i=langs.indexOf(getLocale());
 if(i<=0)return;
 if(signup.textContent==='Create free account')signup.textContent=rows.find(row=>row[0]==='#homeSignupCta')[i+1];
 else if(signup.textContent==='Verify your email')signup.textContent=['','验证邮箱','驗證信箱','Verifica tu correo','ยืนยันอีเมล','Sahkan e-mel'][i];
}).observe(signup,{childList:true});
render(getLocale());document.addEventListener('kenji:display-locale',e=>render(e.detail));
