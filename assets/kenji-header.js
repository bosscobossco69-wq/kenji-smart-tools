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
