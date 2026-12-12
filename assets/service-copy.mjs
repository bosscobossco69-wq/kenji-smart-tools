import {getLocale,languages,setLocale} from './kenji-locale.mjs';
const lang=getLocale();
const col=['en','zh-CN','zh-TW','es','th','ms'].indexOf(lang);
const selector=document.querySelector('#service-language');
if(selector){
 selector.setAttribute('aria-label',['Language','语言','語言','Idioma','ภาษา','Bahasa'][col]);
 for(const [code,label] of Object.entries(languages))selector.add(new Option(label,code,false,lang===code));
 selector.onchange=()=>{setLocale(selector.value);location.reload()};
}
const rows=`Prices are in USD and start at the amounts shown. Listed package prices are charged at checkout. Final requirements, delivery timelines and revision scope will be agreed during onboarding. Domain registration, paid hosting and third-party subscriptions are not included. Selecting a package opens secure Stripe Checkout for a one-time payment. After confirmed payment, your package is activated and you can submit project requirements immediately. A completed custom website is delivered later after scope and timing are agreed.|所示为美元起价，结账时按所选套餐标价一次性通过 Stripe 支付。付款确认后套餐即生效，可立即提交需求。项目启动时双方确认最终需求、交付时间和修改范围，之后交付定制网站。费用不含域名注册、付费托管或第三方订阅。|所示為美元起價，結帳時依所選方案標價透過 Stripe 一次付清。確認付款後方案即生效，可立即提交需求。專案啟動時雙方確認最終需求、交付時間和修改範圍，之後交付客製網站。費用不含網域註冊、付費主機或第三方訂閱。|Los precios iniciales se expresan en USD. Stripe cobra una sola vez el importe indicado para el paquete. Al confirmar el pago, se activa el paquete y puedes enviar tus requisitos. Al iniciar el proyecto acordaremos los requisitos finales, los plazos y las revisiones antes de entregar la web personalizada. No se incluyen el registro del dominio, el alojamiento de pago ni las suscripciones externas.|ราคาเริ่มต้นเป็นดอลลาร์สหรัฐ ชำระครั้งเดียวผ่าน Stripe ตามราคาแพ็กเกจที่แสดง เมื่อยืนยันการชำระเงินแล้ว แพ็กเกจจะเปิดใช้งานและส่งรายละเอียดได้ทันที เราจะตกลงข้อกำหนด กำหนดส่ง และขอบเขตการแก้ไขเมื่อเริ่มงาน ก่อนส่งมอบเว็บไซต์ภายหลัง ไม่รวมค่าจดโดเมน โฮสติ้งแบบเสียเงิน และการสมัครบริการภายนอก|Harga permulaan dalam USD. Stripe mengenakan bayaran sekali sahaja mengikut harga pakej yang tertera. Selepas bayaran disahkan, pakej diaktifkan dan anda boleh menghantar keperluan dengan segera. Keperluan akhir, jadual penghantaran dan skop pindaan dipersetujui pada awal projek sebelum laman diserahkan kemudian. Pendaftaran domain, pengehosan berbayar dan langganan pihak ketiga tidak termasuk.
How to start your website project|如何开始建站项目|如何開始架站專案|Cómo iniciar tu proyecto web|วิธีเริ่มโครงการเว็บไซต์|Cara memulakan projek laman web
Choose the package that matches your business goals. Prepare your brand name, preferred pages, content and any reference designs. Discuss the final scope, price and delivery arrangements with us before payment. Website design services are separate from AI Credits and subscriptions.|选择符合业务目标的套餐，准备品牌名称、页面、内容和参考设计。付款前请与我们确认范围、价格及交付安排。建站服务与 AI 积分和订阅分开。|選擇符合業務目標的方案，準備品牌名稱、頁面、內容和參考設計。付款前請與我們確認範圍、價格及交付安排。架站服務與 AI 點數和訂閱分開。|Elige el paquete adecuado. Prepara la marca, páginas, contenido y diseños de referencia. Antes de pagar acuerda alcance, precio y entrega. El diseño web es independiente de los créditos y suscripciones de IA.|เลือกแพ็กเกจที่ตรงเป้าหมาย เตรียมชื่อแบรนด์ หน้า เนื้อหาและตัวอย่าง ตกลงขอบเขต ราคาและการส่งมอบก่อนชำระ บริการเว็บแยกจากเครดิตและสมาชิก AI|Pilih pakej yang sesuai. Sediakan jenama, halaman, kandungan dan rujukan reka bentuk. Sahkan skop, harga dan penghantaran sebelum membayar. Reka bentuk web berasingan daripada kredit dan langganan AI.
Compare AI tools and Credits plans|比较 AI 工具和积分方案|比較 AI 工具與點數方案|Comparar herramientas y planes de IA|เปรียบเทียบเครื่องมือและแผน AI|Bandingkan alat AI dan pelan kredit
Explore AI customer reply drafting|体验 AI 客户回复|體驗 AI 客戶回覆|Explorar respuestas de IA a clientes|ลองร่างคำตอบลูกค้าด้วย AI|Terokai draf balasan pelanggan AI
Business type, pages or features you need. Please do not include passwords, card details or other sensitive information.|描述业务类型、页面或功能。请勿提供密码、银行卡或其他敏感资料。|描述業務類型、頁面或功能。請勿提供密碼、銀行卡或其他敏感資料。|Describe tu negocio, páginas o funciones. No incluyas contraseñas, tarjetas ni información sensible.|ระบุธุรกิจ หน้าเว็บหรือฟีเจอร์ ห้ามใส่รหัสผ่าน ข้อมูลบัตรหรือข้อมูลอ่อนไหว|Terangkan perniagaan, halaman atau ciri. Elakkan kata laluan, maklumat kad atau data sensitif.
Sending your enquiry…|正在发送咨询…|正在傳送詢問…|Enviando consulta…|กำลังส่งคำถาม…|Menghantar pertanyaan…
Received|已收到咨询，未扣款。我们会审核你的需求。编号|已收到詢問，未扣款。我們會審核你的需求。編號|Consulta recibida sin cargo. Revisaremos tu solicitud. Referencia|รับคำถามแล้ว ไม่มีการเรียกเก็บ เราจะตรวจสอบคำขอ รหัส|Pertanyaan diterima tanpa caj. Kami akan menyemak permintaan. Rujukan
Send failed|发送失败，可直接发邮件给客服。|傳送失敗，可直接寄信給客服。|No se pudo enviar. Escribe al equipo de soporte.|ส่งไม่สำเร็จ ส่งอีเมลถึงฝ่ายช่วยเหลือได้โดยตรง|Gagal dihantar. E-mel terus kepada sokongan.
Opening secure Stripe Checkout…|正在打开 Stripe 安全结账页面…|正在開啟 Stripe 安全結帳頁面…|Abriendo el pago seguro de Stripe…|กำลังเปิดหน้าชำระเงิน Stripe…|Membuka pembayaran selamat Stripe…
Checkout is unavailable.|暂时无法结账，请稍后再试。|暫時無法結帳，請稍後再試。|Pago no disponible. Inténtalo más tarde.|ยังชำระไม่ได้ โปรดลองภายหลัง|Pembayaran tidak tersedia. Cuba lagi nanti.
Unexpected payment destination.|付款地址异常，已停止跳转。|付款網址異常，已停止轉址。|Destino de pago inesperado. Redirección bloqueada.|ปลายทางชำระผิดปกติ จึงหยุดการเปลี่ยนหน้า|Destinasi bayaran tidak dijangka. Ubah hala disekat.
Do not pay again while confirmation is pending. If you need help, contact|等待确认期间请勿重复付款。如需帮助，请联系|等待確認期間請勿重複付款。如需協助，請聯絡|No vuelvas a pagar mientras esperas la confirmación. Si necesitas ayuda, contacta con|อย่าชำระซ้ำระหว่างรอยืนยัน หากต้องการความช่วยเหลือโปรดติดต่อ|Jangan bayar lagi sementara menunggu pengesahan. Jika perlu, hubungi
Payment successful|付款成功|付款成功|Pago correcto|ชำระเงินสำเร็จ|Bayaran berjaya
Subscription activated|订阅已激活|訂閱已啟用|Suscripción activada|เปิดใช้สมาชิกแล้ว|Langganan aktif
Your KENJI subscription is active in your account.|账户中的 KENJI 订阅已生效。|帳戶中的 KENJI 訂閱已生效。|Tu suscripción de KENJI está activa.|สมาชิก KENJI ของคุณใช้งานแล้ว|Langganan KENJI anda aktif.
Your payment and subscription have been confirmed for this signed-in account.|当前账户的付款和订阅已确认。|目前帳戶的付款和訂閱已確認。|Se han confirmado el pago y la suscripción de esta cuenta.|ยืนยันการชำระและสมาชิกของบัญชีนี้แล้ว|Bayaran dan langganan akaun ini disahkan.
Subscription is active. Manage your plan from your account dashboard.|订阅已生效，可在账户中管理套餐。|訂閱已生效，可在帳戶中管理方案。|Suscripción activa. Gestiona tu plan desde tu cuenta.|สมาชิกใช้งานแล้ว จัดการแผนในบัญชี|Langganan aktif. Urus pelan dalam akaun.
Your payment is confirmed and your KENJI AI Credits have been added.|已确认付款并添加 AI 积分。|已確認付款並加入 AI 點數。|Pago confirmado y créditos de IA añadidos.|ยืนยันการชำระและเพิ่มเครดิต AI แล้ว|Bayaran disahkan dan kredit AI ditambah.
Email verification required|需要验证邮箱|需要驗證信箱|Verifica el correo|ต้องยืนยันอีเมล|Sahkan e-mel
Verify your email, then return to your account. Do not pay again.|验证邮箱后返回账户，请勿重复付款。|驗證信箱後返回帳戶，請勿重複付款。|Verifica tu correo y vuelve a tu cuenta. No pagues otra vez.|ยืนยันอีเมลแล้วกลับบัญชี อย่าชำระซ้ำ|Sahkan e-mel dan kembali ke akaun. Jangan bayar lagi.
Account verification pending|等待账户验证|等待帳戶驗證|Verificación pendiente|รอยืนยันบัญชี|Menunggu pengesahan akaun
We could not confirm billing activation yet. Do not pay again.|尚无法确认激活，请勿重复付款。|尚無法確認啟用，請勿重複付款。|No se confirmó la activación. No pagues de nuevo.|ยังยืนยันการเปิดใช้ไม่ได้ อย่าชำระซ้ำ|Pengaktifan belum disahkan. Jangan bayar lagi.
Open account to review payment status.|请打开账户查看付款状态。|請開啟帳戶查看付款狀態。|Abre tu cuenta para revisar el pago.|เปิดบัญชีเพื่อตรวจสอบสถานะการชำระ|Buka akaun untuk menyemak bayaran.
Payment confirmation pending|等待确认付款|等待確認付款|Pago pendiente de confirmación|รอยืนยันการชำระ|Menunggu pengesahan bayaran
Payment verification pending|等待验证付款|等待驗證付款|Verificación del pago pendiente|รอตรวจสอบการชำระ|Menunggu semakan bayaran
Credits payment verification pending|等待验证积分付款|等待驗證點數付款|Verificación del pago de créditos pendiente|รอตรวจสอบการชำระเครดิต|Menunggu semakan bayaran kredit
We are confirming this purchase and its Credits grant. Do not pay again.|正在确认购买和积分发放，请勿重复付款。|正在確認購買與點數發放，請勿重複付款。|Confirmamos la compra y los créditos. No pagues de nuevo.|กำลังยืนยันการซื้อและเครดิต อย่าชำระซ้ำ|Kami menyemak pembelian dan kredit. Jangan bayar lagi.
Missing the checkout reference. View your account or contact support. Do not pay again.|缺少结账编号，请查看账户或联系客服，切勿重复付款。|缺少結帳編號，請查看帳戶或聯絡客服，切勿重複付款。|Falta la referencia. Consulta tu cuenta o contacta con soporte. No pagues otra vez.|ไม่มีรหัสชำระ ตรวจบัญชีหรือติดต่อเจ้าหน้าที่ อย่าชำระซ้ำ|Rujukan tiada. Semak akaun atau hubungi sokongan. Jangan bayar lagi.
Stripe checkout returned, but the subscription is not yet marked active in this account. Do not pay again.|已从 Stripe 返回，账户订阅尚未显示生效。请勿重复付款。|已從 Stripe 返回，帳戶訂閱尚未顯示生效。請勿重複付款。|Has vuelto de Stripe y la suscripción aún no figura activa. No pagues de nuevo.|กลับจาก Stripe แล้ว สมาชิกยังไม่แสดงว่าใช้งานได้ อย่าชำระซ้ำ|Anda kembali dari Stripe tetapi langganan belum ditandakan aktif. Jangan bayar lagi.
Home|首页|首頁|Inicio|หน้าหลัก|Utama
Free tools|免费工具|免費工具|Herramientas gratuitas|เครื่องมือฟรี|Alat percuma
AI Credits & Plans|AI 积分与套餐|AI 點數與方案|Créditos y planes de IA|เครดิตและแผน AI|Kredit dan pelan AI
Professional services / KENJI Web & Digital|专业服务 / KENJI Web & Digital|專業服務 / KENJI Web & Digital|Servicios profesionales / KENJI Web & Digital|บริการมืออาชีพ / KENJI Web & Digital|Perkhidmatan profesional / KENJI Web & Digital
Need a website for your business?|需要为企业建站吗？|需要為企業架站嗎？|¿Necesitas un sitio web para tu empresa?|ต้องการเว็บไซต์สำหรับธุรกิจไหม|Perlukan laman untuk perniagaan anda?
Choose a website package below and request a quote.|选择下方套餐并索取报价。|選擇下方方案並索取報價。|Elige un paquete y solicita un presupuesto.|เลือกแพ็กเกจแล้วขอใบเสนอราคา|Pilih pakej dan minta sebut harga.
Get a free quote first →|先获取免费报价 →|先取得免費報價 →|Pide presupuesto gratis →|ขอใบเสนอราคาฟรี →|Minta sebut harga percuma →
These are|以下为|以下為|Estos son|นี่คือ|Ini ialah
paid website-building services|付费建站服务|付費架站服務|servicios web de pago|บริการสร้างเว็บไซต์แบบชำระเงิน|perkhidmatan web berbayar
; our browser utilities remain available separately for free.|，浏览器工具仍可免费使用。|，瀏覽器工具仍可免費使用。|. Las herramientas del navegador siguen siendo gratuitas.| เครื่องมือเบราว์เซอร์ยังใช้ฟรี|. Alat pelayar masih percuma.
starting price|起价|起價|precio inicial|ราคาเริ่มต้น|harga permulaan
A clear online home for your business.|简洁的企业主页。|簡潔的企業首頁。|Una página clara para tu negocio.|หน้าแรกเรียบง่ายสำหรับธุรกิจ|Halaman utama ringkas untuk perniagaan.
1 responsive business page|1 个响应式企业页面|1 個響應式企業頁面|1 página adaptable|หน้าธุรกิจรองรับทุกจอ 1 หน้า|1 halaman perniagaan responsif
Contact or WhatsApp button|联系或 WhatsApp 按钮|聯絡或 WhatsApp 按鈕|Botón de contacto o WhatsApp|ปุ่มติดต่อหรือ WhatsApp|Butang hubungan atau WhatsApp
Basic on-page SEO|基础页面 SEO|基礎頁面 SEO|SEO básico en la página|SEO พื้นฐานบนหน้าเว็บ|SEO asas halaman
Deployment assistance|协助部署|協助部署|Ayuda con el despliegue|ช่วยติดตั้งเว็บไซต์|Bantuan pelancaran
Ask about this package first →|先咨询此套餐 →|先詢問此方案 →|Consultar este paquete →|สอบถามแพ็กเกจนี้ →|Tanya tentang pakej ini →
A fuller site for a growing business.|适合成长型企业的完整网站。|適合成長型企業的完整網站。|Un sitio más completo para empresas en crecimiento.|เว็บไซต์สำหรับธุรกิจที่กำลังเติบโต|Laman lengkap untuk perniagaan berkembang.
Up to 5 responsive pages|最多 5 个响应式页面|最多 5 個響應式頁面|Hasta 5 páginas adaptables|รองรับทุกจอสูงสุด 5 หน้า|Sehingga 5 halaman responsif
Contact form or enquiry link|联系表单或咨询链接|聯絡表單或詢問連結|Formulario o enlace de contacto|แบบฟอร์มหรือลิงก์ติดต่อ|Borang atau pautan pertanyaan
Mobile-friendly layout and deployment assistance|适配手机并协助部署|適配手機並協助部署|Diseño móvil y ayuda con el despliegue|รองรับมือถือและช่วยติดตั้ง|Susun atur mudah alih dan bantuan pelancaran
A larger custom business website.|大型定制企业网站。|大型客製化企業網站。|Un sitio empresarial más amplio a medida.|เว็บไซต์ธุรกิจขนาดใหญ่ตามสั่ง|Laman perniagaan tersuai lebih besar.
Up to 10 responsive pages|最多 10 个响应式页面|最多 10 個響應式頁面|Hasta 10 páginas adaptables|รองรับทุกจอสูงสุด 10 หน้า|Sehingga 10 halaman responsif
Custom visual layout|定制视觉布局|客製化視覺配置|Diseño visual a medida|ออกแบบตามสั่ง|Reka letak tersuai
Deployment assistance and launch checks|协助部署和上线检查|協助部署和上線檢查|Ayuda con el despliegue y revisión de lanzamiento|ช่วยติดตั้งและตรวจสอบก่อนเปิดใช้|Bantuan dan semakan pelancaran
Looking for free tools? Browse them here.|浏览免费工具|瀏覽免費工具|Ver herramientas gratis|ดูเครื่องมือฟรี|Lihat alat percuma
No payment required|无需付款|無需付款|Sin pago|ไม่ต้องชำระเงิน|Tiada bayaran
Get a free website quote|获取免费建站报价|取得免費架站報價|Presupuesto web gratuito|ขอใบเสนอราคาฟรี|Sebut harga web percuma
Not ready to pay? Tell us what your business needs. We can discuss scope and pricing before you decide.|还没决定？告诉我们你的需求，先商讨范围和报价。|還沒決定？告訴我們你的需求，先商討範圍和報價。|Cuéntanos qué necesitas. Podemos hablar del alcance y precio antes de que decidas.|แจ้งความต้องการเพื่อคุยขอบเขตและราคาก่อนตัดสินใจ|Kongsi keperluan untuk membincangkan skop dan harga sebelum membuat keputusan.
Email address|邮箱|電子郵件|Correo electrónico|อีเมล|E-mel
Interested package|意向套餐|感興趣的方案|Paquete de interés|แพ็กเกจที่สนใจ|Pakej diminati
Not sure yet|尚未决定|尚未決定|Aún no lo sé|ยังไม่แน่ใจ|Belum pasti
Tell us about your website|描述网站需求|描述網站需求|Describe tu sitio|อธิบายเว็บไซต์|Terangkan laman anda
I agree that KENJI may store this enquiry and contact me by email about this project.|我同意 KENJI 保存此次咨询并通过邮件联系我讨论项目。|我同意 KENJI 儲存此次詢問並以電子郵件聯絡我討論專案。|Acepto que KENJI guarde la consulta y me contacte por correo sobre el proyecto.|ยินยอมให้ KENJI เก็บคำถามและติดต่อทางอีเมลเกี่ยวกับโครงการ|Saya setuju KENJI menyimpan pertanyaan ini dan menghubungi saya melalui e-mel tentang projek ini.
Privacy policy|隐私政策|隱私權政策|Política de privacidad|นโยบายความเป็นส่วนตัว|Dasar privasi
Request my free quote|申请免费报价|申請免費報價|Pedir presupuesto gratuito|ขอใบเสนอราคาฟรี|Minta sebut harga percuma
Prefer email?|希望通过邮件联系？|希望透過電子郵件聯絡？|¿Prefieres el correo?|ต้องการใช้อีเมลไหม|Lebih suka e-mel?
Contact us directly|直接联系我们|直接聯絡我們|Contactar directamente|ติดต่อโดยตรง|Hubungi kami
← Back to KENJI Smart Tools|← 返回 KENJI Smart Tools|← 返回 KENJI Smart Tools|← Volver a KENJI Smart Tools|← กลับไปที่ KENJI Smart Tools|← Kembali ke KENJI Smart Tools
Sign in with a verified KENJI account first.|请先用已验证的 KENJI 账户登录。|請先用已驗證的 KENJI 帳戶登入。|Accede con una cuenta verificada de KENJI.|เข้าสู่ระบบด้วยบัญชี KENJI ที่ยืนยันแล้ว|Log masuk dengan akaun KENJI yang disahkan.
Unlock the Power of AI|开启 AI 功能|開啟 AI 功能|Descubre la IA|เปิดใช้ AI|Terokai kuasa AI
3-day AI experience|3 天 AI 体验|3 天 AI 體驗|Prueba de IA de 3 días|ทดลอง AI 3 วัน|Percubaan AI 3 hari
Features|功能|功能|Funciones|ฟีเจอร์|Ciri
Free|免费|免費|Gratis|ฟรี|Percuma
Member|会员|會員|Miembro|สมาชิก|Ahli
12 utility tools|12 个实用工具|12 個實用工具|12 herramientas|12 เครื่องมือ|12 alat
AI workspace|AI 工作区|AI 工作區|Espacio de IA|พื้นที่ AI|Ruang AI
20 welcome credits|20 新用户积分|20 新會員點數|20 créditos de bienvenida|20 เครดิตต้อนรับ|20 kredit alu-aluan
Monthly credits|每月积分|每月點數|Créditos mensuales|เครดิตรายเดือน|Kredit bulanan
3-day experience|3 天体验|3 天體驗|Prueba de 3 días|ทดลอง 3 วัน|Percubaan 3 hari
300 credits|300 积分|300 點數|300 créditos|300 เครดิต|300 kredit
Your First 72 Hours|最初 72 小时|最初 72 小時|Tus primeras 72 horas|72 ชั่วโมงแรก|72 jam pertama
Today|今天|今天|Hoy|วันนี้|Hari ini
Pay $3 and unlock 300 AI Credits to experience Smart Tools.|支付 $3，获得 300 AI 积分体验 Smart Tools。|支付 $3，取得 300 AI 點數體驗 Smart Tools。|Paga $3 para probar Smart Tools con 300 créditos de IA.|จ่าย $3 เพื่อทดลอง Smart Tools ด้วยเครดิต AI 300 เครดิต|Bayar $3 untuk mencuba Smart Tools dengan 300 kredit AI.
In 2 days|2 天后|2 天後|En 2 días|อีก 2 วัน|Dalam 2 hari
Receive an email reminder before the remaining payment is due.|余款到期前会收到邮件提醒。|餘款到期前會收到郵件提醒。|Recibirás un recordatorio por correo antes del vencimiento del saldo.|รับอีเมลเตือนก่อนถึงกำหนดจ่ายยอดคงเหลือ|Terima peringatan e-mel sebelum baki perlu dibayar.
In 3 days|3 天后|3 天後|En 3 días|อีก 3 วัน|Dalam 3 hari
Unless you cancel beforehand, the remaining subscription payment is charged.|若未提前取消，将扣除订阅余款。|若未提前取消，將扣除訂閱餘款。|Si no cancelas antes, se cobrará el resto de la suscripción.|หากไม่ยกเลิกก่อน จะเรียกเก็บค่าสมาชิกส่วนที่เหลือ|Baki langganan dicaj melainkan anda membatalkan terlebih dahulu.
Full membership|正式会员|正式會員|Membresía completa|สมาชิกเต็มรูปแบบ|Keahlian penuh
After successful payment, receive your membership credits monthly.|付款成功后每月获得会员积分。|付款成功後每月取得會員點數。|Tras el pago recibirás créditos mensuales.|รับเครดิตสมาชิกรายเดือนหลังชำระสำเร็จ|Terima kredit keahlian bulanan selepas bayaran berjaya.
Choose Your Membership|选择会员套餐|選擇會員方案|Elige tu plan|เลือกสมาชิก|Pilih keahlian
Annual · 12 months|年付 · 12 个月|年繳 · 12 個月|Anual · 12 meses|รายปี · 12 เดือน|Tahunan · 12 bulan
Half-year · 6 months|半年付 · 6 个月|半年繳 · 6 個月|Semestral · 6 meses|ครึ่งปี · 6 เดือน|Setengah tahun · 6 bulan
First subscription: 40% off for eligible customers.|符合条件的客户首次订阅优惠 40%。|符合資格的客戶首次訂閱優惠 40%。|40% de descuento en la primera suscripción para clientes elegibles.|ลูกค้าที่มีสิทธิ์ลด 40% ในการสมัครครั้งแรก|Diskaun 40% untuk langganan pertama pelanggan yang layak.
Today: US$3. Remaining payment and renewal price must be confirmed before checkout.|今天支付 US$3。结账前须确认余款与续订价格。|今天支付 US$3。結帳前須確認餘款與續訂價格。|Hoy US$3. Confirma el saldo y el precio de renovación antes de pagar.|วันนี้ US$3 ต้องยืนยันยอดคงเหลือและราคาต่ออายุก่อนชำระ|Hari ini US$3. Sahkan baki dan harga pembaharuan sebelum pembayaran.
Design preview only. Final prices and payment integration are pending.|仅供设计预览，最终价格和支付接入尚未确定。|僅供設計預覽，最終價格和付款整合尚未確定。|Solo vista previa. Precios finales e integración de pago pendientes.|ตัวอย่างเท่านั้น ราคาสุดท้ายและระบบชำระเงินยังไม่พร้อม|Pratonton sahaja. Harga akhir dan integrasi bayaran belum siap.
Start for $3 · 40% OFF|$3 起 · 优惠 40%|$3 起 · 優惠 40%|Empieza por $3 · 40% de descuento|เริ่ม $3 · ลด 40%|Mula $3 · Diskaun 40%
Cancel before 72 hours to avoid the remaining subscription charge.|请在 72 小时内取消，以免扣除订阅余款。|請在 72 小時內取消，以免扣除訂閱餘款。|Cancela antes de 72 horas para evitar el cobro restante.|ยกเลิกก่อนครบ 72 ชั่วโมงเพื่อหลีกเลี่ยงการเก็บยอดที่เหลือ|Batalkan sebelum 72 jam untuk mengelakkan caj baki.
Preview only — no payment will be taken.|仅供预览，不会扣款。|僅供預覽，不會扣款。|Solo vista previa. No se hará ningún cargo.|ตัวอย่างเท่านั้น ไม่มีการเรียกเก็บเงิน|Pratonton sahaja. Tiada bayaran dikenakan.
Unsubscribe from product emails|退订产品邮件|取消訂閱產品郵件|Cancelar correos de producto|ยกเลิกอีเมลผลิตภัณฑ์|Hentikan e-mel produk
This stops optional KENJI Smart Tools marketing emails. Essential receipts and security messages are not affected.|停止接收营销邮件。必要收据和安全通知不受影响。|停止接收行銷郵件。必要收據和安全通知不受影響。|Dejarás de recibir publicidad. Los recibos y avisos de seguridad seguirán llegando.|หยุดอีเมลการตลาดโดยไม่มีผลต่อใบเสร็จและข้อความความปลอดภัย|Hentikan e-mel pemasaran tanpa menjejaskan resit dan mesej keselamatan.
Unsubscribe|退订|取消訂閱|Cancelar suscripción|ยกเลิกรับข่าวสาร|Nyahlanggan
This link is invalid. You can also turn off marketing emails in Account settings.|链接无效，也可在账户设置关闭营销邮件。|連結無效，也可在帳戶設定關閉行銷郵件。|Enlace no válido. Desactiva los correos comerciales en los ajustes de cuenta.|ลิงก์ไม่ถูกต้อง ปิดอีเมลการตลาดได้ในการตั้งค่าบัญชี|Pautan tidak sah. Matikan e-mel pemasaran dalam tetapan akaun.
Saving your preference…|正在保存偏好…|正在儲存偏好…|Guardando…|กำลังบันทึก…|Menyimpan…
You are unsubscribed from optional product emails.|已退订产品邮件。|已取消訂閱產品郵件。|Ya no recibirás correos de producto.|ยกเลิกอีเมลผลิตภัณฑ์แล้ว|E-mel produk dihentikan.
Unsubscribed|已退订|已取消訂閱|Cancelado|ยกเลิกแล้ว|Dinyahlanggan
Return to KENJI Smart Tools|返回 KENJI Smart Tools|返回 KENJI Smart Tools|Volver a KENJI Smart Tools|กลับไปที่ KENJI Smart Tools|Kembali ke KENJI Smart Tools
← My account|← 我的账户|← 我的帳戶|← Mi cuenta|← บัญชีของฉัน|← Akaun saya
Connect your Telegram|绑定 Telegram|連結 Telegram|Conecta Telegram|เชื่อมต่อ Telegram|Sambung Telegram
Checking your account…|检查账户中…|檢查帳戶中…|Comprobando cuenta…|กำลังตรวจสอบบัญชี…|Menyemak akaun…
Your website package|你的网站套餐|你的網站方案|Tu paquete web|แพ็กเกจเว็บไซต์ของคุณ|Pakej laman anda
Secure order verification and project onboarding.|安全验证订单并启动项目。|安全驗證訂單並啟動專案。|Verificación segura del pedido e inicio del proyecto.|ตรวจสอบคำสั่งซื้อและเริ่มโครงการอย่างปลอดภัย|Pengesahan pesanan selamat dan permulaan projek.
No valid order reference. Open this page from your successful Stripe Checkout.|订单编号无效，请从 Stripe 付款成功页面进入。|訂單編號無效，請從 Stripe 付款成功頁面進入。|Referencia no válida. Abre esta página tras finalizar el pago en Stripe.|รหัสคำสั่งซื้อไม่ถูกต้อง เปิดจากหน้าชำระเงิน Stripe สำเร็จ|Rujukan tidak sah. Buka selepas pembayaran Stripe berjaya.
View packages|查看套餐|查看方案|Ver paquetes|ดูแพ็กเกจ|Lihat pakej
Terms|条款|條款|Condiciones|ข้อกำหนด|Terma
Confirming your purchase…|正在确认购买…|正在確認購買…|Confirmando la compra…|กำลังยืนยันการซื้อ…|Mengesahkan pembelian…
You returned from Stripe Checkout. We are checking your account before confirming activation.|已从 Stripe 返回，正在检查账户以确认激活状态。|已從 Stripe 返回，正在檢查帳戶以確認啟用狀態。|Has vuelto de Stripe. Revisamos tu cuenta antes de confirmar la activación.|กลับจาก Stripe แล้ว กำลังตรวจบัญชีก่อนยืนยันการเปิดใช้|Anda kembali dari Stripe. Kami menyemak akaun sebelum mengesahkan pengaktifan.
Confirmation temporarily unavailable|暂时无法确认|暫時無法確認|Confirmación no disponible|ยังยืนยันไม่ได้|Pengesahan tidak tersedia
Your browser could not verify the account. Do not pay again.|浏览器无法验证账户，请勿重复付款。|瀏覽器無法驗證帳戶，請勿重複付款。|No se pudo verificar la cuenta. No pagues de nuevo.|ตรวจสอบบัญชีไม่ได้ อย่าชำระซ้ำ|Akaun tidak dapat disahkan. Jangan bayar lagi.
Sign in to verify payment|登录以验证付款|登入以驗證付款|Accede para verificar el pago|เข้าสู่ระบบเพื่อตรวจสอบการชำระ|Log masuk untuk sahkan bayaran
Your Stripe checkout has returned. Sign in to view your account. Do not pay again.|已从 Stripe 返回，请登录查看账户，切勿重复付款。|已從 Stripe 返回，請登入查看帳戶，切勿重複付款。|Has vuelto de Stripe. Accede a tu cuenta. No pagues de nuevo.|กลับจาก Stripe แล้ว เข้าสู่ระบบดูบัญชี อย่าชำระซ้ำ|Anda kembali dari Stripe. Log masuk untuk lihat akaun. Jangan bayar lagi.
View account and Credits|查看账户和积分|查看帳戶和點數|Ver cuenta y créditos|ดูบัญชีและเครดิต|Lihat akaun dan kredit
Back to plans|返回套餐|返回方案|Volver a los planes|กลับไปที่แผน|Kembali ke pelan
billing support|账单客服|帳單客服|soporte de facturación|ช่วยเหลือด้านการเรียกเก็บเงิน|sokongan bil`;
const dict=new Map(rows.split('\n').map(line=>line.split('|')).map(parts=>[parts[0],parts[col]]));
for(const plan of ['Basic','Professional','Premium']){
 dict.set('Pay securely · Get '+plan+' package',['','安全支付 · '+plan,'安全付款 · '+plan,'Pago seguro · '+plan,'ชำระอย่างปลอดภัย · '+plan,'Bayar dengan selamat · '+plan][col]);
}
if(col>0){
 document.documentElement.lang=lang;
 for(const field of document.querySelectorAll('#website-enquiry [placeholder]')){
  field.placeholder=dict.get(field.placeholder)||field.placeholder;
 }
 function render(){
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  for(let n;n=walker.nextNode();){
   if(n.parentElement.closest('script,style,textarea,dialog,pre,code,[contenteditable]'))continue;
   const key=n.data.trim();
   if(n.parentElement.id==='enquiry-result'){
    const reference=key.match(/^Enquiry received\. Reference: ([\w-]+)\./);
    if(reference){n.data=dict.get('Received')+' '+reference[1];continue}
    if(key.endsWith(' You may email support directly.')){n.data=dict.get('Send failed');continue}
   }
   const value=dict.get(key.startsWith('Failed to fetch dynamically imported module:') && n.parentElement.id==='detail'?'Open account to review payment status.':key);
   if(value && value!==key)n.data=n.data.replace(key,value);
  }
  const title=document.querySelector('h1');
  if(title)document.title=title.textContent+' | KENJI Smart Tools';
 }
 render();
 new MutationObserver(render).observe(document.body,{childList:true,characterData:true,subtree:true});
}
