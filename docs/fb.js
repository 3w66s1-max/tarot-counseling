// Firebase 연결 (설치 없이 CDN에서 불러와요)
import { firebaseConfig } from "./config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
export { doc, getDoc, setDoc, deleteDoc, onSnapshot, collection, query, orderBy, addDoc, getDocs, writeBatch, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export const configured = !String(firebaseConfig.apiKey || "").startsWith("YOUR_");
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

/* ---- 닉네임 로그인 ----
   Firebase는 이메일 형식의 아이디가 필요해서, 닉네임을 내부용 주소로 바꿔 써요.
   실제 메일은 오가지 않고, 화면에는 닉네임만 보여요. */
const DOMAIN = "users.tarot-counseling.app";
const NICK_RE = /^[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9_ ]{2,10}$/;
export const cleanNick = s => String(s || "").normalize("NFC").trim().replace(/\s+/g, " ");
export function nickProblem(s){
  const n = cleanNick(s);
  if (n.length < 2) return "닉네임은 2자 이상이에요.";
  if (n.length > 10) return "닉네임은 10자까지예요.";
  if (!NICK_RE.test(n)) return "닉네임에는 한글, 영어, 숫자, 밑줄(_), 띄어쓰기만 쓸 수 있어요.";
  return "";
}
const toEmail = n => { const b = new TextEncoder().encode(cleanNick(n).toLowerCase()); return "n" + [...b].map(x => x.toString(16).padStart(2, "0")).join("") + "@" + DOMAIN; };
export function nickOf(user){
  if (!user) return "";
  if (user.displayName) return user.displayName;
  const m = /^n([0-9a-f]+)@/.exec(user.email || ""); if (!m) return "";
  try { return new TextDecoder().decode(new Uint8Array(m[1].match(/../g).map(h => parseInt(h, 16)))); } catch (e) { return ""; }
}
export async function signUpNick(nick, pw){
  const n = cleanNick(nick);
  const cred = await createUserWithEmailAndPassword(auth, toEmail(n), pw);
  try { await updateProfile(cred.user, { displayName: n }); } catch (e) {}
  return cred.user;
}
export const signInNick = (nick, pw) => signInWithEmailAndPassword(auth, toEmail(nick), pw).then(c => c.user);
export function authError(e){
  const c = e && e.code || "";
  if (c === "auth/email-already-in-use") return "이미 누가 쓰고 있는 닉네임이에요. 다른 닉네임을 골라 주세요.";
  if (c === "auth/weak-password") return "비밀번호는 6자 이상으로 해 주세요.";
  if (c === "auth/invalid-credential" || c === "auth/wrong-password" || c === "auth/user-not-found" || c === "auth/invalid-email") return "닉네임 또는 비밀번호가 맞지 않아요.";
  if (c === "auth/too-many-requests") return "시도가 너무 많았어요. 잠시 후 다시 해 주세요.";
  if (c === "auth/operation-not-allowed") return "Firebase에서 '이메일/비밀번호' 로그인이 꺼져 있어요. 상담사에게 알려 주세요.";
  if (c === "auth/network-request-failed") return "인터넷 연결을 확인해 주세요.";
  return "로그인하지 못했어요. (" + (c || "오류") + ")";
}
