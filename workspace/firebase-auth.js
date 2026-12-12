import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  linkWithCredential,
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification as firebaseSendEmailVerification,
  signInWithEmailAndPassword,
  sendPasswordResetEmail as firebaseSendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  reload
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBIffU2WUjF2Xmi1hemPOcpUOZPFpj1Tnk",
  authDomain: "kenji-ai-workspace.firebaseapp.com",
  projectId: "kenji-ai-workspace",
  storageBucket: "kenji-ai-workspace.firebasestorage.app",
  messagingSenderId: "647960355000",
  appId: "1:647960355000:web:c38d1248c4b22968eb944d"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
// Keep the Firebase SDK's supported persistence fallbacks available on mobile browsers.
export const authReady = auth.authStateReady();

export {
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  reload
};

// Link only after the existing account has been authenticated and verified.
export async function linkExistingGoogle(user, pending) {
  if (!pending || !user?.emailVerified || auth.currentUser?.uid !== user.uid ||
      !pending.email || user.email?.toLowerCase() !== pending.email.toLowerCase()) {
    throw Object.assign(new Error("Account verification required"), {code:"auth/invalid-credential"});
  }
  return linkWithCredential(user, pending.credential);
}

const authTranslations={
 "auth/invalid-email": [
  "请输入有效邮箱。",
  "請輸入有效郵箱。",
  "Escribe un correo válido.",
  "ป้อนอีเมลที่ถูกต้อง",
  "Masukkan e-mel yang sah."
 ],
 "auth/missing-password": [
  "请输入密码。",
  "請輸入密碼。",
  "Escribe tu contraseña.",
  "กรอกรหัสผ่าน",
  "Masukkan kata laluan."
 ],
 "auth/weak-password": [
  "密码至少需要 6 个字符。",
  "密碼至少需要 6 個字元。",
  "Usa al menos 6 caracteres.",
  "ใช้รหัสผ่านอย่างน้อย 6 ตัว",
  "Gunakan sekurang-kurangnya 6 aksara."
 ],
 "auth/email-already-in-use": [
  "此邮箱可能已注册。请尝试登录或重置密码。",
  "此郵箱可能已註冊。請嘗試登入或重置密碼。",
  "Es posible que ya tengas cuenta. Accede o restablece la contraseña.",
  "อีเมลนี้อาจลงทะเบียนแล้ว ลองเข้าสู่ระบบหรือรีเซ็ตรหัสผ่าน",
  "Akaun mungkin wujud. Log masuk atau tetapkan semula kata laluan."
 ],
 "auth/too-many-requests": [
  "尝试次数过多，请稍后再试。",
  "嘗試次數過多，請稍後再試。",
  "Demasiados intentos. Espera y vuelve a intentarlo.",
  "ลองหลายครั้งเกินไป โปรดรอแล้วลองใหม่",
  "Terlalu banyak cubaan. Tunggu dan cuba lagi."
 ],
 "auth/network-request-failed": [
  "网络错误，请检查连接后重试。",
  "網路錯誤，請檢查連線後重試。",
  "Error de red. Revisa la conexión e inténtalo de nuevo.",
  "เครือข่ายผิดพลาด ตรวจการเชื่อมต่อแล้วลองใหม่",
  "Ralat rangkaian. Semak sambungan dan cuba lagi."
 ],
 "auth/user-disabled": [
  "账户已停用，请联系客服。",
  "賬戶已停用，請聯絡客服。",
  "Cuenta desactivada. Contacta con soporte.",
  "บัญชีถูกปิด โปรดติดต่อฝ่ายช่วยเหลือ",
  "Akaun dinyahaktifkan. Hubungi sokongan."
 ],
 "auth/invalid-credential": [
  "邮箱或密码不正确。",
  "郵箱或密碼不正確。",
  "Correo o contraseña incorrectos.",
  "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
  "E-mel atau kata laluan salah."
 ],
 "auth/operation-not-allowed": [
  "此登录方式尚未启用，请联系客服。",
  "此登入方式尚未啟用，請聯絡客服。",
  "Este método no está habilitado. Contacta con soporte.",
  "ยังไม่เปิดใช้วิธีนี้ โปรดติดต่อฝ่ายช่วยเหลือ",
  "Kaedah ini belum diaktifkan. Hubungi sokongan."
 ],
 "auth/popup-closed-by-user": [
  "已取消 Google 登录，请重试。",
  "已取消 Google 登入，請重試。",
  "Acceso con Google cancelado. Inténtalo de nuevo.",
  "ยกเลิกการเข้าสู่ระบบ Google แล้ว ลองใหม่",
  "Log masuk Google dibatalkan. Cuba lagi."
 ],
 "auth/popup-blocked": [
  "请允许弹窗后重新使用 Google 登录。",
  "請允許彈窗後重新使用 Google 登入。",
  "Permite ventanas emergentes y vuelve a acceder con Google.",
  "อนุญาตป๊อปอัปแล้วเข้าสู่ระบบ Google ใหม่",
  "Benarkan tetingkap timbul dan cuba log masuk Google lagi."
 ],
 "auth/unauthorized-domain": [
  "此域名未获 Firebase 登录授权。",
  "此域名未獲 Firebase 登入授權。",
  "Dominio no autorizado para Firebase.",
  "โดเมนนี้ไม่ได้รับอนุญาตให้ใช้ Firebase",
  "Domain tidak dibenarkan untuk Firebase."
 ],
 "auth/expired-action-code": [
  "邮件链接已过期，请重新申请。",
  "郵件連結已過期，請重新申請。",
  "El enlace ha caducado. Solicita otro.",
  "ลิงก์หมดอายุ โปรดขอใหม่",
  "Pautan tamat tempoh. Minta yang baharu."
 ],
 "auth/invalid-action-code": [
  "邮件链接无效或已使用。",
  "郵件連結無效或已使用。",
  "El enlace no es válido o ya se utilizó.",
  "ลิงก์ไม่ถูกต้องหรือใช้แล้ว",
  "Pautan tidak sah atau sudah digunakan."
 ],
 "auth/unknown": [
  "请求未完成，请重试。",
  "請求未完成，請重試。",
  "No se completó la solicitud. Inténtalo de nuevo.",
  "ไม่สามารถดำเนินการได้ โปรดลองอีกครั้ง",
  "Permintaan gagal. Cuba lagi."
 ]
};
export function friendlyAuthError(error) {
  const code = error?.code || "";
  const column=['zh-CN','zh-TW','es','th','ms'].indexOf(globalThis.document?.documentElement?.lang);
  const key=['auth/wrong-password','auth/user-not-found'].includes(code)?'auth/invalid-credential':code;
  if(column>=0)return (authTranslations[key]||authTranslations['auth/unknown'])[column];
  const messages = {
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/missing-password": "Please enter your password.",
    "auth/weak-password": "Please choose a password with at least 6 characters.",
    "auth/email-already-in-use": "An account may already exist for this email. Try signing in or resetting your password.",
    "auth/too-many-requests": "Too many attempts. Please wait a while and try again.",
    "auth/network-request-failed": "Network error. Check your connection and try again.",
    "auth/user-disabled": "This account is disabled. Please contact support.",
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/user-not-found": "Email or password is incorrect.",
    "auth/wrong-password": "Email or password is incorrect.",
    "auth/operation-not-allowed": "This sign-in method is not enabled in Firebase. Please contact support.",
    "auth/popup-closed-by-user": "Google sign-in was cancelled. Please try again.",
    "auth/popup-blocked": "Your browser blocked the Google sign-in window. Enable pop-ups or open this page in Safari or Chrome.",
    "auth/cancelled-popup-request": "Google sign-in was interrupted. Please try again.",
    "auth/account-exists-with-different-credential": "An account already uses this email with another sign-in method. Sign in with your existing method first; do not create a second account.",
    "auth/unauthorized-continue-uri": "This website is not authorized for Google sign-in.",
    "auth/unauthorized-domain": "This website domain is not authorized in Firebase Authentication.",
    "auth/expired-action-code": "This email link has expired. Please request a new one.",
    "auth/invalid-action-code": "This email link is invalid or has already been used."
  };
  return messages[code] || "We could not complete that request. Please try again.";
}

// Account confirmation only. Never send an address, token or marketing choice from form fields.
// The server verifies identity and enforces one delivery per newly created account.
const welcomeCutoff=Date.parse("2026-11-29T08:54:17.000Z");
let welcomeInFlight=null;
authReady.then(()=>onAuthStateChanged(auth,async user=>{
  if(!user?.emailVerified||Date.parse(user.metadata?.creationTime||"")<welcomeCutoff||!Number.isFinite(Date.parse(user.metadata?.creationTime||"")))return;
  const marker="kenji-welcome-v1:"+user.uid;
  try{if(sessionStorage.getItem(marker)==="done")return;}catch{}
  if(welcomeInFlight===user.uid)return;
  welcomeInFlight=user.uid;
  try{
    const token=await user.getIdToken();
    if(auth.currentUser?.uid!==user.uid)return;
    const r=await fetch("/api/account-billing?action=welcome_email",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:"{}",cache:"no-store",keepalive:true});
    if(r.ok){const d=await r.json();if(["sent","ineligible","review","disabled"].includes(d.status)){try{sessionStorage.setItem(marker,"done");}catch{}}}
  }catch{}finally{if(welcomeInFlight===user.uid)welcomeInFlight=null;}
})).catch(()=>{});

// Keep Firebase's original recovery path until the branded email transport is verified and enabled.
function securityReturn(settings) {
 const fallback = location.origin + "/workspace/login.html";
 let url = fallback;
 try {
  const requested = new URL(settings?.url);
  if (requested.origin === location.origin && !requested.username && !requested.password &&
      /^\/workspace\/login(?:\.(?:es|ms|th|zh-CN|zh-TW))?\.html$/.test(requested.pathname) &&
      !requested.search && !requested.hash) url = requested.href;
 } catch {}
 return {url, handleCodeInApp:false};
}
async function requestSecurityEmail(kind,body,token){
 const headers={"Content-Type":"application/json"};if(token)headers.Authorization="Bearer "+token;
 const r=await fetch("/api/account-billing?action="+kind,{method:"POST",headers,body:JSON.stringify(body),cache:"no-store"});
 if(!r.ok)throw Object.assign(Error("Email service unavailable"),{code:"auth/network-request-failed"});
 const d=await r.json();if(!["accepted","firebase_fallback"].includes(d.status))throw Error("Email service unavailable");return d.status;
}
export async function sendPasswordResetEmail(auth,email,settings){
 if(location.origin!=="https://kenjismarttools.com")return firebaseSendPasswordResetEmail(auth,email,securityReturn(settings));
 if(await requestSecurityEmail("password_reset",{email})==="firebase_fallback")return firebaseSendPasswordResetEmail(auth,email,securityReturn(settings));
}
export async function sendEmailVerification(user,settings){
 if(location.origin!=="https://kenjismarttools.com")return firebaseSendEmailVerification(user,securityReturn(settings));
 const token=await user.getIdToken();
 if(await requestSecurityEmail("email_verification",{},token)==="firebase_fallback")return firebaseSendEmailVerification(user,securityReturn(settings));
}
