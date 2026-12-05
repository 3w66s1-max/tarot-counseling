// 익명 채팅 (손님·상담사 공통). 메시지는 chats/{손님uid}/messages, 접속 상태는 rooms/{손님uid}
import { db, collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, doc, setDoc } from "./fb.js";
import { $, esc, fmtT, faceHTML, cleanCards, SPREADS, card } from "./tarot.js";

let cur = null;
const ONLINE_MS = 70000;

// o = {uid, role:"guest"|"reader", req, peerName, readonly, onEnd?}
export function openChat(o){
  closeChat();
  cur = { ...o, msgs: null, room: {}, un: [], hb: null, tick: null, typingT: null, typingOn: false };
  const me = o.role === "guest" ? "guest" : "reader";
  $("peerName").textContent = o.peerName;
  const pos = (SPREADS[o.req.spread] || SPREADS.three).pos;
  $("chatCards").innerHTML = cleanCards(o.req.cards).map((x, k) => `<div class="mini">${faceHTML(x.i)}<small>${esc(card(x.i).name)}</small></div>`).join("") + `<div class="qmini">${esc(o.req.q)}</div>`;
  $("chatEnd").hidden = o.role !== "reader" || !!o.readonly;
  $("msgIn").disabled = !!o.readonly; $("sendMsg").disabled = !!o.readonly;
  $("msgIn").placeholder = o.readonly ? "종료된 상담이에요" : "메시지를 입력하세요";
  $("msgs").innerHTML = `<div class="sys">대화를 불러오는 중…</div>`;
  $("typing").textContent = "";

  const q = query(collection(db, "chats", o.uid, "messages"), orderBy("at"));
  cur.un.push(onSnapshot(q, s => {
    if (!cur) return;
    cur.msgs = s.docs.map(d => d.data({ serverTimestamps: "estimate" })).filter(m => m && m.rid === o.req.rid && typeof m.t === "string");
    renderMsgs();
  }, () => { $("msgs").innerHTML = `<div class="sys">대화를 불러오지 못했어요. 새로고침해 주세요.</div>`; }));
  cur.un.push(onSnapshot(doc(db, "rooms", o.uid), s => { if (!cur) return; cur.room = s.exists() ? s.data() : {}; renderPeer(); }, () => {}));

  if (!o.readonly){
    const beat = () => setDoc(doc(db, "rooms", o.uid), { [me + "Seen"]: Date.now() }, { merge: true }).catch(() => {});
    beat(); cur.hb = setInterval(beat, 25000);
  }
  cur.tick = setInterval(renderPeer, 10000);
}

export function closeChat(){
  if (!cur) return;
  const c = cur; cur = null;
  c.un.forEach(f => { try { f(); } catch (e) {} });
  clearInterval(c.hb); clearInterval(c.tick); clearTimeout(c.typingT);
  if (!c.readonly){
    const me = c.role === "guest" ? "guest" : "reader";
    setDoc(doc(db, "rooms", c.uid), { [me + "Seen"]: 0, [me + "Typing"]: false }, { merge: true }).catch(() => {});
  }
  $("typing").textContent = "";
}
export const chatOpen = () => !!cur;

function renderPeer(){
  if (!cur) return;
  const other = cur.role === "guest" ? "reader" : "guest";
  const seen = Number(cur.room[other + "Seen"] || 0);
  const on = Date.now() - seen < ONLINE_MS;
  $("peerDot").classList.toggle("on", on);
  $("peerState").textContent = cur.readonly ? "" : on ? "접속 중" : (cur.role === "guest" ? "상담사를 기다리는 중" : "손님을 기다리는 중");
  $("typing").textContent = on && cur.room[other + "Typing"] === true ? cur.peerName + " 님이 입력 중…" : "";
}

function renderMsgs(){
  if (!cur || !cur.msgs) return;
  const me = cur.role === "guest" ? "guest" : "reader";
  const box = $("msgs"), stick = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
  box.innerHTML = `<div class="sys">익명 상담방이에요. 서로에게는 닉네임만 보여요.</div>` +
    cur.msgs.map(m => { const at = m.at && m.at.toMillis ? m.at.toMillis() : Date.now(); return `<div class="bub${m.from === me ? " me" : ""}">${esc(m.t)}<time>${esc(fmtT.format(new Date(at)))}</time></div>`; }).join("") +
    (cur.readonly ? `<div class="sys">상담이 종료되었어요</div>` : "");
  if (stick || cur.msgs.length < 4) box.scrollTop = box.scrollHeight;
}

function setTyping(v){
  if (!cur || cur.readonly || cur.typingOn === v) return;
  cur.typingOn = v;
  const me = cur.role === "guest" ? "guest" : "reader";
  setDoc(doc(db, "rooms", cur.uid), { [me + "Typing"]: v }, { merge: true }).catch(() => {});
}

async function send(){
  if (!cur || cur.readonly) return;
  const t = $("msgIn").value.trim(); if (!t) return;
  const c = cur;
  $("msgIn").value = ""; clearTimeout(c.typingT); setTyping(false);
  try {
    await addDoc(collection(db, "chats", c.uid, "messages"), { rid: c.req.rid, from: c.role === "guest" ? "guest" : "reader", t: t.slice(0, 1000), at: serverTimestamp() });
  } catch (e) {
    $("msgIn").value = t;
    $("typing").textContent = c.role === "guest" ? "전송하지 못했어요. 상담 시간이 맞는지 확인해 주세요." : "전송하지 못했어요. 다시 보내 주세요.";
  }
}

$("msgIn").addEventListener("input", () => { if (!cur) return; setTyping(true); clearTimeout(cur.typingT); cur.typingT = setTimeout(() => setTyping(false), 3000); });
$("msgIn").addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing){ e.preventDefault(); send(); } });
$("sendMsg").addEventListener("click", send);
window.addEventListener("pagehide", closeChat);
