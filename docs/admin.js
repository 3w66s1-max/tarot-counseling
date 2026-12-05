// 상담사(관리자) 페이지
import { configured, auth, db, onAuthStateChanged, signOut, nickOf, nickProblem, cleanNick, signUpNick, signInNick, authError,
  doc, getDoc, setDoc, onSnapshot, collection, getDocs, writeBatch } from "./fb.js";
import { $, esc, SPREADS, when, localInput, parseLocal, until, ago, faceHTML, readoutHTML, spreadHTML, cleanCards, ST_LABEL, statusOf, liveish, todayStr, fillTimes, syncPast, joinDT, setDT, futureSlots, byDay, dayLabel, timeLabel } from "./tarot.js";
import { openChat, closeChat } from "./chat.js";

let reqs = {}, bks = {}, cfg = { title: "제일 타로 상담소", reader: "상담사", notice: "", slots: [], accepting: true };
let view = "v-login", filter = "pending", detailUid = null, unsubs = [], firstLoad = true;

function show(id){ view = id; document.querySelectorAll(".view").forEach(v => v.classList.toggle("on", v.id === id)); window.scrollTo(0, 0); }
function note(msg){ $("topNote").textContent = msg || ""; $("topNote").hidden = !msg; }
$("loginFan").innerHTML = [17, 18, 19].map(i => faceHTML(i)).join("");

/* ---- 로그인 ----
   상담사 계정은 처음 한 번 이 화면에서 만들어요. 만든 계정이 config/admin에 기록되고,
   그 뒤로는 아무도 상담사로 등록할 수 없어요. */
let adminUid = null, setupMode = false;
function loginErr(m){ $("loginErr").textContent = m; $("loginErr").hidden = !m; }
function renderLogin(user){
  show("v-login"); $("topActs").hidden = true; loginErr("");
  const isGuest = !!user;
  $("loginForm").hidden = isGuest; $("logout2").hidden = !isGuest;
  if (isGuest){
    $("loginHead").textContent = "상담사 계정이 아니에요";
    $("loginMsg").textContent = `지금 '${nickOf(user) || "손님"}' 닉네임으로 로그인돼 있어요. 상담사 닉네임으로 다시 로그인해 주세요.`;
    return;
  }
  setupMode = adminUid === null;
  $("loginHead").textContent = setupMode ? "상담사 계정 만들기" : "상담사 전용";
  $("loginMsg").textContent = setupMode ? "처음 한 번만 해요. 여기서 만든 닉네임이 상담사 계정이 되고, 그 뒤로는 다른 사람이 상담사로 등록할 수 없어요." : "상담사 닉네임과 비밀번호로 로그인해 주세요.";
  $("aPw2Wrap").hidden = !setupMode;
  $("aPw").autocomplete = setupMode ? "new-password" : "current-password";
  $("login").textContent = setupMode ? "상담사 계정 만들기" : "로그인";
}
$("loginForm").addEventListener("submit", async e => {
  e.preventDefault();
  const n = cleanNick($("aNick").value), pw = $("aPw").value;
  const p = nickProblem(n); if (p) return loginErr(p);
  if (pw.length < 6) return loginErr("비밀번호는 6자 이상으로 해 주세요.");
  if (setupMode && pw !== $("aPw2").value) return loginErr("비밀번호 확인이 달라요.");
  $("login").disabled = true; loginErr("");
  try {
    if (setupMode){
      const u = await signUpNick(n, pw);
      await setDoc(doc(db, "config", "admin"), { uid: u.uid, at: Date.now() });
    } else await signInNick(n, pw);
    $("aPw").value = ""; $("aPw2").value = "";
  } catch (x) {
    loginErr(x && x.code && String(x.code).startsWith("auth/") ? authError(x) : "상담사 등록에 실패했어요. 이미 다른 계정이 상담사로 등록돼 있을 수 있어요.");
  } finally { $("login").disabled = false; }
});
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
  document.title = (cnt.pending ? `(${cnt.pending}) ` : "") + "상담사 사무실";
  const F = [["pending", "대기"], ["scheduled", "예약"], ["done", "완료·거절"], ["all", "전체"]];
  $("filters").innerHTML = F.map(([k, l]) => `<button type="button" class="chip${filter === k ? " on" : ""}" data-f="${k}">${l} ${cnt[k]}</button>`).join("");
  const list = all.filter(x => filter === "all" || (filter === "pending" && x.st === "pending") || (filter === "scheduled" && (x.st === "scheduled" || x.st === "live")) || (filter === "done" && (x.st === "done" || x.st === "declined")));
  list.sort((a, b) => (a.st === "live") !== (b.st === "live") ? (a.st === "live" ? -1 : 1) : filter === "scheduled" ? (a.bk.slot - b.bk.slot) : (b.r.at || 0) - (a.r.at || 0));
  $("list").innerHTML = list.length ? list.map(x => {
    const cs = cleanCards(x.r.cards);
    const sub = x.st === "pending" ? ago(x.r.at || 0) + " 신청" : x.bk && x.bk.slot ? when(x.bk.slot) + (x.st === "scheduled" ? " · " + until(x.bk.slot) : "") : "";
    return `<button type="button" class="item" data-u="${esc(x.u)}"><span><span class="t">${esc(x.r.alias || "익명")}</span> <span class="tag">${esc(x.r.cat || "")}</span> <span class="hint">${esc(sub)}</span></span><span class="st ${x.st}">${ST_LABEL[x.st]}</span><span class="qx">${esc(x.r.q || "")}</span><span class="minis">${cs.map(c => faceHTML(c.i)).join("")}</span></button>`;
  }).join("") : `<div class="empty-state panel">${filter === "pending" ? "새 신청서가 없어요. 손님 페이지 주소를 친구들에게 보내면 여기에 쌓여요." : "이 목록은 비어 있어요."}</div>`;
}
$("filters").addEventListener("click", e => { const b = e.target.closest("[data-f]"); if (!b) return; filter = b.dataset.f; renderAdmin(); });
$("list").addEventListener("click", e => { const b = e.target.closest("[data-u]"); if (b) openDetail(b.dataset.u); });

/* ---- 설정 ---- */
$("openSettings").onclick = () => { const s = $("settings"); s.hidden = !s.hidden; $("cfTitle").value = cfg.title; $("cfReader").value = cfg.reader; $("cfNotice").value = cfg.notice; $("cfMsg").textContent = ""; };
$("cfSave").onclick = async () => {
  const c = { title: $("cfTitle").value.trim().slice(0, 30) || "제일 타로 상담소", reader: $("cfReader").value.trim().slice(0, 20) || "상담사", notice: $("cfNotice").value.trim().slice(0, 300) };
  try { await setDoc(doc(db, "config", "site"), c, { merge: true }); $("cfMsg").textContent = "저장했어요"; } catch (e) { $("cfMsg").textContent = "저장하지 못했어요"; }
};

/* ---- 신청 받을 시간 ---- */
function renderSlots(){
  const open = futureSlots(cfg.slots);
  $("openCount").textContent = open.length;
  const on = cfg.accepting !== false, live = on && open.length > 0;
  $("openState").className = "st " + (live ? "live" : "pending"); $("openState").textContent = !on ? "신청 꺼 둠" : open.length ? "신청 받는 중" : "열린 시간 없음";
  $("accToggle").setAttribute("aria-checked", String(on)); $("accTxt").textContent = on ? "켜짐" : "꺼짐";
  $("accDesc").textContent = !on ? "꺼 둠 · 손님 화면에 \"신청 마감\"이 떠요. 열어 둔 시간은 그대로 남아 있어요." : open.length ? `켜짐 · 열린 시간 ${open.length}개 중에서 손님이 신청할 수 있어요.` : "켜짐 · 하지만 열린 시간이 없어서 지금은 신청을 받을 수 없어요. '신청 받을 시간'에서 시간을 열어 주세요.";
  const days = byDay(open);
  $("openList").innerHTML = open.length ? [...days.entries()].map(([k, ts]) => `<div class="oday"><div class="row"><b>${esc(dayLabel(ts[0]))}</b><button type="button" class="btn danger sm" data-close-day="${k}">이 날 전부 닫기</button></div><div class="otimes">${ts.map(t => `<button type="button" data-close="${t}" title="눌러서 닫기">${esc(timeLabel(t))}</button>`).join("")}</div></div>`).join("") : `<p class="hint" style="margin:0">열린 시간이 없어요. 지금 손님 화면에는 "신청 마감"이 떠요.</p>`;
}
async function saveSlots(list, msg){
  const slots = futureSlots(list);
  try { await setDoc(doc(db, "config", "site"), { slots }, { merge: true }); cfg.slots = slots; renderSlots(); if (msg) $("oMsg").textContent = msg; }
  catch (e) { $("oMsg").textContent = "저장하지 못했어요. 다시 시도해 주세요."; }
}
$("openSlots").onclick = () => { const p = $("slotsPanel"); p.hidden = !p.hidden; fillTimes($("oFrom")); fillTimes($("oTo")); $("oDate").min = todayStr(); if (!$("oDate").value) $("oDate").value = todayStr(); $("oMsg").textContent = ""; renderSlots(); };
$("oFrom").addEventListener("change", () => { if (!$("oTo").value || $("oTo").value < $("oFrom").value) $("oTo").value = $("oFrom").value; });
$("oAdd").onclick = () => {
  const d = $("oDate").value, f = $("oFrom").value, t = $("oTo").value || f;
  if (!d || !f){ $("oMsg").textContent = "날짜와 시작 시간을 골라 주세요."; return; }
  if (t < f){ $("oMsg").textContent = "끝 시간이 시작 시간보다 빨라요."; return; }
  const start = joinDT(d, f), end = joinDT(d, t), add = [];
  for (let x = start; x <= end; x += 30 * 60000) if (x > Date.now()) add.push(x);
  if (!add.length){ $("oMsg").textContent = "이미 지난 시간이에요."; return; }
  saveSlots([...futureSlots(cfg.slots), ...add], `${dayLabel(start)} ${add.length}개 시간을 열었어요.`);
};
$("openList").addEventListener("click", e => {
  const one = e.target.closest("[data-close]"), day = e.target.closest("[data-close-day]");
  if (one){ const t = +one.dataset.close; saveSlots(futureSlots(cfg.slots).filter(x => x !== t), `${dayLabel(t)} ${timeLabel(t)}을(를) 닫았어요.`); }
  else if (day){ const k = day.dataset.closeDay, list = futureSlots(cfg.slots); saveSlots(list.filter(x => byDay([x]).keys().next().value !== k), "그 날 시간을 전부 닫았어요."); }
});

let accBusy = false;
$("accToggle").onclick = async () => {
  if (accBusy) return; accBusy = true;
  const next = cfg.accepting === false;
  try { await setDoc(doc(db, "config", "site"), { accepting: next }, { merge: true }); cfg.accepting = next; renderSlots(); }
  catch (e) { $("accDesc").textContent = "바꾸지 못했어요. 다시 눌러 주세요."; }
  finally { accBusy = false; }
};

/* ---- 상세 ---- */
let privLoaded = "";
async function openDetail(u){
  if (!reqs[u]){ show("v-admin"); renderAdmin(); return; }
  detailUid = u; show("v-detail");
  setDT($("dDate"), $("dTime"), 0); $("dNote").value = ""; $("dMsg").textContent = "";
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
  fillTimes($("dTime")); $("dDate").min = todayStr();
  if (fill){ setDT($("dDate"), $("dTime"), bk && bk.slot ? bk.slot : (times[0] || 0)); $("dNote").value = bk ? bk.note || "" : ""; }
  const sched = bk && bk.status === "scheduled";
  $("dSchedHead").textContent = sched ? "예약 변경" : "상담 시간 정하기";
  $("dConfirm").textContent = sched ? "변경 저장" : "예약 확정";
  $("dLiveActs").hidden = !(bk && (bk.status === "scheduled" || bk.status === "done"));
  $("dChat").textContent = bk && bk.status === "done" ? "대화 기록 보기" : "채팅방 열기";
  $("dDone").hidden = !sched;
}
$("dPref").addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (b) setDT($("dDate"), $("dTime"), +b.dataset.t); });
$("dBack").onclick = () => { detailUid = null; show("v-admin"); renderAdmin(); };
async function writeBk(u, data){ const r = reqs[u]; if (!r) return; await setDoc(doc(db, "bookings", u), { rid: r.rid, at: Date.now(), slot: 0, note: "", ...data }); }
$("dConfirm").onclick = async () => {
  const slot = joinDT($("dDate").value, $("dTime").value); if (!slot){ $("dMsg").textContent = "확정할 날짜와 시간을 둘 다 골라 주세요."; return; }
  try { await writeBk(detailUid, { status: "scheduled", slot, note: $("dNote").value.trim().slice(0, 400) }); $("dMsg").textContent = "예약을 확정했어요. 손님 화면에 바로 표시돼요."; if (futureSlots(cfg.slots).includes(slot)){ await saveSlots(futureSlots(cfg.slots).filter(x => x !== slot)); $("dMsg").textContent += " 그 시간은 신청 받기에서 닫았어요."; } }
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
let gen = 0;
function stop(){ gen++; unsubs.forEach(f => { try { f(); } catch (e) {} }); unsubs = []; reqs = {}; bks = {}; firstLoad = true; }
// 방금 상담사로 등록한 직후에는 서버가 등록을 아직 모를 수 있어서, 막히면 몇 번 다시 시도해요.
function listen(ref, onData, label){
  const my = gen; let tries = 0;
  const sub = () => {
    if (my !== gen) return;
    const un = onSnapshot(ref, s => { tries = 0; note(""); onData(s); }, () => {
      if (my !== gen) return;
      if (++tries <= 5) setTimeout(sub, 1500 * tries);
      else note(label + "을(를) 불러오지 못했어요. 새로고침해 보고, 계속되면 Firestore 규칙을 그대로 붙여넣고 게시했는지 확인해 주세요.");
    });
    unsubs.push(un);
  };
  sub();
}
function start(){
  stop();
  listen(doc(db, "config", "site"), s => { if (s.exists()){ const d = s.data(); cfg = { title: String(d.title || "제일 타로 상담소"), reader: String(d.reader || "상담사"), notice: String(d.notice || ""), slots: Array.isArray(d.slots) ? d.slots.filter(t => typeof t === "number") : [], accepting: d.accepting !== false }; } renderSlots(); }, "상담소 설정");
  listen(collection(db, "requests"), s => {
    if (!firstLoad) s.docChanges().forEach(c => { if (c.type === "added" || (c.type === "modified" && reqs[c.doc.id] && reqs[c.doc.id].rid !== c.doc.data().rid)) notify("새 상담 신청", (c.doc.data().alias || "익명") + " · " + (c.doc.data().cat || "")); });
    firstLoad = false;
    reqs = {}; s.docs.forEach(d => { const x = d.data(); if (x && x.rid) reqs[d.id] = x; });
    renderAdmin(); if (view === "v-detail") renderDetail(false);
  }, "신청서");
  listen(collection(db, "bookings"), s => {
    bks = {}; s.docs.forEach(d => { const x = d.data(); if (x && x.rid) bks[d.id] = x; });
    renderAdmin(); if (view === "v-detail") renderDetail(false);
  }, "예약");
  show("v-admin"); renderAdmin();
}
setInterval(() => { if (view === "v-admin") renderAdmin(); if (view === "v-detail") renderDetail(false); }, 30000);

if (!configured){
  note("아직 Firebase 설정이 안 됐어요. docs/config.js에 Firebase 프로젝트 정보를 넣어 주세요.");
  $("loginForm").hidden = false; $("login").disabled = true;
} else {
  let curUser = null, adminKnown = false;
  const decide = () => {
    if (!adminKnown) return;
    if (curUser && adminUid && curUser.uid === adminUid){ if (view === "v-login"){ $("topActs").hidden = false; syncNotifyBtn(); start(); } return; }
    if (curUser && adminUid === null && setupMode) return; // 방금 가입한 직후, 등록을 마치는 중
    closeChat(); stop(); renderLogin(curUser);
  };
  onSnapshot(doc(db, "config", "admin"), s => { if (s.metadata && s.metadata.hasPendingWrites) return; adminUid = s.exists() ? String(s.data().uid || "") || null : null; adminKnown = true; decide(); },
    () => { adminKnown = true; note("상담소 정보를 불러오지 못했어요. Firestore 규칙을 게시했는지 확인해 주세요."); decide(); });
  onAuthStateChanged(auth, user => { curUser = user; if (!user) view = "v-login"; decide(); });
}
