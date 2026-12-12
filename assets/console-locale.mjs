import {getLocale,languages,setLocale} from './kenji-locale.mjs';
const rows=`Not signed in|未登录|未登入|Sesión cerrada|ยังไม่เข้าสู่ระบบ|Belum log masuk
Registered|注册日期|註冊日期|Registro|วันที่สมัคร|Tarikh daftar
Email|邮箱|郵箱|Correo|อีเมล|E-mel
Verified|已验证|已驗證|Verificado|ยืนยันแล้ว|Disahkan
Last sign-in|上次登录|上次登入|Último acceso|เข้าสู่ระบบล่าสุด|Log masuk terakhir
Date|日期|日期|Fecha|วันที่|Tarikh
Customer|客户|客戶|Cliente|ลูกค้า|Pelanggan
Product|产品|產品|Producto|ผลิตภัณฑ์|Produk
Amount|金额|金額|Importe|จำนวนเงิน|Jumlah
Payment|付款|付款|Pago|ชำระเงิน|Bayaran
Event|事件|事件|Evento|เหตุการณ์|Peristiwa
Detail|详情|詳情|Detalle|รายละเอียด|Butiran
Completed AI replies (not failed or refunded requests)|已完成 AI 回复（不含失败或退款请求）|已完成 AI 回覆（不含失敗或退款請求）|Respuestas de IA completadas sin fallos ni reembolsos|คำตอบ AI สำเร็จ ไม่รวมล้มเหลวหรือคืนเงิน|Balasan AI selesai tanpa kegagalan atau bayaran balik
Open customer enquiries & support tickets →|打开客户咨询与工单 →|開啟客戶諮詢與工單 →|Abrir consultas y solicitudes →|เปิดคำถามและคำร้องลูกค้า →|Buka pertanyaan dan tiket →
Signup link clicks · approx. browser/days|注册链接点击量（估算浏览器天数）|註冊連結點選量（估算瀏覽器天數）|Clics de registro por navegador y día (aprox.)|คลิกลิงก์สมัครต่อเบราว์เซอร์ต่อวันโดยประมาณ|Klik pautan daftar mengikut pelayar dan hari (anggaran)
Loading verified credit ledger records…|正在加载已验证的积分记录…|正在載入已驗證的積分記錄…|Cargando registros de créditos verificados…|กำลังโหลดรายการเครดิตที่ยืนยัน…|Memuatkan lejar kredit disahkan…
Confirmed billing orders · past 7 days|已确认订单 · 过去 7 天|已確認訂單 · 過去 7 天|Pedidos confirmados en 7 días|คำสั่งซื้อยืนยันใน 7 วัน|Pesanan disahkan dalam 7 hari
Accounts receiving free trial Credits|已获免费试用积分的账户|已獲免費試用積分的賬戶|Cuentas con créditos de prueba|บัญชีได้รับเครดิตฟรีทดลอง|Akaun menerima kredit percubaan
Accounts with completed AI replies|已完成 AI 回复的账户|已完成 AI 回覆的賬戶|Cuentas con respuestas de IA|บัญชีที่มีคำตอบ AI สำเร็จ|Akaun dengan balasan AI selesai
Loading confirmed payment records…|正在加载已确认付款…|正在載入已確認付款…|Cargando pagos confirmados…|กำลังโหลดการชำระที่ยืนยัน…|Memuatkan bayaran disahkan…
Checking Vercel Analytics access…|正在检查 Vercel Analytics 权限…|正在檢查 Vercel Analytics 許可權…|Comprobando acceso a Vercel Analytics…|ตรวจสิทธิ์ Vercel Analytics…|Menyemak akses Vercel Analytics…
Vercel unique visitors · 7 days|Vercel 独立访客 · 7 天|Vercel 獨立訪客 · 7 天|Visitantes únicos de Vercel en 7 días|ผู้เข้าชมไม่ซ้ำ Vercel 7 วัน|Pelawat unik Vercel 7 hari
Signup conversion · past 7 days|注册转化 · 过去 7 天|註冊轉化 · 過去 7 天|Conversión de registro en 7 días|การเปลี่ยนเป็นผู้สมัคร 7 วัน|Penukaran pendaftaran 7 hari
Checking Stripe session expiry…|正在检查 Stripe 会话有效期…|正在檢查 Stripe 會話有效期…|Revisando caducidad de Stripe…|ตรวจวันหมดอายุ Stripe…|Menyemak luput sesi Stripe…
New registered accounts, 7 days|新增注册账户 · 7 天|新增註冊賬戶 · 7 天|Cuentas nuevas en 7 días|บัญชีใหม่ 7 วัน|Akaun baharu 7 hari
Trial & AI usage · past 7 days|试用和 AI 使用量 · 过去 7 天|試用和 AI 使用量 · 過去 7 天|Pruebas y uso de IA en 7 días|ทดลองและใช้ AI 7 วัน|Percubaan dan penggunaan AI 7 hari
Website traffic · past 7 days|网站流量 · 过去 7 天|網站流量 · 過去 7 天|Tráfico web en 7 días|การเข้าชมเว็บ 7 วัน|Trafik laman 7 hari
Vercel pageviews · 7 days|Vercel 浏览量 · 7 天|Vercel 瀏覽量 · 7 天|Vistas de Vercel en 7 días|ยอดดู Vercel 7 วัน|Paparan Vercel 7 hari
Of those, unverified now|其中尚未验证|其中尚未驗證|Sin verificar actualmente|ยังไม่ยืนยัน|Belum disahkan
Paid subscription orders|已付款订阅订单|已付款訂閱訂單|Suscripciones pagadas|การสมัครที่ชำระแล้ว|Langganan berbayar
Signup errors (approx.)|注册错误（估算）|註冊錯誤（估算）|Errores de registro (aprox.)|ข้อผิดพลาดการสมัครโดยประมาณ|Ralat pendaftaran (anggaran)
Orders & payment status|订单与付款状态|訂單與付款狀態|Pedidos y estado de pago|คำสั่งซื้อและสถานะชำระ|Pesanan dan status bayaran
Real customer activity|实际客户活动|實際客戶活動|Actividad real de clientes|กิจกรรมลูกค้าจริง|Aktiviti pelanggan sebenar
Of those, verified now|其中已验证|其中已驗證|Verificados actualmente|ยืนยันแล้ว|Sudah disahkan
Signup form submitted|提交注册表单|提交登錄檔單|Formularios enviados|ส่งใบสมัครแล้ว|Borang pendaftaran dihantar
Registered customers|已注册客户|已註冊客戶|Clientes registrados|ลูกค้าลงทะเบียน|Pelanggan berdaftar
Paid billing orders|已付款订单|已付款訂單|Pedidos pagados|คำสั่งซื้อชำระแล้ว|Pesanan dibayar
Export filtered CSV|导出筛选结果 CSV|匯出篩選結果 CSV|Exportar CSV filtrado|ส่งออก CSV ที่กรอง|Eksport CSV ditapis
Paid Credits packs|已付款积分包|已付款積分包|Paquetes de créditos pagados|แพ็กเครดิตชำระแล้ว|Pakej kredit dibayar
Signup page opened|打开注册页面|開啟註冊頁面|Aperturas de registro|เปิดหน้าสมัคร|Halaman pendaftaran dibuka
All recent orders|全部近期订单|全部近期訂單|Pedidos recientes|คำสั่งซื้อล่าสุดทั้งหมด|Semua pesanan terkini
Expired checkout|结账已过期|結賬已過期|Pago caducado|การชำระหมดอายุ|Pembayaran luput
Other / unknown|其他或未知|其他或未知|Otros o desconocidos|อื่น ๆ หรือไม่ทราบ|Lain atau tidak diketahui
Failed only|仅失败订单|僅失敗訂單|Solo fallidos|เฉพาะที่ล้มเหลว|Gagal sahaja
Statistics temporarily unavailable|统计暂不可用|統計暫不可用|Estadísticas no disponibles|สถิติไม่พร้อมใช้งาน|Statistik tidak tersedia
Unpaid / awaiting payment|未付款或等待付款|未付款或等待付款|Sin pagar o pendiente|ยังไม่จ่ายหรือรอชำระ|Belum atau menunggu bayaran
Connect Telegram webhook|连接 Telegram Webhook|連線 Telegram Webhook|Conectar webhook de Telegram|เชื่อมต่อ Webhook Telegram|Sambung webhook Telegram
Telegram private pilot|Telegram 私人试用|Telegram 私人試用|Prueba privada de Telegram|ทดลองส่วนตัว Telegram|Percubaan peribadi Telegram
Check Telegram status|检查 Telegram 状态|檢查 Telegram 狀態|Ver estado de Telegram|ตรวจสถานะ Telegram|Semak status Telegram
Need action first|优先显示待处理|優先顯示待處理|Pendientes primero|ต้องดำเนินการก่อน|Perlu tindakan dahulu
Paid orders only|仅已付款订单|僅已付款訂單|Solo pagados|เฉพาะชำระแล้ว|Dibayar sahaja
Confirmed paid|已确认付款|已確認付款|Pago confirmado|ยืนยันชำระแล้ว|Bayaran disahkan
Needs action|待处理|待處理|Requiere acción|ต้องดำเนินการ|Perlu tindakan
Not paid yet|尚未付款|尚未付款|Sin pagar|ยังไม่ชำระ|Belum dibayar
Show orders|显示订单|顯示訂單|Mostrar pedidos|แสดงคำสั่งซื้อ|Papar pesanan
All orders|全部订单|全部訂單|Todos los pedidos|ทุกคำสั่งซื้อ|Semua pesanan
Return to Account Dashboard|返回账户面板|返回賬戶面板|Volver al panel de cuenta|กลับไปหน้าบัญชี|Kembali ke panel akaun
STATIC PAGE RENDERED SUCCESSFULLY|静态页面已成功显示|靜態頁面已成功顯示|Página estática cargada|แสดงหน้าสำเร็จ|Halaman statik dipaparkan
KENJI AI Workspace – Account page diagnostic|KENJI AI 工作区账户页面诊断|KENJI AI 工作區賬戶頁面診斷|Diagnóstico de cuenta de KENJI AI|ตรวจหน้าบัญชี KENJI AI|Diagnostik akaun KENJI AI
If you can read this page, Vercel is serving HTML and your browser can render this route.|若可阅读此页，说明 Vercel 已提供 HTML，浏览器能显示该页面。|若可閱讀此頁，說明 Vercel 已提供 HTML，瀏覽器能顯示該頁面。|Si ves esta página, Vercel entrega HTML y tu navegador puede mostrarlo.|หากอ่านได้ Vercel ส่ง HTML และเบราว์เซอร์แสดงหน้านี้ได้|Jika halaman ini kelihatan, Vercel menghantar HTML dan pelayar boleh memaparkannya.
← Account|← 账户|← 賬戶|← Cuenta|← บัญชี|← Akaun
Finish legacy billing review|完成历史账单检查|完成歷史賬單檢查|Finalizar revisión histórica|ตรวจบิลเก่าให้เสร็จ|Selesaikan semakan bil lama
Check and complete migration|检查并完成迁移|檢查並完成遷移|Verificar y completar migración|ตรวจและย้ายข้อมูลให้เสร็จ|Semak dan lengkapkan migrasi
Please sign in on this same site first.|请先在同一网站登录。|請先在同一網站登入。|Accede primero en este sitio.|เข้าสู่ระบบที่เว็บไซต์นี้ก่อน|Log masuk di laman ini dahulu.
CSV exports only the currently loaded and filtered orders. USD amounts are shown in dollars (5.00 means $5); other currencies have a blank USD amount. Records are sampled, not a complete accounting ledger. Protect customer emails in downloaded files.|CSV 只包含已加载和筛选的订单。美元以元显示，其他币种的美元金额留空。样本并非完整账本，请保护文件中的客户邮箱。|CSV 只包含已載入和篩選的訂單。美元以元顯示，其他幣種的美元金額留空。樣本並非完整賬本，請保護檔案中的客戶郵箱。|El CSV solo incluye pedidos cargados y filtrados. Los importes en dólares quedan vacíos para otras monedas. Es una muestra. Protege los correos descargados.|CSV มีเฉพาะคำสั่งซื้อที่โหลดและกรอง ยอดดอลลาร์เว้นว่างสำหรับสกุลอื่น ข้อมูลเป็นตัวอย่าง โปรดปกป้องอีเมลลูกค้า|CSV hanya mengandungi pesanan dimuatkan dan ditapis. Amaun dolar kosong bagi mata wang lain. Ini sampel sahaja. Lindungi e-mel pelanggan.
Paid is confirmed by server records. Expired means explicitly marked expired by the backend, not merely an old timestamp; awaiting means unconfirmed, not a declined charge. This view shows recent sampled orders, not full historical revenue.|已付款及过期状态均由服务器确认。等待付款不等于付款被拒。近期订单样本不能代表全部收入。|已付款及過期狀態均由伺服器確認。等待付款不等於付款被拒。近期訂單樣本不能代表全部收入。|El servidor confirma pagos y vencimientos. Pendiente no significa rechazado. La muestra reciente no representa todos los ingresos.|เซิร์ฟเวอร์ยืนยันการชำระและหมดอายุ รอชำระไม่ได้หมายถึงถูกปฏิเสธ ตัวอย่างไม่ใช่รายได้ทั้งหมด|Pelayan mengesahkan bayaran dan luput. Menunggu tidak bermakna ditolak. Sampel terkini bukan jumlah hasil.
Free first-party counters count at most one recorded browser per event per UTC day. They can be blocked, reset or automated; registration totals below are authoritative Firebase accounts, not equivalent funnel denominators.|每个事件每天按 UTC 对每个浏览器最多计一次。记录可能被拦截、重置或自动触发。注册总数以 Firebase 为准，不能直接计算转化率。|每個事件每天按 UTC 對每個瀏覽器最多計一次。記錄可能被攔截、重置或自動觸發。註冊總數以 Firebase 為準，不能直接計算轉化率。|Cada evento se cuenta una vez por navegador y día UTC. Puede bloquearse, reiniciarse o automatizarse. Los registros de Firebase no son un denominador comparable.|นับเหตุการณ์ละครั้งต่อเบราว์เซอร์ต่อวัน UTC อาจปิดกั้น รีเซ็ตหรือเกิดอัตโนมัติ ยอดสมัครจาก Firebase ใช้เทียบอัตราโดยตรงไม่ได้|Satu kiraan setiap acara, pelayar dan hari UTC. Boleh disekat, ditetapkan semula atau diautomasi. Pendaftaran Firebase tidak setara sebagai pembahagi.
Counts are from Firebase Authentication and exclude no accounts automatically. Visitors and signup-click events are stored separately in Vercel Analytics, so no unsupported conversion percentage is shown.|账户统计来自 Firebase Authentication，不自动排除账户。访问和注册点击由 Vercel 单独统计，不推算转化率。|賬戶統計來自 Firebase Authentication，不自動排除賬戶。訪問和註冊點選由 Vercel 單獨統計，不推算轉化率。|Firebase Authentication incluye todas las cuentas. Vercel cuenta visitas y clics por separado. No se infiere conversión.|Firebase Authentication รวมทุกบัญชี Vercel นับผู้เข้าชมและคลิกแยก ไม่คำนวณอัตราแปลง|Firebase Authentication merangkumi semua akaun. Vercel mengira lawatan dan klik berasingan. Tiada kadar penukaran disimpulkan.
These are separate activity totals, not a matched visitor funnel. Subscription renewals without a billing order are not counted here. Administrator activity may be included.|各项活动独立统计，不含无账单订单的续订，可能包含管理员操作。|各項活動獨立統計，不含無賬單訂單的續訂，可能包含管理員操作。|Son totales independientes. No incluyen renovaciones sin pedido. Pueden incluir actividad administrativa.|นับกิจกรรมแยก ไม่รวมต่ออายุที่ไม่มีคำสั่งซื้อ อาจรวมผู้ดูแล|Jumlah berasingan. Tidak termasuk pembaharuan tanpa pesanan. Aktiviti pentadbir mungkin disertakan.
Authoritative new registrations come from Firebase; anonymous page, click, submit and error counters are shown above. These approximate measurements are not unique people.|新增注册以 Firebase 为准。上方匿名访问、点击、提交和错误计数仅为估算，不代表独立人数。|新增註冊以 Firebase 為準。上方匿名訪問、點選、提交和錯誤計數僅為估算，不代表獨立人數。|Firebase confirma las altas. Las cifras anónimas de páginas, clics, envíos y errores no son personas únicas.|ใช้ยอดสมัครจาก Firebase ยอดหน้า คลิก ส่งและผิดพลาดแบบไม่ระบุตัวตนไม่ใช่จำนวนบุคคล|Firebase mengesahkan pendaftaran. Anggaran halaman, klik, penghantaran dan ralat bukan individu unik.
Traffic includes administrator browsing and is not the same as external potential customers. No conversion rate is computed from different date windows.|流量包含管理员访问，不等于外部潜在客户。不同日期范围不计算转化率。|流量包含管理員訪問，不等於外部潛在客戶。不同日期範圍不計算轉化率。|El tráfico incluye administradores y no equivale a clientes potenciales. No se comparan períodos distintos.|รวมการเข้าชมของผู้ดูแล ไม่เท่ากับลูกค้าภายนอก ไม่คำนวณข้ามช่วงเวลา|Trafik termasuk pentadbir dan tidak setara pelanggan luar. Tempoh berlainan tidak dibandingkan.
Server-observed registration, checkout and payment events. Website page visits are not tracked here.|仅统计服务器记录的注册、结账及付款事件，不跟踪页面浏览。|僅統計伺服器記錄的註冊、結賬及付款事件，不跟蹤頁面瀏覽。|Eventos de registro y pago del servidor. No mide visitas.|เฉพาะการสมัครและชำระที่เซิร์ฟเวอร์บันทึก ไม่ติดตามการเข้าชม|Acara pendaftaran dan pembayaran pada pelayan. Tiada lawatan dijejak di sini.
Firebase Authentication accounts. Only the verified administrator can view this information.|仅已验证的管理员可查看 Firebase Authentication 账户。|僅已驗證的管理員可檢視 Firebase Authentication 賬戶。|Solo el administrador verificado puede consultar cuentas Firebase.|เฉพาะผู้ดูแลยืนยันแล้วดูบัญชี Firebase ได้|Hanya pentadbir disahkan boleh melihat akaun Firebase.
Verified administrator only. Facebook and visitor figures are estimated network/day counts, not followers or unique people. Multi-day member counts are member-days. New accounts seen counts verified accounts first observed on their creation day, not all registrations. Signup attempts are anonymous browser/day counts from the existing signup funnel.|仅限已验证管理员。Facebook 和访客数按网络和日期估算，不代表粉丝或独立人数。跨天会员按人天计。新增仅统计创建当天首次观察到的已验证账户。注册尝试按浏览器和日期匿名统计。|僅限已驗證管理員。Facebook 和訪客數按網路和日期估算，不代表粉絲或獨立人數。跨天會員按人天計。新增僅統計建立當天首次觀察到的已驗證賬戶。註冊嘗試按瀏覽器和日期匿名統計。|Solo administradores verificados. Visitas y Facebook son estimaciones por red y día, no seguidores ni personas únicas. Los miembros se cuentan por día. Las altas solo incluyen cuentas verificadas vistas al crearse. Los intentos se cuentan por navegador y día.|เฉพาะผู้ดูแลที่ยืนยัน จำนวน Facebook และผู้เยี่ยมชมประมาณตามเครือข่ายต่อวัน ไม่ใช่ผู้ติดตามหรือบุคคล สมาชิกนับรายวัน บัญชีใหม่คือบัญชียืนยันที่พบวันสร้าง ความพยายามสมัครนับตามเบราว์เซอร์ต่อวัน|Pentadbir disahkan sahaja. Facebook dan pelawat dianggarkan mengikut rangkaian dan hari, bukan pengikut atau orang unik. Ahli dikira sehari. Akaun baharu hanya akaun disahkan dilihat pada hari penciptaan. Cubaan dikira mengikut pelayar sehari.
Auto-refreshes every 60 seconds while this page is open. In-page alerts work only while the dashboard is open. Transactional admin email alerts use Resend. The test button sends at most one notification per UTC day; inbox delivery must be checked separately.|打开页面时每 60 秒刷新一次并显示提醒。管理员通知使用 Resend，每个 UTC 日最多测试一次，请另行核对收件箱。|開啟頁面時每 60 秒重新整理一次並顯示提醒。管理員通知使用 Resend，每個 UTC 日最多測試一次，請另行核對收件箱。|Actualización y alertas cada 60 segundos con el panel abierto. Resend permite una prueba por día UTC. Comprueba la bandeja.|รีเฟรชทุก 60 วินาทีและแจ้งเตือนเมื่อเปิดหน้า ทดสอบ Resend ได้วันละครั้งตาม UTC ตรวจกล่องจดหมายแยก|Muat semula setiap 60 saat dan amaran semasa dibuka. Satu ujian Resend sehari UTC. Semak peti masuk.
Administrator-only dashboard · Real Stripe payment status, customer project requirements and delivery workflow. Never mark unpaid orders as paid manually.|仅管理员可查看实际 Stripe 付款状态、项目需求及交付进度。切勿手动将未付款订单标为已付。|僅管理員可檢視實際 Stripe 付款狀態、專案需求及交付進度。切勿手動將未付款訂單標為已付。|Solo administradores. Estado real de Stripe, requisitos y entregas. Nunca marques manualmente como pagado un pedido pendiente.|เฉพาะผู้ดูแล สถานะ Stripe จริง ข้อกำหนดและการส่งงาน ห้ามทำเครื่องหมายชำระเองเมื่อยังไม่จ่าย|Pentadbir sahaja. Status Stripe sebenar, keperluan dan penghantaran. Jangan tandakan pesanan belum bayar sebagai dibayar.
Private test chat only. Connecting can process queued messages and use the pilot owner's AI Credits. Public customers remain disabled.|仅供私人测试聊天。连接可能处理排队消息并消耗试用负责人的 AI 积分。公众客户仍不可用。|僅供私人測試聊天。連線可能處理排隊訊息並消耗試用負責人的 AI 積分。公眾客戶仍不可用。|Solo chat privado de prueba. Conectar puede procesar mensajes pendientes y consumir créditos del propietario. No disponible al público.|ทดสอบแชตส่วนตัวเท่านั้น อาจประมวลผลคิวและใช้เครดิตเจ้าของ ยังไม่เปิดสาธารณะ|Sembang ujian peribadi sahaja. Sambungan boleh memproses mesej menunggu dan menggunakan kredit pemilik. Akses umum ditutup.
Anonymous aggregate statistics only · UTC · Includes test traffic in preview deployments.|仅匿名汇总数据，采用 UTC，预览部署包含测试流量。|僅匿名彙總資料，採用 UTC，預覽部署包含測試流量。|Solo datos agregados anónimos en UTC. La vista previa incluye pruebas.|ข้อมูลรวมไม่ระบุตัวตน UTC ตัวอย่างรวมการทดสอบ|Agregat tanpa nama dalam UTC. Pratonton termasuk trafik ujian.
Sign in with your verified administrator Firebase account first.|请先使用已验证的 Firebase 管理员账户登录。|請先使用已驗證的 Firebase 管理員賬戶登入。|Accede con tu cuenta verificada de administrador de Firebase.|เข้าสู่ระบบด้วยบัญชีผู้ดูแล Firebase ที่ยืนยันแล้ว|Log masuk dengan akaun pentadbir Firebase disahkan.
This one-time action verifies your historical records and the actual Production Stripe account. If every safety check passes, it creates a 0-Credit Live account and keeps all previous records unchanged. If a check fails, no balance is changed.|此一次性操作核对历史记录与正式 Stripe 账户。仅当全部检查通过时才创建零积分正式账户，历史记录保持不变。失败时不更改余额。|此一次性操作核對歷史記錄與正式 Stripe 賬戶。僅當全部檢查通過時才建立零積分正式賬戶，歷史記錄保持不變。失敗時不更改餘額。|Esta operación única revisa el historial y Stripe real. Solo si todo es correcto crea una cuenta real con saldo cero sin cambiar el historial. Si falla, no modifica saldos.|ตรวจประวัติและ Stripe จริงครั้งเดียว หากผ่านทุกขั้นจะสร้างบัญชีจริงยอดศูนย์โดยคงประวัติ หากไม่ผ่านยอดไม่เปลี่ยน|Semakan sekali bagi sejarah dan Stripe sebenar. Jika semua lulus, akaun sebenar berbaki sifar dicipta tanpa mengubah sejarah. Jika gagal baki tidak berubah.
Historical records remain accessible for audit. This will not create a payment, delete an order, or import Test-mode Credits.|保留历史审计记录，不创建付款、不删除订单、不导入测试积分。|保留歷史審計記錄，不建立付款、不刪除訂單、不匯入測試積分。|Se conserva el historial sin pagos nuevos, borrado de pedidos ni créditos de prueba.|เก็บประวัติตรวจสอบ ไม่เรียกเก็บ ไม่ลบคำสั่งซื้อ ไม่นำเข้าเครดิตทดสอบ|Sejarah kekal tanpa bayaran baharu, pemadaman pesanan atau import kredit ujian.
Admin dashboard|管理后台|管理後臺|Panel de administración|แดชบอร์ดผู้ดูแล|Panel pentadbir
Human support tickets|人工客服工单|人工客服工單|Solicitudes de soporte humano|คำร้องถึงเจ้าหน้าที่|Tiket sokongan manusia
Only the configured verified administrator can access tickets. Guest emails are unverified; verify ownership before changing any account. Do not use this queue for marketing.|仅已配置且验证的管理员可查看工单。访客邮箱未经验证，修改账户前须核实所有权。禁止将工单用于营销。|僅已配置且驗證的管理員可檢視工單。訪客郵箱未經驗證，修改賬戶前須核實所有權。禁止將工單用於營銷。|Solo el administrador verificado y configurado puede acceder. Los correos de visitantes no están verificados. Comprueba la titularidad antes de modificar cuentas. No uses esta cola para publicidad.|เฉพาะผู้ดูแลที่กำหนดและยืนยันแล้วเท่านั้น อีเมลผู้เยี่ยมชมยังไม่ยืนยัน ตรวจเจ้าของก่อนแก้ไขบัญชี ห้ามใช้คิวนี้ทำการตลาด|Hanya pentadbir disahkan yang ditetapkan boleh mengakses tiket. E-mel tetamu belum disahkan. Semak pemilikan sebelum mengubah akaun. Jangan gunakan untuk pemasaran.
Sign in to KENJI|登录 KENJI|登入 KENJI|Acceder a KENJI|เข้าสู่ระบบ KENJI|Log masuk KENJI
· Return here after sign-in and refresh.|· 登录后请返回此页刷新。|· 登入後請返回此頁重新整理。|· Vuelve y actualiza esta página después de entrar.|· กลับมาและรีเฟรชหลังเข้าสู่ระบบ|· Kembali dan muat semula selepas log masuk.
Ticket status|工单状态|工單狀態|Estado de la solicitud|สถานะคำร้อง|Status tiket
Open tickets|待处理工单|待處理工單|Solicitudes abiertas|คำร้องที่เปิดอยู่|Tiket terbuka
Resolved tickets|已解决工单|已解決工單|Solicitudes resueltas|คำร้องที่แก้ไขแล้ว|Tiket selesai
Refresh tickets|刷新工单|重新整理工單|Actualizar solicitudes|รีเฟรชคำร้อง|Muat semula tiket
Next page|下一页|下一頁|Página siguiente|หน้าถัดไป|Halaman seterusnya
Checking administrator account…|正在验证管理员账户…|正在驗證管理員賬戶…|Verificando al administrador…|กำลังตรวจสอบผู้ดูแล…|Menyemak pentadbir…
Sign in with the verified administrator account.|请使用已验证的管理员账户登录。|請使用已驗證的管理員賬戶登入。|Accede con la cuenta de administrador verificada.|เข้าสู่ระบบด้วยบัญชีผู้ดูแลที่ยืนยันแล้ว|Log masuk dengan akaun pentadbir yang disahkan.
Support tickets|客服工单|客服工單|Solicitudes de soporte|คำร้องช่วยเหลือ|Tiket sokongan
Sign in|登录|登入|Iniciar sesión|เข้าสู่ระบบ|Log masuk
Guest & member feedback & Facebook activity|访客和会员反馈与 Facebook 活动|訪客和會員反饋與 Facebook 活動|Opiniones y actividad de Facebook|ความคิดเห็นผู้ใช้และกิจกรรม Facebook|Maklum balas tetamu dan ahli serta aktiviti Facebook
Period|时间范围|時間範圍|Período|ช่วงเวลา|Tempoh
7 days|7 天|7 天|7 días|7 วัน|7 hari
30 days|30 天|30 天|30 días|30 วัน|30 hari
90 days|90 天|90 天|90 días|90 วัน|90 hari
Refresh|刷新|重新整理|Actualizar|รีเฟรช|Muat semula
Export displayed CSV|导出当前数据为 CSV|匯出當前資料為 CSV|Exportar vista a CSV|ส่งออกข้อมูลที่แสดงเป็น CSV|Eksport paparan CSV
Rating distribution|评分分布|評分分佈|Distribución de valoraciones|การกระจายคะแนน|Taburan penilaian
Daily trends (UTC)|每日趋势（UTC）|每日趨勢（UTC）|Tendencia diaria (UTC)|แนวโน้มรายวัน (UTC)|Aliran harian (UTC)
Feedback records|反馈记录|反饋記錄|Registro de opiniones|ประวัติความคิดเห็น|Rekod maklum balas
Service orders|服务订单|服務訂單|Pedidos de servicios|คำสั่งซื้อบริการ|Pesanan perkhidmatan
Main site|主站|主站|Sitio principal|เว็บไซต์หลัก|Laman utama
Feedback Center|反馈中心|反饋中心|Centro de opiniones|ศูนย์ความคิดเห็น|Pusat maklum balas
Customer & revenue overview|客户与收入概览|客戶與收入概覽|Clientes e ingresos|ลูกค้าและรายได้|Pelanggan dan hasil
Overview|概览|概覽|Resumen|ภาพรวม|Ringkasan
Traffic|访问量|訪問量|Tráfico|การเข้าชม|Trafik
Signups|注册|註冊|Registros|การสมัคร|Pendaftaran
AI usage|AI 使用量|AI 使用量|Uso de IA|การใช้ AI|Penggunaan AI
Payments|付款|付款|Pagos|การชำระเงิน|Bayaran
Activity|活动|活動|Actividad|กิจกรรม|Aktiviti
Customers|客户|客戶|Clientes|ลูกค้า|Pelanggan
One secure dashboard for real Firebase accounts, verified payments, failed attempts and recent activity. Live and Sandbox data are never combined.|安全查看 Firebase 账户、已验证付款、失败尝试和近期活动。正式数据与沙盒数据分开显示。|安全檢視 Firebase 賬戶、已驗證付款、失敗嘗試和近期活動。正式資料與沙盒資料分開顯示。|Consulta cuentas Firebase, pagos verificados, intentos fallidos y actividad reciente. Los datos reales y de prueba se mantienen separados.|ดูบัญชี Firebase การชำระที่ยืนยัน ความพยายามที่ล้มเหลวและกิจกรรมล่าสุด ข้อมูลจริงแยกจากข้อมูลทดสอบ|Lihat akaun Firebase, bayaran disahkan, percubaan gagal dan aktiviti terkini. Data sebenar dan ujian diasingkan.
Refresh real data|刷新实际数据|重新整理實際資料|Actualizar datos reales|รีเฟรชข้อมูลจริง|Muat semula data sebenar
Registered accounts (sample)|注册账户（样本）|註冊賬戶（樣本）|Cuentas registradas (muestra)|บัญชีลงทะเบียน (ตัวอย่าง)|Akaun berdaftar (sampel)
Verified email accounts|已验证邮箱账户|已驗證郵箱賬戶|Cuentas con correo verificado|บัญชียืนยันอีเมลแล้ว|Akaun e-mel disahkan
Paid orders (sample)|已付款订单（样本）|已付款訂單（樣本）|Pedidos pagados (muestra)|คำสั่งซื้อชำระแล้ว (ตัวอย่าง)|Pesanan berbayar (sampel)
Paid order value (USD, sample)|已付款金额（美元，样本）|已付款金額（美元，樣本）|Importe pagado (USD, muestra)|ยอดชำระ (USD ตัวอย่าง)|Nilai dibayar (USD, sampel)
Explicit failed orders|已确认失败订单|已確認失敗訂單|Pedidos fallidos|คำสั่งซื้อล้มเหลว|Pesanan gagal
Awaiting payment|等待付款|等待付款|Pendiente de pago|รอชำระเงิน|Menunggu bayaran
Explicitly expired checkouts|已过期结账|已過期結賬|Pagos caducados|การชำระหมดอายุ|Pembayaran tamat tempoh
Other / reconciliation needed|其他或需对账|其他或需對賬|Otros o por conciliar|อื่น ๆ หรือต้องตรวจยอด|Lain atau perlu penyelarasan
Website service orders|建站服务订单|建站服務訂單|Pedidos de servicios web|คำสั่งซื้อเว็บไซต์|Pesanan perkhidmatan web
Website & free tool statistics|网站与免费工具统计|網站與免費工具統計|Estadísticas de web y herramientas gratis|สถิติเบไซต์และเครื่องมือฟรี|Statistik laman dan alat percuma
Refresh orders|刷新订单|重新整理訂單|Actualizar pedidos|รีเฟรชคำสั่งซื้อ|Muat semula pesanan
Send test admin email|发送管理员测试邮件|傳送管理員測試郵件|Enviar correo de prueba al administrador|ส่งอีเมลทดสอบผู้ดูแล|Hantar e-mel ujian pentadbir
Send one marketing test to my email|向我的邮箱发送一次营销测试|向我的郵箱傳送一次營銷測試|Enviar una prueba comercial a mi correo|ส่งอีเมลทดสอบการตลาดให้ฉันหนึ่งครั้ง|Hantar satu ujian pemasaran ke e-mel saya
Check Sandbox Webhooks|检查沙盒 Webhook|檢查沙盒 Webhook|Revisar webhooks de prueba|ตรวจ Webhook ทดสอบ|Semak webhook ujian
← Billing center|← 账单中心|← 賬單中心|← Facturación|← ศูนย์การชำระเงิน|← Pusat bil
Historical billing review (read-only)|历史账单检查（只读）|歷史賬單檢查（只讀）|Facturación histórica (solo lectura)|ตรวจบิลย้อนหลัง (อ่านอย่างเดียว)|Bil terdahulu (baca sahaja)
This page does not modify Credits, Stripe payments or approval state. Only your own account records are shown.|此页仅展示本人账户记录，不更改积分、Stripe 付款或审批状态。|此頁僅展示本人賬戶記錄，不更改積分、Stripe 付款或審批狀態。|Solo se muestran tus registros. No se modifican créditos, pagos de Stripe ni aprobaciones.|แสดงข้อมูลของคุณเท่านั้น ไม่เปลี่ยนเครดิต การชำระ Stripe หรือสถานะอนุมัติ|Hanya rekod sendiri dipaparkan. Kredit, bayaran Stripe dan kelulusan tidak berubah.
Inspect my billing records|检查我的账单|檢查我的賬單|Revisar mis facturas|ตรวจบิลของฉัน|Semak bil saya
Sign in with your existing account to inspect.|请登录现有账户进行检查。|請登入現有賬戶進行檢查。|Accede con tu cuenta para consultar.|เข้าสู่ระบบด้วยบัญชีเดิมเพื่อตรวจสอบ|Log masuk dengan akaun sedia ada untuk menyemak.
Loading…|加载中…|載入中…|Cargando…|กำลังโหลด…|Memuatkan…
Email (optional)|邮箱（选填）|郵箱（選填）|Correo opcional|อีเมล (ไม่บังคับ)|E-mel pilihan
How would you rate KENJI Smart Tools?|你给 KENJI Smart Tools 打几分？|你給 KENJI Smart Tools 打幾分？|¿Cómo valoras KENJI Smart Tools?|คุณให้คะแนน KENJI Smart Tools เท่าไร|Bagaimana anda menilai KENJI Smart Tools?
Choose a rating|选择评分|選擇評分|Elige puntuación|เลือกคะแนน|Pilih penilaian
Excellent|非常好|非常好|Excelente|ดีเยี่ยม|Cemerlang
Good|好|好|Bueno|ดี|Baik
Average|一般|一般|Normal|ปานกลาง|Sederhana
Needs improvement|需要改进|需要改進|Necesita mejorar|ควรปรับปรุง|Perlu ditambah baik
Poor|差|差|Malo|แย่|Lemah
What is your feedback about?|反馈主题|反饋主題|¿Cuál es el tema?|หัวข้อความคิดเห็น|Topik maklum balas
Choose a topic|选择主题|選擇主題|Elige un tema|เลือกหัวข้อ|Pilih topik
WhatsApp Business integration|接入 WhatsApp Business|接入 WhatsApp Business|Integración de WhatsApp Business|การเชื่อมต่อ WhatsApp Business|Integrasi WhatsApp Business
Existing tools|现有工具|現有工具|Herramientas actuales|เครื่องมือปัจจุบัน|Alat sedia ada
Feature request|功能建议|功能建議|Solicitud de función|ขอฟีเจอร์|Permintaan ciri
Bug report|报告问题|報告問題|Informar de un error|แจ้งข้อผิดพลาด|Laporan ralat
General experience|整体体验|整體體驗|Experiencia general|ประสบการณ์โดยรวม|Pengalaman umum
Your review or feedback|你的评价或反馈|你的評價或反饋|Tu opinión|ความคิดเห็นของคุณ|Ulasan atau maklum balas anda
Share your experience, suggestions, or the features your business needs…|分享体验、建议或业务所需的功能…|分享體驗、建議或業務所需的功能…|Comparte tu experiencia, sugerencias o necesidades…|แบ่งปันประสบการณ์ คำแนะนำ หรือฟีเจอร์ที่ต้องการ…|Kongsi pengalaman, cadangan atau ciri yang diperlukan…
I give KENJI permission to contact me about this feedback if I provide an email. This does not grant permission to publish my review.|如果提供邮箱，我同意 KENJI 就此次反馈联系我。此授权不包括公开我的评价。|如果提供郵箱，我同意 KENJI 就此次反饋聯絡我。此授權不包括公開我的評價。|Si doy mi correo, autorizo a KENJI a contactarme sobre mi opinión. No autorizo su publicación.|หากให้อีเมล ยินยอมให้ KENJI ติดต่อเรื่องนี้ แต่ไม่อนุญาตให้เผยแพร่ความคิดเห็น|Jika memberi e-mel, saya benarkan KENJI menghubungi saya tentang maklum balas ini tanpa izin menerbitkannya.
Send review & feedback|提交评价和反馈|提交評價和反饋|Enviar opinión|ส่งความคิดเห็น|Hantar maklum balas
Submit directly here. No account needed. Do not include passwords, payment details or private information. See our|可直接提交，无需账户。请勿填写密码、支付资料或个人隐私。请参阅|可直接提交，無需賬戶。請勿填寫密碼、支付資料或個人隱私。請參閱|Envía sin cuenta. No incluyas contraseñas, datos de pago ni información privada. Consulta nuestra|ส่งได้โดยไม่มีบัญชี อย่าใส่รหัสผ่าน ข้อมูลชำระเงินหรือข้อมูลส่วนตัว โปรดอ่าน|Hantar tanpa akaun. Elakkan kata laluan, butiran bayaran dan data peribadi. Lihat
Privacy Policy|隐私政策|隱私政策|Política de privacidad|นโยบายความเป็นส่วนตัว|Dasar privasi
Please enter feedback.|请输入反馈。|請輸入反饋。|Escribe tu opinión.|โปรดกรอกความคิดเห็น|Masukkan maklum balas.
Sending feedback…|正在发送反馈…|正在傳送反饋…|Enviando opinión…|กำลังส่งความคิดเห็น…|Menghantar maklum balas…
Thank you! Your feedback has been received.|感谢反馈，已收到。|感謝反饋，已收到。|Gracias. Hemos recibido tu opinión.|ขอบคุณ เราได้รับความคิดเห็นแล้ว|Terima kasih. Maklum balas diterima.
Unable to send. Your feedback is still here. Try again.|发送失败，反馈内容已保留，请重试。|傳送失敗，反饋內容已保留，請重試。|No se pudo enviar. Se conserva el texto. Inténtalo de nuevo.|ส่งไม่สำเร็จ ข้อความยังอยู่ โปรดลองอีกครั้ง|Gagal dihantar. Teks masih ada. Cuba lagi.
Daily guest feedback limit reached.|已达到访客每日反馈次数上限。|已達到訪客每日反饋次數上限。|Has alcanzado el límite diario de opiniones.|ถึงขีดจำกัดความคิดเห็นวันนี้แล้ว|Had maklum balas harian dicapai.`.split('\n').map(row=>row.split('|'));
const labels=new Map(rows.map(row=>[row[0],row]));
for(const name of ['Checking administrator…','Checking administrator login…'])labels.set(name,labels.get('Checking administrator account…'));
for(const name of ['Sign in with verified administrator account.','Verified administrator sign-in required.','Verified sign-in required.','Sign in with the verified administrator account first.'])labels.set(name,labels.get('Sign in with the verified administrator account.'));
const feedback=document.querySelector('#feedback');
const root=feedback||document.body;
const statusSelector=feedback?'#feedback-status':'#status,#message,#who,#signedin,#emailresult,#marketingresult,[role="status"]';
let lang=getLocale();
if(!feedback){
 document.documentElement.lang=lang;
 const select=document.createElement('select');
 for(const [key,value] of Object.entries(languages))select.add(new Option(value,key,false,lang===key));
 select.setAttribute('aria-label',languages[lang]);
 select.onchange=()=>{setLocale(select.value);location.reload()};
 (root.querySelector('main')||root).prepend(select);
}
// Preserve form values when the visible option labels change language.
for(const option of root.querySelectorAll('option:not([value])'))option.value=option.textContent;
const originals=new WeakMap();
function translate(container){
 const index=Object.keys(languages).indexOf(lang);
 const walk=document.createTreeWalker(container,NodeFilter.SHOW_TEXT);
 for(let node;node=walk.nextNode();){
  if(node.parentElement.closest('script,style,textarea,pre,code,td,#records,#orders,#tickets,[contenteditable]'))continue;
  const prior=originals.get(node);
  const source=prior?.output===node.data?prior.source:node.data;
  const key=source.trim().replace(/^(?:← |[★☆]+ — )/,'');
  const row=labels.get(key)||labels.get(source.trim());
  if(!row)continue;
  const output=index>0?source.replace(labels.has(key)?key:source.trim(),row[index]):source;
  originals.set(node,{source,output});
  if(output!==node.data)node.data=output;
 }
 const input=container.querySelector('#feedback-message');
 if(input)input.placeholder=labels.get('Share your experience, suggestions, or the features your business needs…')[index];
}
translate(root);
for(const status of root.querySelectorAll(statusSelector))new MutationObserver(()=>translate(status)).observe(status,{childList:true,characterData:true,subtree:true});
if(feedback)document.addEventListener('kenji:display-locale',event=>{lang=event.detail;translate(root)});
