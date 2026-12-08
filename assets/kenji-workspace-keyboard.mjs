const viewport = window.visualViewport;
const mobile = matchMedia("(max-width: 760px)");
const freeTools = document.getElementById("free-mode");
const frames = [document.getElementById("ai-tool-frame"), document.getElementById("tool-frame")];
const selector = 'textarea, input:not([type]), input[type="text"], input[type="search"], input[type="url"], input[type="email"], input[type="tel"], input[type="password"], input[type="number"], [contenteditable="true"]';
let baseline = 0;
let update = 0;

function getFocusedEditor() {
  const frame = document.activeElement;
  if (!frames.includes(frame) || !frame.getClientRects().length) return null;
  try {
    const input = frame.contentDocument?.activeElement;
    if (input?.matches(selector) && !input.readOnly && !input.disabled) return {frame, input};
  } catch {}
  return null;
}

function keepToolInputVisible({frame, input}, height) {
  const panel = freeTools.getBoundingClientRect();
  const field = input.getBoundingClientRect();
  const frameTop = frame.getBoundingClientRect().top + frame.clientTop;
  const top = Math.max(panel.top, viewport?.offsetTop || 0) + 12;
  const bottom = Math.min(panel.bottom, (viewport?.offsetTop || 0) + height) - 12;
  const fieldTop = frameTop + field.top;
  const fieldBottom = frameTop + field.bottom;
  if (fieldTop < top || field.height > bottom - top) {
    freeTools.scrollTop += fieldTop - top;
  } else if (fieldBottom > bottom) {
    freeTools.scrollTop += fieldBottom - bottom;
  }
}

function fit() {
  update = 0;
  const height = viewport?.height || innerHeight;
  const editor = getFocusedEditor();
  const unzoomed = !viewport || Math.abs(viewport.scale - 1) < 0.02;
  if (!editor && unzoomed) baseline = height;
  const open = Boolean(mobile.matches && editor && unzoomed && Math.max(baseline, innerHeight) - height > 100);
  document.documentElement.style.setProperty("--workspace-height", height + "px");
  document.body.classList.toggle("workspace-keyboard", open);
  if (!open) return;
  if (window.scrollY) window.scrollTo({top:0,behavior:"instant"});
  if (editor.frame.id === "tool-frame") keepToolInputVisible(editor, height);
}

function scheduleFit() {
  if (!update) update = requestAnimationFrame(fit);
}

for (const frame of frames) {
  const bind = () => {
    try {
      frame.contentDocument?.addEventListener("focusin", scheduleFit);
      frame.contentDocument?.addEventListener("focusout", scheduleFit);
    } catch {}
  };
  frame.addEventListener("load", bind);
  bind();
}
document.addEventListener("focusin", scheduleFit);
viewport?.addEventListener("resize", scheduleFit);
viewport?.addEventListener("scroll", scheduleFit);
window.addEventListener("resize", scheduleFit);
window.addEventListener("orientationchange", () => {
  baseline = 0;
  scheduleFit();
});
fit();
