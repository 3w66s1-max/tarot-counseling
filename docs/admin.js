// 상담사(관리자) 페이지
import { configured, auth, db, isAdminUser, adminEmail, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithRedirect, signOut,
  doc, getDoc, setDoc, deleteDoc, onSnapshot, collection, getDocs, writeBatch } from "./fb.js";
import { $, esc, SPREADS, when, localInput, parseLocal, until, ago, faceHTML, readoutHTML, spreadHTML, cleanCards, ST_LABEL, statusOf, liveish } from "./tarot.js";
import { openChat, closeChat } from "./chat.js";

let reqs = {}, bks = {}, cfg = { title: "달빛 타로 상담소", reader: "상담사", notice: "" };
let view = "v-login", filter = "pending", detailUid = null, unsubs = [], firstLoad = true;

function show(id){ view = id; document.querySelectorAll(".view").forEach(v => v.classList.toggle("on", v.id === id)); window.scrollTo(0, 0); }
function note(msg){ $("topNote").textContent = msg || ""; $("topNote").hidden = !msg; }
$("loginFan").innerHTML = [17, 18, 19].map(i => faceHTML(i, false)).join("");

/* ---- 로그인 ---- */
$("login").onclick = async () => {
  const p = new GoogleAuthProvider();
  try { await signInWithPopup(auth, p); }
  catch (e) {
    if (e && (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment")) signInWithRedirect(auth, p);
    else if (e && e.code !== "auth/popup-closed-by-user") $("loginMsg").textContent = "로그인하지 못했어요. (" + (e.code || "오류") + ")";
  }
};
const doLogout = () => { closeChat(); signOut(auth); };
$("logout").onclick = doLogout; $("logout2").onclick = doLogout;

/* ---- 알림 (이 탭이 열려 있을 때만) ---- */
function canNotify(){ return "Notification" in window && Notification.permission === "granted"; }
function notify(title, body){ if (canNotify() && document.hidden){ try { new Notification(title, { body }); } catch (e) {} } }
function syncNotifyBtn(){ const b = $("notifyBtn"); if (!("Notification" in window)){ b.hidden = true; return; } b.textContent = Notification.permission === "granted" ? "알림 켜짐" : "알림 켜기"; b.disabled = Notification.permission !== "default"; }
$("notifyBtn").onclick = async () => { try { await Notification.requestPermission(); } catch (e) {} syncNotifyBtn(); };

/* ---- 목록 ---- */
function rows(){ return Object.entries(reqs).map(([u, r]) => { const bk = bks[u]; let st = statusOf(r, bk); if (st === "scheduled" && liveish(bk)) st = "live"; return { u, r, bk: bk && bk.rid === r.rid ? bk : null, st }; }); }
function renderAdmin(){
  const all = rows(), cnt = { pending: 0, scheduled: 0, done: 0, all: all.length };
  all.forEach(x => { if (x.st === "pending") cnt.pending++; else if (x.st === "scheduled" || x.st === "live") cnt.scheduled++; else cnt.done++; });
  $("pendBadge").textContent = cnt.pending; $("pendBadge").hidden = !cnt.pending;
  document.title = (cnt.pending ? `(${cnt.pending}) ` : "") + "상담사 대시보드";
  const F = [["pending", "대기"], ["scheduled", "예약"], ["done", "완료·거절"], ["all", "전체"]];
  $("filters").innerHTML = F.map(([k, l]) => `<button type="button" class="chip${filter === k ? " on" : ""}" data-f="${k}">${l} ${cnt[k]}</button>`).join("");
  const list = all.filter(x => filter === "all" || (filter === "pending" && x.st === "pending") || (filter === "scheduled" && (x.st === "scheduled" || x.st === "live")) || (filter === "done" && (x.st === "done" || x.st === "declined")));
  list.sort((a, b) => (a.st === "live") !== (b.st === "live") ? (a.st === "live" ? -1 : 1) : filter === "scheduled" ? (a.bk.slot - b.bk.slot) : (b.r.at || 0) - (a.r.at || 0));
  $("list").innerHTML = list.length ? list.map(x => {
    const cs = cleanCards(x.r.cards);
    const sub = x.st === "pending" ? ago(x.r.at || 0) + " 신청" : x.bk && x.bk.slot ? when(x.bk.slot) + (x.st === "scheduled" ? " · " + until(x.bk.slot) : "") : "";
    return `<button type="button" class="item" data-u="${esc(x.u)}"><span><span class="t">${esc(x.r.alias || "익명")}</span> <span class="tag">${esc(x.r.cat || "")}</span> <span class="hint">${esc(sub)}</span></span><span class="st ${x.st}">${ST_LABEL[x.st]}</span><span class="qx">${esc(x.r.q || "")}</span><span class="minis">${cs.map(c => faceHTML(c.i, c.r)).join("")}</span></button>`;
  }).join("") : `<div class="empty-state panel">${filter === "pending" ? "새 신청서가 없어요. 손님 페이지 주소를 친구들에게 보내면 여기에 쌓여요." : "이 목록은 비어 있어요."}</div>`;
}
$("filters").addEventListener("click", e => { const b = e.target.closest("[data-f]"); if (!b) return; filter = b.dataset.f; renderAdmin(); });
$("list").addEventListener("click", e => { const b = e.target.closest("[data-u]"); if (b) openDetail(b.dataset.u); });

/* ---- 설정 ---- */
$("openSettings").onclick = () => { const s = $("settings"); s.hidden = !s.hidden; $("cfTitle").value = cfg.title; $("cfReader").value = cfg.reader; $("cfNotice").value = cfg.notice; $("cfMsg").textContent = ""; };
$("cfSave").onclick = async () => {
  const c = { title: $("cfTitle").value.trim().slice(0, 30) || "달빛 타로 상담소", reader: $("cfReader").value.trim().slice(0, 20) || "상담사", notice: $("cfNotice").value.trim().slice(0, 300) };
  try { await setDoc(doc(db, "config", "site"), c); $("cfMsg").textContent = "저장했어요"; } catch (e) { $("cfMsg").textContent = "저장하지 못했어요"; }
};

/* ---- 상세 ---- */
let privLoaded = "";
async function openDetail(u){
  if (!reqs[u]){ show("v-admin"); renderAdmin(); return; }
  detailUid = u; show("v-detail");
  $("dSlot").value = ""; $("dNote").value = ""; $("dMsg").textContent = "";
  renderDetail(true);
  $("dPriv").value = ""; privLoaded = ""; $("dPrivMsg").textContent = ""; $("dDelAsk").hidden = true;
  try { const s = await getDoc(doc(db, "notes", u)); if (detailUid === u && s.exists() && s.data().rid === reqs[u].rid){ privLoaded = String(s.data().text || ""); $("dPriv").value = privLoaded; } } catch (e) {}
}
function renderDetail(fill){
  const u = detailUid, r = reqs[u]; if (!r) return;
  const bk = bks[u] && bks[u].rid === r.rid ? bks[u] : null;
  let st = statusOf(r, bks[u]); if (st === "scheduled" && liveish(bk)) st = "live";
  const cs = cleanCards(r.cards);
  $("dSt").className = "st " + st; $("dSt").textContent = ST_LABEL[st];
  $("dAlias").textContent = r.alias || "익명"; $("dCat").textContent = r.cat || "";
  $("dMeta").textContent = (SPREADS[r.spread] || SPREADS.three).n + " · " + when(r.at || 0) + " 신청";
  $("dQ").textContent = r.q || ""; $("dSpread").innerHTML = spreadHTML(cs, r.spread); $("dCards").innerHTML = readoutHTML(cs, r.spread, true);
  $("dMemoWrap").hidden = !r.memo; $("dMemo").textContent = r.memo || "";
  const times = (Array.isArray(r.times) ? r.times : []).filter(t => typeof t === "number");
  $("dPref").innerHTML = times.length ? times.map(t => `<button type="button" data-t="${t}">${esc(when(t))}</button>`).join("") : `<span class="hint">없음</span>`;
  $("dSlot").min = localInput(Date.now());
  if (fill){ $("dSlot").value = bk && bk.slot ? localInput(bk.slot) : (times[0] ? localInput(times[0]) : ""); $("dNote").value = bk ? bk.note || "" : ""; }
  const sched = bk && bk.status === "scheduled";
  $("dSchedHead").textContent = sched ? "예약 변경" : "상담 시간 정하기";
  $("dConfirm").textContent = sched ? "변경 저장" : "예약 확정";
  $("dLiveActs").hidden = !(bk && (bk.status === "scheduled" || bk.status === "done"));
  $("dChat").textContent = bk && bk.status === "done" ? "대화 기록 보기" : "채팅방 열기";
  $("dDone").hidden = !sched;
}
$("dPref").addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (b) $("dSlot").value = localInput(+b.dataset.t); });
$("dBack").onclick = () => { detailUid = null; show("v-admin"); renderAdmin(); };
async function writeBk(u, data){ const r = reqs[u]; if (!r) return; await setDoc(doc(db, "bookings", u), { rid: r.rid, at: Date.now(), slot: 0, note: "", ...data }); }
$("dConfirm").onclick = async () => {
  const slot = parseLocal($("dSlot").value); if (!slot){ $("dMsg").textContent = "확정할 시간을 골라 주세요."; return; }
  try { await writeBk(detailUid, { status: "scheduled", slot, note: $("dNote").value.trim().slice(0, 400) }); $("dMsg").textContent = "예약을 확정했어요. 손님 화면에 바로 표시돼요."; }
  catch (e) { $("dMsg").textContent = "저장하지 못했어요. 다시 시도해 주세요."; }
};
$("dDecline").onclick = async () => {
  try { await writeBk(detailUid, { status: "declined", note: $("dNote").value.trim().slice(0, 400) }); $("dMsg").textContent = "거절했어요. 적은 메시지가 손님에게 보여요."; }
  catch (e) { $("dMsg").textContent = "저장하지 못했어요."; }
};
async function markDone(u){ const bk = bks[u]; if (!bk) return; try { await writeBk(u, { status: "done", slot: bk.slot || 0, note: bk.note || "" }); } catch (e) {} }
$("dDone").onclick = () => markDone(detailUid);
$("dChat").onclick = () => {
  const u = detailUid, r = reqs[u], bk = bks[u];
  openChat({ uid: u, role: "reader", req: r, peerName: r.alias || "손님", readonly: !!bk && bk.status === "done" }); show("v-chat");
};
$("chatBack").onclick = () => { closeChat(); openDetail(detailUid); };
let endArmed = false;
$("chatEnd").onclick = async () => {
  if (!endArmed){ endArmed = true; $("chatEnd").textContent = "한 번 더 누르면 종료"; setTimeout(() => { endArmed = false; $("chatEnd").textContent = "상담 종료"; }, 4000); return; }
  endArmed = false; $("chatEnd").textContent = "상담 종료";
  const u = detailUid; await markDone(u); closeChat(); openDetail(u);
};
$("dPriv").addEventListener("blur", async () => {
  const u = detailUid, v = $("dPriv").value; if (!u || v === privLoaded) return;
  try { await setDoc(doc(db, "notes", u), { rid: reqs[u].rid, text: v.slice(0, 3000) }); privLoaded = v; $("dPrivMsg").textContent = "메모 저장됨"; }
  catch (e) { $("dPrivMsg").textContent = "메모를 저장하지 못했어요"; }
});
$("dDelete").onclick = () => { $("dDelAsk").hidden = false; };
$("dDelNo").onclick = () => { $("dDelAsk").hidden = true; };
$("dDelYes").onclick = async () => {
  const u = detailUid; if (!u) return;
  try {
    const msgs = await getDocs(collection(db, "chats", u, "messages"));
    const batch = writeBatch(db);
    msgs.docs.forEach(d => batch.delete(d.ref));
    ["requests", "bookings", "notes", "rooms"].forEach(c => batch.delete(doc(db, c, u)));
    await batch.commit();
    detailUid = null; show("v-admin"); renderAdmin();
  } catch (e) { $("dMsg").textContent = "삭제하지 못했어요."; }
};

/* ---- 시작 ---- */
function stop(){ unsubs.forEach(f => { try { f(); } catch (e) {} }); unsubs = []; reqs = {}; bks = {}; firstLoad = true; }
function start(){
  stop();
  unsubs.push(onSnapshot(doc(db, "config", "site"), s => { if (s.exists()){ const d = s.data(); cfg = { title: String(d.title || "달빛 타로 상담소"), reader: String(d.reader || "상담사"), notice: String(d.notice || "") }; } }, () => {}));
  unsubs.push(onSnapshot(collection(db, "requests"), s => {
    if (!firstLoad) s.docChanges().forEach(c => { if (c.type === "added" || (c.type === "modified" && reqs[c.doc.id] && reqs[c.doc.id].rid !== c.doc.data().rid)) notify("새 상담 신청", (c.doc.data().alias || "익명") + " · " + (c.doc.data().cat || "")); });
    firstLoad = false;
    reqs = {}; s.docs.forEach(d => { const x = d.data(); if (x && x.rid) reqs[d.id] = x; });
    renderAdmin(); if (view === "v-detail") renderDetail(false);
  }, e => note("신청서를 불러오지 못했어요. firestore.rules의 상담사 이메일이 맞는지 확인해 주세요.")));
  unsubs.push(onSnapshot(collection(db, "bookings"), s => {
    bks = {}; s.docs.forEach(d => { const x = d.data(); if (x && x.rid) bks[d.id] = x; });
    renderAdmin(); if (view === "v-detail") renderDetail(false);
  }, () => {}));
  show("v-admin"); renderAdmin();
}
setInterval(() => { if (view === "v-admin") renderAdmin(); if (view === "v-detail") renderDetail(false); }, 30000);

if (!configured){
  note("아직 Firebase 설정이 안 됐어요. config.js에 프로젝트 정보와 상담사 이메일을 넣어 주세요.");
  $("login").disabled = true;
} else {
  onAuthStateChanged(auth, user => {
    closeChat();
    if (isAdminUser(user)){ $("topActs").hidden = false; syncNotifyBtn(); start(); return; }
    stop(); $("topActs").hidden = true; show("v-login");
    if (user && !user.isAnonymous){ $("loginMsg").textContent = `${user.email || "이 계정"}은 상담사 계정이 아니에요. config.js와 firestore.rules에 적은 이메일(${adminEmail})로 로그인해 주세요.`; $("logout2").hidden = false; $("login").hidden = true; }
    else { $("loginMsg").textContent = "등록된 Google 계정으로 로그인해 주세요."; $("logout2").hidden = true; $("login").hidden = false; }
  });
}
