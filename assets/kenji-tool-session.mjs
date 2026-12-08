// The workspace owns the session for its two same-origin tool frames.
export async function getToolSession(frameId, currentWindow = window, loadAuth = () => import("/workspace/firebase-auth.js")) {
  const parent = currentWindow.parent;
  const frames = frameId ? [frameId] : ["tool-frame", "ai-tool-frame"];
  let shared;
  if (parent !== currentWindow) {
    try {
      const location = parent.location;
      if (location.origin === currentWindow.location.origin &&
          ["/workspace/", "/workspace/index.html"].includes(location.pathname) &&
          frames.some(id => parent.document.getElementById(id)?.contentWindow === currentWindow)) {
        shared = parent.__kenjiWorkspaceAuthReady;
      }
    } catch {
      // Standalone and cross-origin pages use their own same-origin Firebase module.
    }
  }
  // A failed workspace initialization must not start a competing session in a frame.
  return await (shared ?? loadAuth());
}
