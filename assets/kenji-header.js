document.querySelectorAll("[data-kenji-header] [data-menu-toggle]").forEach(toggle => {
  const panel = document.getElementById(toggle.getAttribute("aria-controls"));
  if (!panel) return;

  const menuClass = toggle.dataset.menuClass;
  const openLabel = toggle.getAttribute("aria-label");
  const isOpen = () => toggle.getAttribute("aria-expanded") === "true";

  function setOpen(open) {
    if (menuClass) panel.classList.toggle(menuClass, open);
    else panel.hidden = !open;

    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : openLabel);
    toggle.textContent = open ? "×" : "☰";
  }

  toggle.addEventListener("click", () => setOpen(!isOpen()));
  document.addEventListener("click", event => {
    if (isOpen() && !toggle.contains(event.target) && !panel.contains(event.target)) setOpen(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !isOpen()) return;
    setOpen(false);
    toggle.focus({preventScroll: true});
  });
  if (toggle.hasAttribute("data-menu-close-on-link")) {
    panel.addEventListener("click", event => {
      if (event.target.closest("a")) setOpen(false);
    });
  }
});

(async()=>{const header=document.querySelector('[data-kenji-header]');if(!header||header.querySelector('[data-header-language]'))return;const row=header.querySelector('[data-header-row]')||header;const {languages,getLocale,setLocale}=await import('/assets/kenji-locale.mjs');const select=document.createElement('select');select.setAttribute('aria-label','Display language');select.setAttribute('data-header-language','');select.style.cssText='max-width:110px;font-size:12px;color:inherit;background:transparent;border:1px solid currentColor;border-radius:8px;padding:4px';for(const [key,name] of Object.entries(languages)){const option=document.createElement('option');option.value=key;option.textContent=name;option.style.color='#102846';select.append(option);}const labels={en:['Tools','AI & Membership','Website Services','About','Support','Home','Workspace','Membership','Account','Workspace home','Main website'], 'zh-CN':['工具','AI 与会员','网站服务','关于','客服','首页','工作台','会员','账户','工作台首页','主网站'],'zh-TW':['工具','AI 與會員','網站服務','關於','客服','首頁','工作台','會員','帳戶','工作台首頁','主網站'],es:['Herramientas','IA y membresía','Servicios web','Acerca de','Soporte','Inicio','Espacio de trabajo','Membresía','Cuenta','Inicio del espacio','Sitio principal'],th:['เครื่องมือ','AI และสมาชิก','บริการเว็บไซต์','เกี่ยวกับ','ช่วยเหลือ','หน้าหลัก','พื้นที่ทำงาน','สมาชิก','บัญชี','หน้าพื้นที่ทำงาน','เว็บไซต์หลัก'],ms:['Alat','AI dan keahlian','Perkhidmatan web','Tentang','Sokongan','Utama','Ruang kerja','Keahlian','Akaun','Utama ruang kerja','Laman utama']};const links=[...header.querySelectorAll('a')].map(a=>[a,labels.en.indexOf(a.textContent.trim())]).filter(([a,i])=>i>=0&&!a.id&&!a.children.length);function render(lang){document.documentElement.lang=lang;select.value=lang;for(const [a,i] of links)a.textContent=labels[lang][i];}row.append(select);if(location.pathname==='/workspace/billing.html'){select.style.position='static';select.style.marginInlineStart='auto';}render(getLocale());select.addEventListener('change',()=>{const lang=setLocale(select.value);render(lang);document.dispatchEvent(new CustomEvent('kenji:display-locale',{detail:lang}));});})().catch(console.error);
