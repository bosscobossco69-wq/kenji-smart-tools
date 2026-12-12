/* Lightweight, dependency-free motion for KENJI pages. */
(() => {
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || !("IntersectionObserver" in window)) return;
  const selectors = [".hero", ".section-head", ".tool-card", ".more-tool-link", ".glass", ".principle", ".layout .card", ".plans > .card", ".packs > .card", ".grid > .card"];
  const nodes = [...new Set(selectors.flatMap(selector => [...document.querySelectorAll(selector)]))];
  if (!nodes.length) return;
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("kenji-is-visible");
      currentObserver.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  document.documentElement.classList.add("kenji-motion-ready");
  nodes.forEach((node, index) => {
    node.classList.add("kenji-reveal");
    node.style.setProperty("--kenji-reveal-delay", Math.min(index % 5, 4) * 65 + "ms");
    observer.observe(node);
  });
})();

/* Free, local account-help widget. No AI call, identity lookup, storage or data collection. */
(() => {
  const path=location.pathname;
  const authPage=/^\/workspace\/(?:login|signup|forgot-password)(?:\.(?:ms|es|th|zh-CN|zh-TW))?\.html$/.test(path);
  if(window.top!==window)return;
  if(document.getElementById("kenji-help-entry"))return;
  let preferred=new URLSearchParams(location.search).get('lang');
  try{preferred ||= localStorage.getItem('kenji.locale')}catch{}
  const locale=path.match(/\.(ms|es|th|zh-CN|zh-TW)\.html$/)?.[1]||(["en","es","ms","th","zh-CN","zh-TW"].includes(preferred)?preferred:"en");
  const copy={
    en:["Help & support","KENJI Support","Free help, no sign-in needed.","Forgot password","Use the password reset page. Check your inbox and spam folder; never share your password or verification code.","Google sign-in","Use a normal browser and select your correct Google account. If sign-in fails, contact support; never share your Google password.","Email verification","Check your inbox and spam folder for the verification link. If you can sign in, check your verification status in My Account.","Payments & Credits","Open Plans & Credits to review your purchase and manage subscriptions. If Credits are missing, contact support with your receipt reference only. Never send card details.","Reset password","Sign in","My Account","Plans & Credits","Need a human? Email support","Close"],
    "zh-CN":["帮助与客服","KENJI 专属客服","免费自助帮助，无需登录。","忘记密码","打开重置密码页面，检查收件箱及垃圾邮件。请勿分享密码或验证码。","Google 登录失败","使用普通浏览器并选择正确的 Google 账户。如仍失败，请联系客服，勿提供 Google 密码。","邮箱验证","检查邮箱和垃圾邮件中的验证链接。登录后可在个人账户查看验证状态。","付款与 Credits","前往套餐与 Credits 查看购买及管理订阅。如未到账，请联系客服，仅提供收据编号，不要发送银行卡资料。","重置密码","登录","个人账户","套餐与 Credits","邮件联系人工客服","关闭"],
    "zh-TW":["幫助與客服","KENJI 專屬客服","免費自助幫助，無需登入。","忘記密碼","開啟重設密碼頁面，檢查收件匣及垃圾郵件。請勿分享密碼或驗證碼。","Google 登入失敗","使用一般瀏覽器並選擇正確的 Google 帳戶。如仍失敗，請聯絡客服，勿提供 Google 密碼。","電子郵件驗證","檢查收件匣及垃圾郵件中的驗證連結。登入後可在個人帳戶查看驗證狀態。","付款與 Credits","前往方案與 Credits 查看購買及管理訂閱。如未入帳，請聯絡客服，僅提供收據編號，勿傳送信用卡資料。","重設密碼","登入","個人帳戶","方案與 Credits","電子郵件聯絡客服","關閉"],
    th:["ความช่วยเหลือ","ฝ่ายช่วยเหลือ KENJI","ช่วยเหลือตนเองฟรี ไม่ต้องเข้าสู่ระบบ","ลืมรหัสผ่าน","เปิดหน้ารีเซ็ตรหัสผ่าน ตรวจสอบกล่องจดหมายและสแปม ห้ามส่งรหัสผ่านหรือรหัสยืนยัน","เข้าสู่ระบบ Google ไม่ได้","ใช้เบราว์เซอร์ปกติและเลือกบัญชี Google ที่ถูกต้อง หากยังไม่ได้ให้ติดต่อฝ่ายช่วยเหลือ ห้ามส่งรหัสผ่าน","ยืนยันอีเมล","ตรวจสอบลิงก์ยืนยันในกล่องจดหมายและสแปม เมื่อเข้าสู่ระบบแล้วตรวจสอบสถานะในบัญชีของฉัน","การชำระเงินและ Credits","เปิดหน้าแพ็กเกจและ Credits เพื่อจัดการการสมัครสมาชิก หาก Credits ไม่เข้า ให้ติดต่อฝ่ายช่วยเหลือพร้อมเลขอ้างอิงใบเสร็จเท่านั้น ห้ามส่งข้อมูลบัตร","รีเซ็ตรหัสผ่าน","เข้าสู่ระบบ","บัญชีของฉัน","แพ็กเกจและ Credits","ติดต่อทางอีเมล","ปิด"],
    es:["Ayuda y soporte","Soporte KENJI","Ayuda gratuita sin iniciar sesión.","Olvidé mi contraseña","Abre la página de restablecimiento. Revisa tu correo y spam. No compartas contraseñas ni códigos.","Problemas con Google","Usa un navegador normal y elige tu cuenta de Google correcta. Si falla, contacta con soporte; nunca compartas tu contraseña.","Verificar correo","Busca el enlace de verificación en tu correo y spam. Si puedes entrar, revisa el estado en Mi cuenta.","Pagos y Credits","Abre Planes y Credits para revisar compras y gestionar suscripciones. Si faltan Credits, contacta con soporte indicando solo la referencia del recibo, nunca los datos de la tarjeta.","Restablecer contraseña","Iniciar sesión","Mi cuenta","Planes y Credits","Contactar por correo","Cerrar"],
    ms:["Bantuan dan sokongan","Sokongan KENJI","Bantuan layan diri percuma tanpa log masuk.","Lupa kata laluan","Buka halaman tetapan semula kata laluan. Semak peti masuk dan spam. Jangan kongsi kata laluan atau kod pengesahan.","Masalah log masuk Google","Gunakan pelayar biasa dan pilih akaun Google yang betul. Jika gagal, hubungi sokongan; jangan kongsi kata laluan.","Pengesahan e-mel","Semak pautan pengesahan dalam peti masuk dan spam. Selepas log masuk, semak status di Akaun Saya.","Bayaran dan Credits","Buka Pelan dan Credits untuk menyemak pembelian dan langganan. Jika Credits belum diterima, hubungi sokongan dengan nombor rujukan resit sahaja. Jangan hantar butiran kad.","Tetapkan semula kata laluan","Log masuk","Akaun Saya","Pelan dan Credits","Hubungi melalui e-mel","Tutup"]
  }[locale];
  const suffix=locale==="en"?"":"."+locale;
  const el=(tag,value)=>{const node=document.createElement(tag);if(value!==undefined)node.textContent=value;return node;};
  const entry=el("button");const avatar=el("img");avatar.src="/assets/ai-kj-mascot.svg";avatar.alt="";avatar.width=48;avatar.height=48;const entryText=el("span");entryText.append(el("strong","AI & KJ"),el("small",copy[0]));const chevron=el("span","›");chevron.className="kj-chevron";chevron.setAttribute("aria-hidden","true");entry.append(avatar,entryText,chevron);entry.setAttribute("aria-label","AI & KJ — "+copy[0]);entry.id="kenji-help-entry";entry.type="button";entry.setAttribute("aria-haspopup","dialog");entry.setAttribute("aria-controls","kenji-help-dialog");
  const dialog=el("dialog");dialog.id="kenji-help-dialog";dialog.setAttribute("aria-labelledby","kenji-help-title");dialog.lang=locale;
  const title=el("h2",locale==="en"?"Smart Tools Support":copy[1].replace("KENJI","Smart Tools"));title.id="kenji-help-title";dialog.append(title,el("p",copy[2]));
  const actions=[["/workspace/forgot-password"+suffix+".html",copy[11]],["/workspace/login"+suffix+".html",copy[12]],["/workspace/account.html",copy[13]],["/workspace/billing.html",copy[14]]];
  for(let i=0;i<4;i++){
    const details=el("details");details.append(el("summary",copy[3+i*2]),el("p",copy[4+i*2]));
    const a=el("a",actions[i][1]);a.href=actions[i][0];details.append(a);dialog.append(details);
  }
  const email=el("a",copy[15]);email.href="mailto:kenjing3073@gmail.com?subject=KENJI%20account%20support";email.className="kenji-help-email";dialog.append(email);
  const close=el("button",copy[16]);close.type="button";close.className="kenji-help-close";dialog.append(close);
  const floatingStyle=el("style");floatingStyle.textContent=`
html body #kenji-help-entry.kenji-help-floating{display:flex!important;position:fixed!important;right:16px!important;bottom:calc(24px + env(safe-area-inset-bottom,0px))!important;left:auto!important;top:auto!important;width:60px!important;height:60px!important;min-width:60px!important;min-height:60px!important;padding:0!important;margin:0!important;border-radius:50%!important;align-items:center!important;justify-content:center!important;background:radial-gradient(#253950,#0b1622)!important;border:2px solid #e0c68f!important;z-index:1000!important;box-shadow:0 0 0 5px #e0c68f22,0 5px 18px #0006!important;touch-action:none!important;box-sizing:border-box!important}
html body #kenji-help-entry.kenji-help-floating>span{display:none!important}html body #kenji-help-entry.kenji-help-floating>img{width:32px!important;height:32px!important;margin:0!important}
#kenji-help-entry:before{content:"AI";position:absolute;top:-5px;left:-5px;background:#e0c68f;color:#14261f;font:bold 11px system-ui;padding:3px 6px;border-radius:10px}#kenji-help-entry:after{content:"";position:absolute;bottom:0;right:0;width:13px;height:13px;border-radius:50%;background:#3fd08f;border:2px solid #0b1622}
html body #kenji-help-entry.kenji-help-floating.dragging{transform:scale(1.12)!important;box-shadow:0 0 0 8px #e0c68f44!important}
#kenji-launch-hint{position:fixed;z-index:1001;width:190px;background:#f4ecdc;color:#14261f;padding:12px;border-radius:16px;font:14px/1.4 system-ui;box-shadow:0 4px 18px #0005;pointer-events:none}
#kenji-launch-hint:after{content:"";position:absolute;right:18px;bottom:-7px;border:8px solid transparent;border-top-color:#f4ecdc;border-bottom:0}
`;document.head.append(floatingStyle);if(authPage){entry.classList.add("kenji-help-auth");const existing=document.querySelector(".auth-help");if(existing){existing.addEventListener("click",event=>{event.preventDefault();entry.click();});dialog.addEventListener("close",()=>existing.focus());}else{(document.querySelector("main .panel")||document.body).append(entry);}}else{entry.classList.add("kenji-help-floating");document.body.append(entry);}entry.setAttribute("aria-label",copy[0]);document.body.append(dialog);
let startY=0,startTop=0,drag=false,suppress=false,hint=null,userTop=null;
function hideHint(){hint?.remove();hint=null;}
function positionHelp(){
 if(authPage)return;
 const view=window.visualViewport;
 const top=(view?.offsetTop||0)+12;
 const right=(view?.offsetLeft||0)+(view?.width||innerWidth);
 const bottom=top-12+(view?.height||innerHeight);
 const dock=[...document.querySelectorAll('.mobile-dock,.kenji-unified-dock,.free-dock')].find(el=>el.offsetHeight && getComputedStyle(el).position==='fixed');
 const limit=Math.min(bottom,dock?.getBoundingClientRect().top??bottom)-entry.offsetHeight-14;
 let y=Math.max(top,Math.min(userTop??limit,limit));
 const x=right-entry.offsetWidth-16;
 const active=document.activeElement;
 if(!drag && active?.matches('input,textarea,select,button,a') && active!==entry){
  const box=active.getBoundingClientRect();
  if(box.right>x && box.bottom>y && box.top<y+entry.offsetHeight)y=Math.max(top,box.top-entry.offsetHeight-10);
 }
 entry.style.setProperty('top',y+'px','important');
 entry.style.setProperty('right',Math.max(12,innerWidth-right+16)+'px','important');
 entry.style.setProperty('bottom','auto','important');
}
entry.addEventListener('pointerdown',ev=>{
 if(authPage||ev.button!==0)return;
 hideHint();startY=ev.clientY;startTop=entry.getBoundingClientRect().top;
 drag=false;suppress=false;entry.setPointerCapture(ev.pointerId);
});
entry.addEventListener('pointermove',ev=>{
 if(!entry.hasPointerCapture(ev.pointerId))return;
 const dy=ev.clientY-startY;
 if(Math.abs(dy)>6)drag=true;
 if(drag){entry.classList.add('dragging');userTop=startTop+dy;positionHelp();}
});
function endDrag(){suppress=drag;entry.classList.remove('dragging');drag=false;}
entry.addEventListener('pointerup',endDrag);
entry.addEventListener('pointercancel',endDrag);
for(const event of ['resize','load','focusin','focusout'])window.addEventListener(event,positionHelp);
for(const event of ['resize','scroll'])window.visualViewport?.addEventListener(event,()=>{hideHint();positionHelp()});
positionHelp();
entry.addEventListener("click",()=>{hideHint();if(suppress){suppress=false;return;}if(typeof dialog.showModal==="function")dialog.showModal();else dialog.setAttribute("open","");});
try{if(!localStorage.getItem("smart-tools-launch-hint-v1")){setTimeout(()=>{if(locale!=="en"||authPage||entry.getBoundingClientRect().top<140||dialog.open||localStorage.getItem("smart-tools-launch-hint-v1"))return;localStorage.setItem("smart-tools-launch-hint-v1","1");hint=el("div");hint.id="kenji-launch-hint";hint.append(el("strong","Need help? Tap to chat."),el("div","Drag me up or down to move."));const rect=entry.getBoundingClientRect();hint.style.right="16px";hint.style.bottom=(innerHeight-rect.top+10)+"px";document.body.append(hint);setTimeout(hideHint,6000);document.addEventListener("pointerdown",hideHint,{once:true});},2000);}}catch{}
  close.addEventListener("click",()=>{if(typeof dialog.close==="function")dialog.close();else{dialog.removeAttribute("open");entry.focus();}});
  dialog.addEventListener("close",()=>entry.focus());
})();

/* Independent, free KENJI support. No chat content is saved locally. */
(() => {
 const dialog=document.getElementById("kenji-help-dialog"); if(!dialog)return;
 const lang=dialog.lang||"en";const visible=()=>dialog.open;
 const words={
 en:["AI support","Ask about Smart Tools…","Send","My Credits & orders","Human support ticket","Contact email (for guests)","Describe the issue","Submit ticket","I agree to external AI processing and support ticket storage. Do not share passwords, codes, card numbers or other sensitive data.","Request failed. Use the help links or email support.","Ticket reference","Available Credits","Subscription","Orders (sample)","Working…","No orders found","Sign in and verify email to view your own account.","Guest emails are not verified. Staff must confirm identity before account changes."],
 "zh-CN":["AI 专属客服","请输入 Smart Tools 使用问题","发送","我的 Credits 与订单","人工客服工单","联系邮箱（访客）","描述遇到的问题","提交工单","我同意：AI 问题会发送给外部 AI 服务商；工单会保存供人工客服处理。请勿输入密码、验证码、银行卡号或敏感资料。","请求失败，请使用自助帮助或邮件客服。","工单编号","可用 Credits","订阅","订单（抽样）","处理中…","暂无订单","请登录并验证邮箱后查询自己的账户。","访客邮箱未验证，账户变更须由人工核实身份。"],
 "zh-TW":["AI 專屬客服","請輸入 Smart Tools 使用問題","傳送","我的 Credits 與訂單","人工客服工單","聯絡信箱（訪客）","描述遇到的問題","提交工單","我同意：AI 問題會傳送給外部 AI 服務商；工單會保存供人工客服處理。請勿輸入密碼、驗證碼、信用卡號或敏感資料。","請求失敗，請使用自助幫助或電子郵件客服。","工單編號","可用 Credits","訂閱","訂單（抽樣）","處理中…","暫無訂單","請登入並驗證電子郵件後查詢自己的帳戶。","訪客信箱未驗證，帳戶變更須由人工核實身分。"],
 th:["AI ช่วยเหลือ","ถามเกี่ยวกับ Smart Tools","ส่ง","Credits และคำสั่งซื้อของฉัน","ส่งเรื่องให้เจ้าหน้าที่","อีเมลติดต่อ (ผู้เยี่ยมชม)","อธิบายปัญหา","ส่งเรื่อง","ฉันยอมรับว่าคำถามจะส่งไปยังผู้ให้บริการ AI ภายนอก และเรื่องร้องขอจะเก็บไว้ให้เจ้าหน้าที่ ห้ามกรอกรหัสผ่าน รหัสยืนยัน หรือข้อมูลบัตร","คำขอล้มเหลว โปรดใช้เมนูช่วยเหลือหรืออีเมล","หมายเลขเรื่อง","Credits ที่ใช้ได้","การสมัครสมาชิก","คำสั่งซื้อ (ตัวอย่าง)","กำลังดำเนินการ…","ไม่พบคำสั่งซื้อ","เข้าสู่ระบบและยืนยันอีเมลก่อนดูบัญชี","อีเมลผู้เยี่ยมชมยังไม่ผ่านการยืนยัน"],
 es:["Asistente IA","Pregunta sobre Smart Tools","Enviar","Mis Credits y pedidos","Solicitud de soporte humano","Correo de contacto (invitados)","Describe el problema","Enviar solicitud","Acepto: las preguntas se envían a un proveedor de IA externo y las solicitudes se guardan para soporte humano. No incluyas contraseñas, códigos ni datos de tarjetas.","Error. Usa la ayuda o contacta por correo.","Referencia de solicitud","Credits disponibles","Suscripción","Pedidos (muestra)","Procesando…","No hay pedidos","Inicia sesión y verifica tu correo para consultar tu cuenta.","El correo de invitado no está verificado."],
 ms:["Pembantu AI","Tanya tentang Smart Tools","Hantar","Credits dan pesanan saya","Tiket sokongan manusia","E-mel hubungan (tetamu)","Terangkan masalah","Hantar tiket","Saya bersetuju: soalan dihantar kepada penyedia AI luar dan tiket disimpan untuk sokongan manusia. Jangan masukkan kata laluan, kod atau butiran kad.","Permintaan gagal. Guna bantuan atau e-mel.","Rujukan tiket","Credits tersedia","Langganan","Pesanan (sampel)","Sedang diproses…","Tiada pesanan","Log masuk dan sahkan e-mel untuk menyemak akaun sendiri.","E-mel tetamu belum disahkan."]
 }[lang]||null;
 const locale=words?lang:"en";const t=words||["AI support","Ask about Smart Tools…","Send","My Credits & orders","Human support ticket","Contact email (for guests)","Describe the issue","Submit ticket","I agree: AI questions go to an external AI provider; tickets are saved for human support. Do not enter passwords, codes or card numbers.","Request failed. Use the help links or email support.","Ticket reference","Available Credits","Subscription","Orders (sample)","Working…","No orders found","Sign in and verify email to view your own account.","Guest emails are not verified."];
 const e=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 const button=label=>{const b=e("button",label);b.type="button";return b;};
 const consent=e("input");consent.type="checkbox";consent.id="kenji-support-consent";
 const label=e("label",t[8]);label.prepend(consent);
 const section=e("section");section.className="kenji-support-live";if(locale!=="en")section.append(e("h3",t[0]));section.append(label);
 const ask=e("textarea");ask.placeholder=t[1];ask.setAttribute("aria-label",t[1]);ask.maxLength=800;ask.rows=3;ask.className="kenji-support-question";
 const ticketStatusLabels={en:"My support tickets", "zh-CN":"我的客服工单","zh-TW":"我的客服工單",th:"เรื่องช่วยเหลือของฉัน",es:"Mis solicitudes",ms:"Tiket saya"};const ticketStates={en:["Open","Resolved","No tickets found"],"zh-CN":["待处理","已解决","暂无工单"],"zh-TW":["待處理","已解決","暫無工單"],th:["เปิด","แก้ไขแล้ว","ไม่พบเรื่อง"],es:["Abierto","Resuelto","Sin solicitudes"],ms:["Terbuka","Selesai","Tiada tiket"]};const send=button(t[2]),account=button(t[3]),myTickets=button(ticketStatusLabels[locale]);const controls=e("div");controls.className="kenji-support-actions";controls.append(send);const log=e("div");log.className="kenji-support-log";log.setAttribute("role","status");log.setAttribute("aria-live","polite");
 const ticket=e("details");ticket.append(e("summary",t[4]),e("p",t[17]));const contact=e("input");contact.type="email";contact.placeholder=t[5];contact.setAttribute("aria-label",t[5]);contact.maxLength=254;
 const description=e("textarea");description.placeholder=t[6];description.setAttribute("aria-label",t[6]);description.maxLength=1200;description.rows=3;const submit=button(t[7]);ticket.append(contact,description,submit);
 const shortcuts=e("div");shortcuts.className="kenji-support-shortcuts";const suffix=locale==="en"?"":"."+locale;for(const [href,label] of [["/workspace/forgot-password"+suffix+".html",dialog.querySelector("details a")?.textContent||"Reset password"],["/workspace/login"+suffix+".html",dialog.querySelectorAll("details a")[1]?.textContent||"Sign in"],["/workspace/billing.html",dialog.querySelectorAll("details a")[3]?.textContent||"Plans & Credits"]]){const a=e("a",label);a.href=href;shortcuts.append(a);}const moreLabels={en:"Account & other help","zh-CN":"账户与更多帮助","zh-TW":"帳戶與更多幫助",th:"บัญชีและความช่วยเหลือเพิ่มเติม",es:"Cuenta y más ayuda",ms:"Akaun dan bantuan lanjut"};const more=e("details");more.className="kenji-help-more";more.append(e("summary",moreLabels[locale]),account,myTickets,shortcuts,ticket);for(const item of [...dialog.querySelectorAll(":scope > details")])more.append(item);const topicWords={en:["Choose a quick question or type your own.","AI Features","Plans & Credits","Free Tools","Account","Other","Change topic","Hi! I'm the Smart Tools AI assistant. What can I help you with?"],"zh-CN":["请选择问题类别","AI 回复与功能","订阅与积分","免费商务工具","登录与账户","其他问题","更换类别","你好！我是 Smart Tools AI 助手，有什么可以帮你？"],"zh-TW":["請選擇問題類別","AI 回覆與功能","訂閱與積分","免費商務工具","登入與帳戶","其他問題","更換類別","你好！我是 Smart Tools AI 助手，有什麼可以幫你？"],ms:["Pilih topik","Balasan & ciri AI","Langganan & kredit","Alat percuma","Log masuk & akaun","Soalan lain","Tukar topik","Hai! Saya pembantu Smart Tools."],es:["Elige un tema","Respuestas y funciones de IA","Suscripciones y créditos","Herramientas gratuitas","Inicio de sesión y cuenta","Otras preguntas","Cambiar tema","¡Hola! Soy el asistente de Smart Tools."],th:["เลือกหัวข้อ","การตอบกลับและฟีเจอร์ AI","การสมัครสมาชิกและเครดิต","เครื่องมือฟรี","การเข้าสู่ระบบและบัญชี","คำถามอื่น","เปลี่ยนหัวข้อ","สวัสดี! ฉันคือผู้ช่วย Smart Tools"]};const tw=topicWords[locale]||topicWords.en;const topics=e("div");topics.className="kenji-topic-picker";topics.setAttribute("role","group");topics.setAttribute("aria-label",tw[0]);const chat=e("div");chat.className="kenji-topic-chat";chat.hidden=false;const selected=e("p");const back=button(tw[6]);let topic="";const topicKeys=["AI reply and features","Subscriptions and credits","Free business tools","Login and account","Other questions"];const suggestions=["How do AI replies work?","How do subscriptions and AI Credits work?","How do I use the free tools?","How do I sign in or verify my email?",""];function resetTopic(){topic="";topics.hidden=false;chat.hidden=false;ask.value="";log.textContent="";}for(let i=0;i<5;i++){const b=button(tw[i+1]);b.addEventListener("click",()=>{if(busy)return;topic=topicKeys[i];selected.textContent=tw[i+1];topics.hidden=false;chat.hidden=false;ask.value=locale==="en"?(suggestions[i]||"What other help is available?"):tw[i+1];log.textContent="";if(consent.checked){send.click();}else{note.hidden=false;note.style.fontWeight="bold";consent.focus();}});topics.append(b);}back.addEventListener("click",()=>{if(!busy){history=[];resetTopic();topics.querySelector("button")?.focus();}});chat.append(ask,controls,log,more);section.append(label,topics,chat);if(locale==="en"){const guide=e("div");guide.className="smart-help-guide";for(const [heading,lines] of [["Free tools",["All 12 free tools run in your browser and are available without signing in."]],["Need help?",["Open a support ticket, or email our support team.","Chat with the AI for general questions. Chatting does not use credits.","Trouble signing in? Use the links on the account page."]],["Plans & AI Credits",["Free plan: $0, includes all 12 free tools.","Paid plans (Lite, Pro, Pro+, Ultra): billed monthly or yearly, with more features, higher limits and AI Credits."]]]){guide.append(e("strong",heading));if(lines.length===1)guide.append(e("p",lines[0]));else{const ul=e("ul");for(const line of lines)ul.append(e("li",line));guide.append(ul);}}more.querySelector("summary").after(guide);}const note=e("p",locale==="en"?"Tick the box to start chatting.":t[8]);note.className="smart-consent-note";label.after(note);function syncConsent(){ask.disabled=!consent.checked;send.disabled=!consent.checked||busy;note.hidden=consent.checked;}consent.addEventListener("change",syncConsent);ask.disabled=true;send.disabled=true;const topicStyle=e("style");topicStyle.textContent=`
#kenji-help-dialog{box-sizing:border-box!important;width:min(480px,calc(100% - 32px))!important;max-height:calc(100dvh - 32px)!important;overflow:auto!important;padding:22px 18px!important;border:1px solid #c9a96a!important;border-radius:24px!important;background:linear-gradient(#1d3550,#0b1622)!important;color:#f4ecdc!important;font:14px/1.5 Inter,system-ui,sans-serif!important}
#kenji-help-dialog h2{font-size:26px!important;color:#e8cf98!important;margin:0!important}#kenji-help-dialog p{margin:6px 0!important;color:#c4d3d0!important}#kenji-help-dialog [hidden]{display:none!important}#kenji-help-dialog .kenji-topic-picker{display:flex!important;flex-wrap:wrap;gap:6px!important}#kenji-help-dialog .kenji-topic-picker>p{width:100%;margin:4px 0!important}#kenji-help-dialog .kenji-topic-picker>p:first-child{background:#16273a;border-radius:16px;padding:10px;color:#f4ecdc!important}
#kenji-help-dialog .kenji-topic-picker button{width:auto!important;min-height:44px!important;padding:0 16px!important;border-radius:22px!important;border:1px solid #e0c68f!important;background:transparent!important;color:#e8cf98!important;font-size:14px!important}
#kenji-help-dialog .kenji-support-live label{display:flex!important;align-items:flex-start;gap:8px;font-size:14px!important}#kenji-support-consent{width:22px!important;height:22px!important;flex:none;accent-color:#2f8a64}#kenji-help-dialog .smart-consent-note{color:#e8cf98!important;font-size:14px!important}
#kenji-help-dialog textarea{box-sizing:border-box!important;min-height:48px!important;width:100%!important;background:#0b1622!important;color:#f4ecdc!important;border:1px solid #2a3d52!important;border-radius:12px!important;font-size:14px!important}#kenji-help-dialog .kenji-support-actions button{width:100%!important;min-height:48px!important;background:#e0c68f!important;color:#14261f!important;font-weight:bold!important;border-radius:12px!important}#kenji-help-dialog button:disabled{opacity:.55}
#kenji-help-dialog .kenji-help-email{display:block!important;text-align:center;color:#e8cf98!important;text-decoration:underline!important;margin:10px 0!important}#kenji-help-dialog .kenji-help-close{position:sticky;bottom:0;width:100%!important;min-height:46px!important;background:#172a3f!important;border:1px solid #4d8f72!important;color:#f4ecdc!important;border-radius:12px!important}#kenji-help-dialog summary{color:#e8cf98!important;min-height:44px;cursor:pointer}#kenji-help-dialog .kenji-support-log:empty{display:none!important}#kenji-help-dialog .smart-help-guide strong{color:#e8cf98}#kenji-help-dialog .smart-help-guide ul{padding-left:20px;margin:6px 0 12px}#kenji-help-dialog .smart-help-guide{font-size:14px;line-height:1.5}#kenji-help-dialog .kenji-help-more>summary{list-style:none}#kenji-help-dialog .kenji-help-more>summary:before{content:"›";display:inline-block;margin-right:8px}#kenji-help-dialog .kenji-help-more[open]>summary:before{transform:rotate(90deg)}@media(max-width:760px){html body:has(.mobile-dock) #kenji-help-entry.kenji-help-floating{bottom:calc(90px + env(safe-area-inset-bottom,0px))!important}}
`;document.head.append(topicStyle);const override=e("style");override.textContent=`html body dialog#kenji-help-dialog section.kenji-support-live{background:transparent!important;background-image:none!important;border:0!important;padding:0!important;box-shadow:none!important;color:#f4ecdc!important}html body dialog#kenji-help-dialog section.kenji-support-live label{color:#f4ecdc!important;-webkit-text-fill-color:#f4ecdc!important}html body dialog#kenji-help-dialog section.kenji-support-live .kenji-topic-picker{display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;gap:6px!important}html body dialog#kenji-help-dialog section.kenji-support-live .kenji-topic-picker button{display:inline-flex!important;flex:0 0 auto!important;width:auto!important;min-width:0!important;min-height:44px!important;height:auto!important;margin:0!important;padding:0 14px!important;background:transparent!important;background-image:none!important;border:1px solid #e0c68f!important;border-radius:22px!important;color:#e8cf98!important;-webkit-text-fill-color:#e8cf98!important;font-size:14px!important;box-shadow:none!important}html body dialog#kenji-help-dialog section.kenji-support-live p.smart-consent-note{color:#e8cf98!important;-webkit-text-fill-color:#e8cf98!important}html body dialog#kenji-help-dialog section.kenji-support-live .kenji-topic-picker p{color:#f4ecdc!important;-webkit-text-fill-color:#f4ecdc!important}html body dialog#kenji-help-dialog section.kenji-support-live .kenji-support-actions button{background:#e0c68f!important;background-image:none!important;color:#14261f!important;-webkit-text-fill-color:#14261f!important}html body dialog#kenji-help-dialog .kenji-help-close{position:static!important;margin-top:8px!important}html body dialog#kenji-help-dialog section.kenji-support-live textarea{background:#0b1622!important;color:#f4ecdc!important;-webkit-text-fill-color:#f4ecdc!important}html body dialog#kenji-help-dialog section.kenji-support-live textarea::placeholder{color:#c4d3d0!important;-webkit-text-fill-color:#c4d3d0!important}
html body dialog#kenji-help-dialog{background:#07182c!important;background-image:none!important;color:#F4F7F8!important;-webkit-text-fill-color:#F4F7F8!important;color-scheme:dark}
html body dialog#kenji-help-dialog :is(h2,h3,p,label,li,span){color:#F4F7F8!important;-webkit-text-fill-color:#F4F7F8!important}
html body dialog#kenji-help-dialog :is(details,.kenji-support-log,.smart-help-guide){background:#102846!important;color:#F4F7F8!important;-webkit-text-fill-color:#F4F7F8!important}
html body dialog#kenji-help-dialog :is(input:not([type=checkbox]),textarea,select){background:#07182c!important;color:#F4F7F8!important;-webkit-text-fill-color:#F4F7F8!important;caret-color:#E5C58A!important}
html body dialog#kenji-help-dialog :is(input,textarea)::placeholder{color:#B8CDD1!important;-webkit-text-fill-color:#B8CDD1!important;opacity:1}
html body dialog#kenji-help-dialog :is(a,summary){color:#E5C58A!important;-webkit-text-fill-color:#E5C58A!important}
html body dialog#kenji-help-dialog button{background:#E5C58A!important;background-image:none!important;color:#07182c!important;-webkit-text-fill-color:#07182c!important}
html body dialog#kenji-help-dialog button span{color:inherit!important;-webkit-text-fill-color:currentColor!important}
html body #kenji-launch-hint{background:#F3EBDD!important;color:#17202b!important;-webkit-text-fill-color:#17202b!important}
html body #kenji-launch-hint :is(strong,div){color:#17202b!important;-webkit-text-fill-color:#17202b!important;opacity:1!important}
`;document.head.append(override);ask.style.setProperty("background","#0b1622","important");ask.style.setProperty("background-image","none","important");ask.style.setProperty("color","#ffffff","important");ask.style.setProperty("-webkit-text-fill-color","#ffffff","important");ask.style.setProperty("caret-color","#ffffff","important");ask.style.setProperty("font-size","16px","important");more.style.setProperty("background","#102846","important");more.style.setProperty("background-image","none","important");more.style.setProperty("color","#f4ecdc","important");const fix=e("style");fix.textContent=`html body #kenji-help-dialog .kenji-support-live :is(input:not([type=checkbox]),textarea){background:#0b1622!important;background-image:none!important;color:#fff!important;-webkit-text-fill-color:#fff!important;caret-color:#fff!important;font-size:16px!important}html body #kenji-help-dialog .kenji-support-live :is(input,textarea)::placeholder{color:#b9cbd0!important;-webkit-text-fill-color:#b9cbd0!important}html body #kenji-help-dialog details,html body #kenji-help-dialog details summary{background:#102846!important;background-image:none!important;color:#e8cf98!important;-webkit-text-fill-color:#e8cf98!important}html body #kenji-help-dialog .kenji-topic-picker button{align-items:center!important;justify-content:center!important}`;document.head.append(fix);
 const compact=e("style");
 compact.textContent=`
html body dialog#kenji-help-dialog[open] {
  width: min(410px, calc(100% - 28px)) !important;
  max-height: 84dvh !important;
  padding: 14px !important;
  border-radius: 16px !important;
}
html body dialog#kenji-help-dialog h2 { font-size: 20px !important; line-height: 1.2 !important; }
html body dialog#kenji-help-dialog > p { font-size: 13px !important; margin: 4px 0 !important; }
html body dialog#kenji-help-dialog section.kenji-support-live label { font-size: 13px !important; line-height: 1.35 !important; font-weight: 400 !important; }
html body dialog#kenji-help-dialog section.kenji-support-live .kenji-topic-picker button {
  padding: 4px 5px !important;
  min-height: 36px !important;
  background: transparent !important;
  border: 0 !important;
  border-radius: 4px !important;
  color: #a1e0ff !important;
  -webkit-text-fill-color: currentColor !important;
  text-decoration: underline;
  text-underline-offset: 3px;
}
html body dialog#kenji-help-dialog textarea.kenji-support-question {
  min-height: 100px !important;
  resize: vertical;
  padding: 10px !important;
}
html body dialog#kenji-help-dialog .kenji-support-actions button {
  min-height: 44px !important;
  background: #52b7ff !important;
  color: #07182c !important;
  -webkit-text-fill-color: #07182c !important;
}
html body dialog#kenji-help-dialog button.kenji-help-close {
  min-height: 44px !important;
  background: #173b65 !important;
  color: #edf7ff !important;
  -webkit-text-fill-color: #edf7ff !important;
  border-color: #476f98 !important;
}
html body dialog#kenji-help-dialog .kenji-help-email { margin: 6px 0 !important; font-size: 13px !important; }
`;
 document.head.append(compact);
 dialog.insertBefore(section,dialog.querySelector(".kenji-help-email"));
 let busy=false, generation=0, history=[], trackedUid=null,ticketCursor=null;const nextLabels={en:"Next page","zh-CN":"下一页","zh-TW":"下一頁",th:"หน้าถัดไป",es:"Página siguiente",ms:"Halaman seterusnya"};const nextTickets=button(nextLabels[locale]);nextTickets.hidden=true;log.after(nextTickets);
 let privateAuth=null;
 async function currentAuth(){
   // Public chat/tickets never require Firebase import or a token.
   const f=await (await import("/assets/kenji-tool-session.mjs")).getToolSession();await f.authReady;
   if(typeof f.auth.authStateReady==="function")await f.auth.authStateReady();
   if(!privateAuth){privateAuth=f.auth;trackedUid=f.auth.currentUser?.uid||null;f.onAuthStateChanged(f.auth,u=>{const uid=u?.uid||null;if(uid!==trackedUid){trackedUid=uid;generation++;log.textContent="";history=[];ticketCursor=null;nextTickets.hidden=true;description.value="";contact.value="";ask.value="";}});}
   return f.auth.currentUser;
 }
 async function request(body,authRequired=false){
   const headers={"Content-Type":"application/json"};
   let requestedUid=null;
   if(authRequired){const u=await currentAuth();if(!u?.emailVerified)throw Error(t[16]);requestedUid=u.uid;headers.Authorization="Bearer "+await u.getIdToken(true);if(privateAuth?.currentUser?.uid!==requestedUid)throw Error(t[16]);}
   const r=await fetch("/api/kenji-support",{method:"POST",headers,body:JSON.stringify(body),cache:"no-store"});
   const data=await r.json().catch(()=>({}));if(authRequired&&privateAuth?.currentUser?.uid!==requestedUid)throw Error(t[16]);if(!r.ok)throw Error(t[9]+(locale==="en"&&data.error?" "+data.error:""));return data;
 }
 async function run(task){if(busy)return;const start=generation;nextTickets.hidden=true;busy=true;for(const b of [send,account,myTickets,submit,nextTickets])b.disabled=true;log.textContent=t[14];try{await task();}catch(err){if(start===generation&&visible())log.textContent=err.message||t[9];}finally{busy=false;for(const b of [send,account,myTickets,submit,nextTickets])b.disabled=false;syncConsent();}}
 send.addEventListener("click",()=>run(async()=>{if(!consent.checked||!ask.value.trim())throw Error(t[8]);const question=ask.value;const v=generation;let signed=false;if(!/^\/workspace\/(login|signup|forgot-password)/.test(location.pathname)){try{signed=Boolean((await currentAuth())?.emailVerified);}catch{}}if(v!==generation||!visible())return;const d=await request({action:"chat",locale,message:(topic?"Topic: "+topic+"\\n":"")+question,history,consent:true},signed);if(v!==generation||!visible())return;history=[...history,question].slice(-2);log.textContent=String(d.reply||"").replace(/\*\*([^*]+)\*\*/g,"$1").replace(/`([^`]+)`/g,"$1");ask.value="";window.dispatchEvent(new CustomEvent("kenji:feedback-success",{detail:{feature:"ai_support"}}));}));
 account.addEventListener("click",()=>run(async()=>{const v=generation;const d=await request({action:"account"},true);if(v!==generation||!visible())return;log.textContent=t[11]+": "+d.balance+(d.debt?" · Debt: "+d.debt:"")+"\n"+t[12]+": "+d.subscription+"\n"+t[13]+" · "+d.environment+"\n"+(d.orders.length?d.orders.map(o=>[o.id,o.type,o.status,o.amount===null?"":(o.amount/100).toFixed(2)+" "+(o.currency||""),o.createdAt?.slice(0,10)||""].join(" · ")).join("\n"):t[15]);window.dispatchEvent(new CustomEvent("kenji:feedback-success",{detail:{feature:"credits"}}));}));
 async function loadTickets(cursor){const v=generation;const d=await request({action:"my_tickets",cursor},true);if(v!==generation||!visible())return;const labels=ticketStates[locale];log.textContent=d.tickets.length?d.tickets.map(x=>x.id+" · "+(x.status==="closed"?labels[1]:labels[0])+" · "+(x.createdAt?.slice(0,10)||"")).join("\n"):labels[2];ticketCursor=d.nextCursor;nextTickets.hidden=!ticketCursor;}myTickets.addEventListener("click",()=>run(()=>loadTickets(null)));nextTickets.addEventListener("click",()=>{if(ticketCursor)void run(()=>loadTickets(ticketCursor));});
 submit.addEventListener("click",()=>run(async()=>{if(!consent.checked||!description.value.trim())throw Error(t[8]);const v=generation;let signed=false;try{const u=await currentAuth();signed=Boolean(u?.emailVerified);}catch{}if(v!==generation||!visible())return;if(!signed&&!contact.validity.valid||!signed&&!contact.value.trim())throw Error(t[5]);const d=await request({action:"ticket",message:description.value,contact:signed?"":contact.value,consent:true},signed);if(v!==generation||!visible())return;log.textContent=t[10]+": "+d.id;description.value="";contact.value="";ticket.open=false;window.dispatchEvent(new CustomEvent("kenji:feedback-success",{detail:{feature:"ai_support"}}));}));
 dialog.addEventListener("close",()=>{generation++;history=[];ticketCursor=null;nextTickets.hidden=true;more.open=false;log.textContent="";ask.value="";description.value="";contact.value="";consent.checked=false;resetTopic();syncConsent();});
})();

/* Match the visible brand label on all localized auth pages. */
for(const brand of document.querySelectorAll("a.brand")){if(brand.querySelector(".kenji-official-logo"))continue;if(!/KENJI/i.test(brand.textContent))continue;const logo=document.createElement("img");logo.className="kenji-official-logo";logo.src="/assets/kenji-official-brand.svg";logo.alt="KENJI Smart Tools";logo.width=520;logo.height=126;brand.classList.add("kenji-official-brand");brand.setAttribute("aria-label","KENJI Smart Tools");brand.replaceChildren(logo);}

/* Shared localized authentication pages: Facebook support links, no automatic rating invitation on sign-in forms. */
if(/^\/workspace\/(?:login|signup|forgot-password)(?:\.(?:ms|es|th|zh-CN|zh-TW))?\.html$/.test(location.pathname)){const css=document.createElement("link");css.rel="stylesheet";css.href="/assets/kenji-feedback.css";document.head.append(css);const script=document.createElement("script");script.src="/assets/kenji-feedback.js";script.defer=true;document.body.append(script);}
