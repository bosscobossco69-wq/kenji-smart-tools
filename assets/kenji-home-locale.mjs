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
function render(lang){const i=Math.max(0,langs.indexOf(lang));for(const [selector,...values] of rows){const el=document.querySelector(selector);if(!el)continue;if(selector==='#home h1'){const node=[...el.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(node)node.textContent=values[i];}else el.textContent=values[i];}document.querySelectorAll('.tool-directory .tool-launch strong').forEach((el,n)=>{if(tools[n])el.textContent=tools[n][i]});}
render(getLocale());document.addEventListener('kenji:display-locale',e=>render(e.detail));
