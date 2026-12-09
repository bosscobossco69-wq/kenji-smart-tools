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

export function friendlyAuthError(error) {
  const code = error?.code || "";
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
