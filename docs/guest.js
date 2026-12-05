// 손님 페이지
import { configured, auth, db, onAuthStateChanged, signOut, nickOf, nickProblem, cleanNick, signUpNick, signInNick, authError, doc, setDoc, deleteDoc, onSnapshot } from "./fb.js";
import { $, esc, card, SPREADS, CATS, newAlias, rid, when, localInput, parseLocal, until, faceHTML, backHTML, readoutHTML, cleanCards, statusOf, liveish, futureSlots, byDay, dayLabel, timeLabel, dayKey } from "./tarot.js";
import { openChat, closeChat } from "./chat.js";

let uid = null, nick = "", cfg = { title: "제일 타로 상담소", reader: "상담사", notice: "", slots: [] }, cfgLoaded = false;
let pickSel = [], pickDay = "";
const openSlots = () => cfg.accepting === false ? [] : futureSlots(cfg.slots);
const isOpen = () => openSlots().length > 0;
let myReq = null, myBk = null, draft = null, view = "v-home", authReady = false, afterAuth = null, unsubs = [];

function show(id){ view = id; document.querySelectorAll(".view").forEach(v => v.classList.toggle("on", v.id === id)); window.scrollTo(0, 0); }
function note(msg){ $("topNote").textContent = msg || ""; $("topNote").hidden = !msg; }


/* ---- 로그인·가입 ---- */
let authMode = "up";
function setAuthMode(m){
  authMode = m;
  [...$("authTabs").children].forEach(b => b.classList.toggle("on", b.dataset.m === m));
  $("authHead").textContent = m === "up" ? "닉네임 만들기" : "다시 오셨네요";
  $("authSub").textContent = m === "up" ? "상담사에게는 이 닉네임만 보여요. 실명이나 연락처는 필요 없어요." : "만들었던 닉네임과 비밀번호를 입력해 주세요.";
  $("pw2Wrap").hidden = m !== "up"; $("suggest").hidden = m !== "up";
  $("pw").autocomplete = m === "up" ? "new-password" : "current-password";
  $("authGo").textContent = m === "up" ? "시작하기" : "로그인";
  $("authErr").hidden = true;
}
function needLogin(next){ afterAuth = next; setAuthMode("up"); show("v-auth"); setTimeout(() => $("nick").focus(), 50); }
$("authTabs").addEventListener("click", e => { const b = e.target.closest("[data-m]"); if (b) setAuthMode(b.dataset.m); });
$("suggest").onclick = () => { $("nick").value = newAlias().replace(/ \d+$/, "").slice(0, 10); };
$("authBack").onclick = () => { afterAuth = null; show("v-home"); };
$("loginTop").onclick = () => { needLogin(null); setAuthMode("in"); };
$("authForm").addEventListener("submit", async e => {
  e.preventDefault();
  const n = cleanNick($("nick").value), pw = $("pw").value, err = m => { $("authErr").textContent = m; $("authErr").hidden = false; };
  const p = nickProblem(n); if (p) return err(p);
  if (pw.length < 6) return err("비밀번호는 6자 이상으로 해 주세요.");
  if (authMode === "up" && pw !== $("pw2").value) return err("비밀번호 확인이 달라요.");
  if (!configured) return err("상담소가 아직 준비 중이에요. 조금 뒤에 다시 와 주세요.");
  $("authGo").disabled = true;
  try { if (authMode === "up") await signUpNick(n, pw); else await signInNick(n, pw); $("pw").value = ""; $("pw2").value = ""; }
  catch (x) { err(authError(x)); }
  finally { $("authGo").disabled = false; }
});
$("logoutBtn").onclick = () => { closeChat(); signOut(auth); };

/* ---- 신청서 작성 ---- */
let saved = {};
try { saved = JSON.parse(localStorage.getItem("tarotDraft") || "{}") || {}; } catch (e) {}
function saveLocal(){ try { localStorage.setItem("tarotDraft", JSON.stringify({ q: $("q").value, cat: draft.cat, spread: draft.spread })); } catch (e) {} }
function startDraft(){
  draft = { cat: saved.cat || "연애", q: saved.q || "", spread: saved.spread || "three", deck: [], picks: [] };
  $("q").value = draft.q; $("qCount").textContent = draft.q.length;
  renderAsk();
}
function goAsk(){ if (!uid){ needLogin(goAsk); return; } if (myReq){ goStatus(); return; } if (cfgLoaded && !isOpen()){ show("v-home"); note("지금은 신청을 받지 않아요. 상담사가 다시 열면 신청할 수 있어요."); window.scrollTo(0, 0); return; } note(""); if (!draft) startDraft(); $("askNick").textContent = nick; show("v-ask"); }
function renderAsk(){
  $("cats").innerHTML = CATS.map(c => `<button type="button" class="chip${c === draft.cat ? " on" : ""}" data-c="${c}">${c}</button>`).join("");
  $("spreads").innerHTML = Object.entries(SPREADS).map(([k, s]) => `<button type="button" class="sp${k === draft.spread ? " on" : ""}" data-s="${k}"><span class="dots">${s.pos.map(() => "<i></i>").join("")}</span><b>${s.n}</b><span>${s.d}</span></button>`).join("");
}
$("cats").addEventListener("click", e => { const b = e.target.closest("[data-c]"); if (!b) return; draft.cat = b.dataset.c; renderAsk(); saveLocal(); });
$("spreads").addEventListener("click", e => { const b = e.target.closest("[data-s]"); if (!b) return; draft.spread = b.dataset.s; renderAsk(); saveLocal(); });
$("q").addEventListener("input", () => { $("qCount").textContent = $("q").value.length; saveLocal(); });
$("goAsk").onclick = goAsk;
document.querySelectorAll('[data-go="ask"]').forEach(b => b.addEventListener("click", goAsk));
$("askBack").onclick = () => goHome();
$("goDraw").onclick = () => {
  draft.q = $("q").value.trim();
  if (draft.q.length < 5){ $("askErr").textContent = "질문을 조금 더 자세히 적어 주세요 (5자 이상)."; $("askErr").hidden = false; return; }
  $("askErr").hidden = true; shuffle(); show("v-draw");
};

/* ---- 카드 뽑기 ---- */
function shuffle(){
  const d = [...Array(78).keys()];
  for (let i = d.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  draft.deck = d; draft.picks = []; renderDraw(true);
}
function renderDraw(anim){
  const sp = SPREADS[draft.spread], left = sp.pos.length - draft.picks.length;
  $("drawTitle").textContent = left ? `카드 ${left}장을 골라 주세요` : "카드가 펼쳐졌어요";
  $("drawHint").textContent = left ? "78장을 전부 펼쳐 놨어요. 질문을 떠올리며 끌리는 카드를 누르세요." : "마음에 걸리면 다시 섞을 수 있어요.";
  $("slots").innerHTML = sp.pos.map((p, k) => {
    const x = draft.picks[k];
    if (!x) return `<div class="slot"><div class="empty"></div></div>`;
    return `<div class="slot flip"><div class="in">${faceHTML(x.i, x.r)}</div><span class="cap">${esc(card(x.i).name)}</span></div>`;
  }).join("");
  const used = new Set(draft.picks.map(x => x.j)), deck = $("deck");
  deck.innerHTML = draft.deck.map((_, j) => `<button type="button" data-j="${j}" aria-label="카드 ${j + 1}" class="${used.has(j) ? "gone" : ""}" style="--dx:${Math.round(Math.random() * 16 - 8)}px;--dr:${Math.round(Math.random() * 12 - 6)}deg">${backHTML()}</button>`).join("");
  deck.classList.remove("shuf"); if (anim){ void deck.offsetWidth; deck.classList.add("shuf"); }
  deck.hidden = !left; $("drawDone").hidden = !!left;
}
$("deck").addEventListener("click", e => {
  const b = e.target.closest("[data-j]"); if (!b) return;
  if (draft.picks.length >= SPREADS[draft.spread].pos.length) return;
  const j = +b.dataset.j; if (draft.picks.some(x => x.j === j)) return;
  draft.picks.push({ i: draft.deck[j], r: false, j }); renderDraw(false);
  if (draft.picks.length === SPREADS[draft.spread].pos.length) $("slots").scrollIntoView({ behavior: "smooth", block: "start" });
});
$("reShuffle").onclick = shuffle;
$("drawBack").onclick = () => show("v-ask");
$("goSend").onclick = () => { renderSend(); show("v-send"); };

/* ---- 신청서 보내기 ---- */
function renderSend(){
  $("sAlias").textContent = nick; $("sCat").textContent = draft.cat; $("sQ").textContent = draft.q;
  $("sCards").innerHTML = readoutHTML(draft.picks, draft.spread, false);
  $("sendErr").hidden = true; renderPicker();
}
/* 상담사가 열어 둔 시간 중에서 최대 3개 고르기 */
function renderPicker(){
  const open = openSlots(), days = byDay(open);
  $("pickEmpty").textContent = cfg.accepting === false ? "지금은 신청을 받지 않아요. 상담사가 신청을 다시 열면 보내 주세요." : "지금은 열린 시간이 없어요. 상담사가 시간을 열면 다시 신청해 주세요.";
  pickSel = pickSel.filter(t => open.includes(t));
  $("pickEmpty").hidden = open.length > 0; $("pickWrap").hidden = !open.length;
  if (!open.length) return;
  if (!days.has(pickDay)) pickDay = days.keys().next().value;
  $("days").innerHTML = [...days.entries()].map(([k, ts]) => { const n = pickSel.filter(t => dayKey(t) === k).length; return `<button type="button" class="chip${k === pickDay ? " on" : ""}" data-day="${k}">${esc(dayLabel(ts[0]))}${n ? ` <b class="cnt">${n}</b>` : ""}</button>`; }).join("");
  $("slotgrid").innerHTML = (days.get(pickDay) || []).map(t => { const on = pickSel.includes(t); return `<button type="button" class="tbtn${on ? " on" : ""}" data-t="${t}" ${!on && pickSel.length >= 3 ? "disabled" : ""}>${esc(timeLabel(t))}</button>`; }).join("");
  $("picked").innerHTML = pickSel.length ? pickSel.map(t => `<button type="button" class="pk" data-x="${t}">${esc(when(t))} ✕</button>`).join("") : `<span class="hint">아직 고른 시간이 없어요.</span>`;
  $("pickCount").textContent = pickSel.length + "/3";
}
$("days").addEventListener("click", e => { const b = e.target.closest("[data-day]"); if (!b) return; pickDay = b.dataset.day; renderPicker(); });
$("slotgrid").addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (!b) return; const t = +b.dataset.t; pickSel = pickSel.includes(t) ? pickSel.filter(x => x !== t) : pickSel.length < 3 ? [...pickSel, t].sort((x, y) => x - y) : pickSel; renderPicker(); });
$("picked").addEventListener("click", e => { const b = e.target.closest("[data-x]"); if (!b) return; pickSel = pickSel.filter(x => x !== +b.dataset.x); renderPicker(); });
function copyTextOf(){
  const times = pickSel.map(when);
  return `[타로 상담 신청]\n닉네임: ${nick}\n주제: ${draft.cat}\n질문: ${draft.q}\n\n카드 (${SPREADS[draft.spread].n})\n` + draft.picks.map(x => `- ${card(x.i).name}`).join("\n") + `\n\n희망 시간: ${times.join(" / ") || "미정"}` + ($("memo").value.trim() ? `\n한마디: ${$("memo").value.trim()}` : "");
}
function sendFail(msg, noCopy){ $("sendErrMsg").textContent = msg; $("copyText").textContent = copyTextOf(); $("copyText").hidden = !!noCopy; $("copyBtn").hidden = !!noCopy; $("sendErr").hidden = false; }
$("copyBtn").onclick = async () => { try { await navigator.clipboard.writeText($("copyText").textContent); $("copyBtn").textContent = "복사했어요"; } catch (e) { $("copyBtn").textContent = "길게 눌러 직접 복사해 주세요"; } };
$("sendBack").onclick = () => show("v-draw");
$("submit").onclick = async () => {
  const open = openSlots(), times = pickSel.filter(t => open.includes(t));
  if (!times.length){ renderPicker(); sendFail(open.length ? "상담 받을 시간을 하나 이상 골라 주세요." : $("pickEmpty").textContent, true); return; }
  if (!uid){ needLogin(() => { renderSend(); show("v-send"); }); return; }
  const data = { rid: rid(), alias: nick.slice(0, 20), cat: draft.cat, q: draft.q.slice(0, 800), spread: draft.spread, cards: draft.picks.map(x => ({ i: x.i, r: x.r })), times, memo: $("memo").value.trim().slice(0, 400), at: Date.now() };
  $("submit").disabled = true; $("submit").textContent = "보내는 중…";
  try {
    await setDoc(doc(db, "requests", uid), data);
    myReq = data; try { localStorage.removeItem("tarotDraft"); } catch (e) {} saved = {}; draft = null;
    updateCta(); goStatus();
  } catch (e) {
    sendFail("신청서를 보내지 못했어요. 잠시 후 다시 눌러 보거나, 아래 내용을 복사해 상담사에게 직접 보내 주세요.");
  } finally { $("submit").disabled = false; $("submit").textContent = "신청서 보내기"; }
};

/* ---- 진행 상황 ---- */
// 첫 화면(전단지)은 언제든 갈 수 있고, 내 신청은 따로 봐요
function goHome(){ closeChat(); show("v-home"); }
function goStatus(){ if (!myReq){ goHome(); return; } renderStatus(); show("v-status"); }
function updateCta(){
  const open = isOpen();
  $("closedBand").hidden = open || !cfgLoaded || !!myReq;
  $("goAsk").textContent = myReq ? "☞ 내 신청 확인하기" : (open || !cfgLoaded ? "☞ 상담 신청 바로 가기" : "☞ 신청 마감 (열리면 다시)");
  $("myBtn").hidden = !myReq;
}
$("homeLink").addEventListener("click", e => { e.preventDefault(); goHome(); });
$("myBtn").onclick = goStatus;
function renderStatus(){
  if (!myReq) return;
  const st = statusOf(myReq, myBk), bk = myBk && myBk.rid === myReq.rid ? myBk : null, live = liveish(bk);
  $("stAlias").textContent = (myReq.alias || nick) + " 님의 신청서";
  const steps = st === "scheduled" ? (live ? 3 : 2) : st === "done" ? 4 : 1;
  [...$("stTrack").children].forEach((d, k) => d.classList.toggle("on", k < steps));
  let head = "", body = "", acts = "";
  if (st === "pending"){ head = "상담사가 신청서를 읽는 중이에요"; body = `<p class="hint">시간이 정해지면 이 화면에 바로 표시돼요. 보낸 희망 시간: ${(myReq.times || []).map(t => esc(when(t))).join(", ")}</p>`; acts = `<button class="btn danger sm" data-a="cancel" type="button">신청 취소</button>`; }
  else if (st === "scheduled"){ head = live ? "상담 시간이에요" : "상담이 예약됐어요"; body = `<div class="when">${esc(when(bk.slot))}</div><div class="count">${live ? "채팅방이 열렸어요" : esc(until(bk.slot)) + " · 10분 전부터 입장 가능"}</div>${bk.note ? `<div class="msgbox">${esc(bk.note)}</div>` : ""}`; acts = `<button class="btn" data-a="enter" type="button" ${live ? "" : "disabled"}>익명 채팅방 입장</button>`; }
  else if (st === "done"){ head = "상담이 끝났어요"; body = `<p class="hint">이야기 나눠 줘서 고마워요. 대화 기록은 다시 볼 수 있어요.</p>`; acts = `<button class="btn ghost" data-a="log" type="button">대화 다시 보기</button><button class="btn" data-a="new" type="button">새 상담 신청</button>`; }
  else if (st === "declined"){ head = "이번에는 상담이 어렵대요"; body = bk && bk.note ? `<div class="msgbox">${esc(bk.note)}</div>` : ""; acts = `<button class="btn" data-a="new" type="button">다시 신청하기</button>`; }
  acts += `<button class="btn ghost" data-a="home" type="button">처음 화면으로</button>`;
  $("stHead").textContent = head; $("stBody").innerHTML = body; $("stActs").innerHTML = acts;
  $("stQ").textContent = myReq.q; $("stCards").innerHTML = readoutHTML(cleanCards(myReq.cards), myReq.spread, false);
}
let cancelArmed = false;
$("stActs").addEventListener("click", async e => {
  const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a;
  if (a === "enter" || a === "log"){ openChat({ uid, role: "guest", req: myReq, peerName: cfg.reader || "상담사", readonly: a === "log" }); show("v-chat"); }
  else if (a === "home") goHome();
  else if (a === "new"){ startDraft(); $("askNick").textContent = nick; show("v-ask"); }
  else if (a === "cancel"){
    if (!cancelArmed){ cancelArmed = true; b.textContent = "한 번 더 누르면 취소돼요"; setTimeout(() => { cancelArmed = false; if (b.isConnected) b.textContent = "신청 취소"; }, 4000); return; }
    cancelArmed = false;
    try { await deleteDoc(doc(db, "requests", uid)); myReq = null; updateCta(); goHome(); } catch (err) { b.textContent = "취소하지 못했어요"; }
  }
});
$("chatBack").onclick = () => { closeChat(); goStatus(); };

/* ---- 시작 ---- */
function applyCfg(){
  $("siteTitle").textContent = cfg.title; document.title = cfg.title;
  const open = isOpen(); updateCta();
  if (open && $("topNote").textContent.startsWith("지금은 신청을 받지")) note("");
  if (view === "v-send") renderPicker();
  if (cfg.notice) $("homeNotice").textContent = cfg.notice;
}
setInterval(() => { if (view === "v-status") renderStatus(); }, 30000);

function stopUser(){ unsubs.forEach(f => { try { f(); } catch (e) {} }); unsubs = []; uid = null; nick = ""; myReq = null; myBk = null; }
if (!configured){
  note("상담소가 아직 준비 중이에요. (상담사: docs/config.js에 Firebase 정보를 넣어 주세요)");
} else {
  onSnapshot(doc(db, "config", "site"), s => {
    if (s.exists()){ const d = s.data(); cfg = { title: String(d.title || "제일 타로 상담소"), reader: String(d.reader || "상담사"), notice: String(d.notice || ""), slots: Array.isArray(d.slots) ? d.slots.filter(t => typeof t === "number") : [], accepting: d.accepting !== false }; }
    cfgLoaded = true;
    applyCfg();
  }, () => {});
  onAuthStateChanged(auth, user => {
    authReady = true;
    $("userBox").hidden = !user; $("loginTop").hidden = !!user;
    if (!user){
      closeChat(); stopUser(); updateCta();
      if (view !== "v-auth" && view !== "v-ask" && view !== "v-draw") show("v-home");
      return;
    }
    if (uid === user.uid) return;
    stopUser(); uid = user.uid; nick = nickOf(user) || "손님"; $("userNick").textContent = nick;
    let first = true;
    unsubs.push(onSnapshot(doc(db, "requests", uid), s => {
      myReq = s.exists() ? s.data() : null;
      if (first){ first = false; if (view === "v-auth"){ const f = afterAuth; afterAuth = null; if (f) f(); else if (myReq) goStatus(); else goHome(); return; } }
      updateCta();
      if (view === "v-status") goStatus();
    }, () => {}));
    unsubs.push(onSnapshot(doc(db, "bookings", uid), s => {
      myBk = s.exists() ? s.data() : null;
      if (view === "v-status") renderStatus();
    }, () => {}));
  });
}
