import {bindLocaleMenu} from './kenji-locale.mjs';
const rows={"en":["Sign in","Create your account","Welcome to KenJi Smart Tools","Continue with Google","Continue with email","Email address","Password","Full name","Create password","Forgot password?","Resend verification email","Privacy policy"],"zh-CN":["登录","创建账户","欢迎来到 AI 企业站点","使用 Google 继续","使用邮箱继续","电子邮箱","密码","姓名","创建密码","忘记密码？","重新发送验证邮件","隐私政策"],"zh-TW":["登入","建立帳戶","歡迎來到 AI 企業站點","使用 Google 繼續","使用電子郵件繼續","電子郵件","密碼","姓名","建立密碼","忘記密碼？","重新傳送驗證郵件","隱私政策"],"es":["Iniciar sesión","Crear cuenta","Bienvenido a la plataforma empresarial de IA","Continuar con Google","Continuar con correo","Correo electrónico","Contraseña","Nombre completo","Crear contraseña","¿Olvidaste tu contraseña?","Reenviar correo de verificación","Política de privacidad"],"th":["เข้าสู่ระบบ","สร้างบัญชี","ยินดีต้อนรับสู่แพลตฟอร์มธุรกิจ AI","ดำเนินการต่อด้วย Google","ดำเนินการต่อด้วยอีเมล","อีเมล","รหัสผ่าน","ชื่อเต็ม","สร้างรหัสผ่าน","ลืมรหัสผ่าน?","ส่งอีเมลยืนยันอีกครั้ง","นโยบายความเป็นส่วนตัว"],"ms":["Log masuk","Cipta akaun","Selamat datang ke platform perniagaan AI","Teruskan dengan Google","Teruskan dengan e-mel","Alamat e-mel","Kata laluan","Nama penuh","Cipta kata laluan","Lupa kata laluan?","Hantar semula e-mel pengesahan","Dasar privasi"]};
const extra={"en":["Use the same sign-in method as when you registered.","or use email","New here?","Create a free account","20 free AI credits","Added after you verify your email. No credit card needed.","Get 20 free credits after email verification — No credit card required","Already have an account?","Sign in with your original method.","Email me tips and offers (optional).","Check your inbox to verify your email."],"zh-CN":["请使用注册时的登录方式。","或使用邮箱继续","新用户？","免费创建账户","20 AI 积分","新账户验证邮箱后免费获得","验证邮箱后获得20免费积分，无需信用卡","已有账户？","使用原来的方式登录。","接收技巧和优惠邮件（可选）。","请检查邮箱并完成验证。"],"zh-TW":["請使用註冊時的登入方式。","或使用電子郵件繼續","新用戶？","免費建立帳戶","20 AI 積分","新帳戶驗證電子郵件後免費獲得","驗證電子郵件後獲得20免費積分，無需信用卡","已有帳戶？","使用原來的方式登入。","接收技巧和優惠郵件（選填）。","請檢查電子郵件並完成驗證。"],"es":["Usa el mismo método con el que te registraste.","o continúa con correo","¿Eres nuevo?","Crea una cuenta gratis","20 créditos de IA","Gratis para cuentas nuevas tras verificar el correo","Obtén 20 créditos gratis al verificar tu correo, sin tarjeta","¿Ya tienes cuenta?","Inicia sesión con tu método original.","Envíame consejos y ofertas (opcional).","Revisa tu correo para verificarlo."],"th":["ใช้วิธีเข้าสู่ระบบเดียวกับที่ลงทะเบียน","หรือดำเนินการต่อด้วยอีเมล","ผู้ใช้ใหม่?","สร้างบัญชีฟรี","20 เครดิต AI","ฟรีสำหรับบัญชีใหม่หลังยืนยันอีเมล","รับ 20 เครดิตฟรีหลังยืนยันอีเมล ไม่ต้องใช้บัตรเครดิต","มีบัญชีแล้ว?","เข้าสู่ระบบด้วยวิธีเดิม","ส่งเคล็ดลับและข้อเสนอทางอีเมล (ไม่บังคับ)","ตรวจสอบกล่องจดหมายเพื่อยืนยันอีเมล"],"ms":["Gunakan kaedah log masuk yang sama seperti semasa mendaftar.","atau teruskan dengan e-mel","Pengguna baharu?","Cipta akaun percuma","20 Kredit AI","Percuma untuk akaun baharu selepas pengesahan e-mel","Dapatkan 20 kredit percuma selepas pengesahan e-mel, tanpa kad kredit","Sudah ada akaun?","Log masuk dengan kaedah asal.","E-melkan petua dan tawaran kepada saya (pilihan).","Semak peti masuk untuk mengesahkan e-mel."]};
const legal={
en:["By continuing, you agree to our ","Terms of Service"," and ","Privacy Policy","Help & support"],
"zh-CN":["继续即表示你同意我们的","服务条款","和","隐私政策","帮助与支持"],
"zh-TW":["繼續即表示你同意我們的","服務條款","及","隱私政策","幫助與支援"],
es:["Al continuar, aceptas nuestros ","Términos del servicio"," y nuestra ","Política de privacidad","Ayuda y soporte"],
th:["เมื่อดำเนินการต่อ คุณยอมรับ","ข้อกำหนดการให้บริการ","และ","นโยบายความเป็นส่วนตัว","ความช่วยเหลือและการสนับสนุน"],
ms:["Dengan meneruskan, anda bersetuju dengan ","Terma Perkhidmatan"," dan ","Dasar Privasi","Bantuan & sokongan"]};
const signup=!!document.getElementById('signupForm');
bindLocaleMenu(document.querySelector('.auth-language'),lang=>{const r=rows[lang];const fields={'#title':signup?1:0,'.panel > p:not([id]):not([class]),.panel > p.muted':2,'#googleButton span':3,'#emailEntry':4,'label[for=email]':5,'label[for=password]':signup?8:6,'label[for=name]':7,'.login-forgot':9,'#resendButton':10,'.auth-privacy a':11};for(const [selector,i] of Object.entries(fields)){const el=document.querySelector(selector);if(el)el.textContent=r[i];}const submit=document.getElementById('submitButton');if(submit&&Object.values(rows).some(v=>submit.textContent.trim()===v[signup?1:0]||submit.textContent.trim()==='Create account'))submit.textContent=signup&&lang==='en'?'Create account':r[signup?1:0];const e=extra[lang];const l=legal[lang];const fine=document.querySelector('.auth-fine');if(fine){const links=fine.querySelectorAll('a');if(links.length===2){links[0].textContent=l[1];links[1].textContent=l[3];fine.firstChild.textContent=l[0];links[0].nextSibling.textContent=l[2];}}const help=document.querySelector('.auth-help');if(help)help.textContent=l[4];const put=(s,i)=>{const n=document.querySelector(s);if(n)n.textContent=e[i];};const prefix=(s,i)=>{const n=document.querySelector(s);const t=n&&Array.from(n.childNodes).find(x=>x.nodeType===3&&x.textContent.trim());if(t)t.textContent=e[i]+' ';};put('.google-divider',1);if(signup){put('.signup-reward strong',4);put('.signup-reward div',5);put('#googleMethodNote strong',6);prefix('#googleMethodNote span',7);put('#googleMethodNote a',8);put('.signup-consent span',9);put('.panel > small',10);const link=document.querySelector('.links a');if(link)link.textContent=e[7]+' '+r[0];}else{put('#googleMethodNote',0);put('.google-divider',1);prefix('.login-signup',2);put('.login-signup a',3);}});

const authMessages={
en:["Back","This website domain is not authorized for Google sign-in.","Opening secure Google sign-in…"],
"zh-CN":["返回","当前网站域名尚未获得 Google 登录授权。","正在打开 Google 安全登录…"],
"zh-TW":["返回","目前網站網域尚未獲得 Google 登入授權。","正在開啟 Google 安全登入…"],
es:["Volver","Este dominio no está autorizado para iniciar sesión con Google.","Abriendo el acceso seguro de Google…"],
th:["ย้อนกลับ","โดเมนเว็บไซต์นี้ยังไม่ได้รับอนุญาตให้เข้าสู่ระบบด้วย Google","กำลังเปิดการเข้าสู่ระบบ Google อย่างปลอดภัย…"],
ms:["Kembali","Domain laman ini belum dibenarkan untuk log masuk Google.","Membuka log masuk Google yang selamat…"]};
const localized=`Your account has been created. Check your inbox and verify your email before signing in. If you do not see the message, check your spam folder.|账户已创建，请先打开验证邮件再登录。若未收到，请检查垃圾邮件。|賬戶已建立，請先開啟驗證郵件再登入。若未收到，請檢查垃圾郵件。|Cuenta creada. Verifica tu correo antes de entrar. Revisa también la carpeta de spam.|สร้างบัญชีแล้ว ตรวจอีเมลและยืนยันก่อนเข้าสู่ระบบ หากไม่พบให้ตรวจจดหมายขยะ|Akaun dicipta. Sahkan e-mel sebelum log masuk. Semak folder spam juga.
Security verification unavailable. Please try again later.|安全验证暂不可用，请稍后再试。|安全驗證暫不可用，請稍後再試。|Verificación no disponible. Inténtalo más tarde.|ยังยืนยันความปลอดภัยไม่ได้ โปรดลองภายหลัง|Pengesahan keselamatan tidak tersedia. Cuba lagi nanti.
Please complete security verification.|请完成安全验证。|請完成安全驗證。|Completa la verificación de seguridad.|โปรดยืนยันความปลอดภัย|Lengkapkan pengesahan keselamatan.
Please enter your name.|请输入姓名。|請輸入姓名。|Escribe tu nombre.|กรอกชื่อ|Masukkan nama.
Please verify your email address before signing in. Check your inbox or request another verification email.|请先验证邮箱。查看收件箱或重新申请验证邮件。|請先驗證郵箱。檢視收件箱或重新申請驗證郵件。|Verifica tu correo antes de entrar. Revisa la bandeja o solicita otro mensaje.|ยืนยันอีเมลก่อนเข้าสู่ระบบ ตรวจกล่องจดหมายหรือขออีเมลใหม่|Sahkan e-mel sebelum log masuk. Semak peti masuk atau minta e-mel baharu.
You are already signed in. Opening your account…|已登录，正在打开账户…|已登入，正在開啟賬戶…|Sesión iniciada. Abriendo tu cuenta…|เข้าสู่ระบบแล้ว กำลังเปิดบัญชี…|Sudah log masuk. Membuka akaun…
Your email is already verified. You can sign in now.|邮箱已验证，现在可以登录。|郵箱已驗證，現在可以登入。|Correo verificado. Ya puedes entrar.|ยืนยันอีเมลแล้ว เข้าสู่ระบบได้|E-mel disahkan. Anda boleh log masuk.
A new verification email has been sent. Check your inbox and spam folder.|验证邮件已重新发送，请检查收件箱和垃圾邮件。|驗證郵件已重新發送，請檢查收件箱和垃圾郵件。|Se ha enviado otro mensaje. Revisa tu bandeja y el spam.|ส่งอีเมลยืนยันใหม่แล้ว ตรวจกล่องจดหมายและสแปม|E-mel pengesahan baharu dihantar. Semak peti masuk dan spam.
Sign in once with your existing password to securely link Google.|请用现有密码登录一次以安全关联 Google。|請用現有密碼登入一次以安全關聯 Google。|Accede con tu contraseña actual para vincular Google de forma segura.|เข้าสู่ระบบด้วยรหัสเดิมเพื่อเชื่อม Google อย่างปลอดภัย|Log masuk dengan kata laluan sedia ada untuk pautkan Google dengan selamat.
Unable to register. Try signing in or resetting your password.|无法注册，请尝试登录或重置密码。|無法註冊，請嘗試登入或重置密碼。|No se pudo registrar. Accede o restablece tu contraseña.|ลงทะเบียนไม่ได้ ลองเข้าสู่ระบบหรือรีเซ็ตรหัสผ่าน|Pendaftaran gagal. Cuba log masuk atau tetapkan semula kata laluan.
Verification failed. Please try again.|验证失败，请重试。|驗證失敗，請重試。|Error de verificación. Inténtalo de nuevo.|ยืนยันไม่สำเร็จ ลองอีกครั้ง|Pengesahan gagal. Cuba lagi.
Signing in…|正在登录…|正在登入…|Iniciando sesión…|กำลังเข้าสู่ระบบ…|Sedang log masuk…
Creating account…|正在创建账户…|正在建立賬戶…|Creando cuenta…|กำลังสร้างบัญชี…|Mencipta akaun…
Sign in|登录|登入|Iniciar sesión|เข้าสู่ระบบ|Log masuk
Create account|创建账户|建立賬戶|Crear cuenta|สร้างบัญชี|Cipta akaun`.split('\n').map(row=>row.split('|'));
function messageFor(key,lang){
 const col=['en','zh-CN','zh-TW','es','th','ms'].indexOf(lang);
 if(key==='Verification unavailable.')key='Security verification unavailable. Please try again later.';
 return localized.find(row=>row[0]===key)?.[col]||key;
}
const status=document.getElementById('formMessage');
let originalStatus='', renderedStatus='';
function syncAuthMessages(){
 const lang=document.documentElement.lang;const a=authMessages[lang]||authMessages.en;
 const back=document.querySelector('.auth-back');if(back){const t=[...back.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(t&&t.textContent!==' '+a[0])t.textContent=' '+a[0];}
 if(!status)return;
 if(status.textContent!==renderedStatus)originalStatus=status.textContent;
 let next=messageFor(originalStatus,lang);
 if(/unauthorized-domain|domain is not authorized/i.test(originalStatus))next=a[1];
 else if(originalStatus==='Opening secure Google sign-in…')next=a[2];
 renderedStatus=next;if(status.textContent!==next)status.textContent=next;
}
new MutationObserver(syncAuthMessages).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
if(status)new MutationObserver(syncAuthMessages).observe(status,{childList:true,characterData:true,subtree:true});
syncAuthMessages();

for(const el of document.querySelectorAll('#humanStatus,#submitButton')){
 let source=el.textContent,output;
 function update(){
  if(output!==el.textContent)source=el.textContent;
  output=messageFor(source,document.documentElement.lang);
  if(output!==el.textContent)el.textContent=output;
 }
 new MutationObserver(update).observe(el,{childList:true,characterData:true,subtree:true});
 new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 update();
}
