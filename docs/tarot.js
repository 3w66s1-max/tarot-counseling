// 타로 카드 78장 데이터와 화면에 그리는 공통 함수
const MAJ=[
["바보","THE FOOL","○","새로운 시작, 자유, 모험","무모함, 경솔함, 망설임"],
["마법사","THE MAGICIAN","∞","의지, 창조, 능력 발휘","속임수, 재능 낭비, 준비 부족"],
["여사제","THE HIGH PRIESTESS","☾","직관, 비밀, 내면의 지혜","숨은 의도, 직관 무시, 혼란"],
["여황제","THE EMPRESS","♀","풍요, 돌봄, 아름다움","의존, 과잉, 정체"],
["황제","THE EMPEROR","♔","권위, 안정, 리더십","독선, 통제, 경직"],
["교황","THE HIEROPHANT","✝","전통, 가르침, 신뢰","고정관념, 반항, 형식주의"],
["연인","THE LOVERS","♡","사랑, 조화, 선택","불화, 유혹, 잘못된 선택"],
["전차","THE CHARIOT","⚔","승리, 추진력, 의지","폭주, 방향 상실, 좌절"],
["힘","STRENGTH","♌","용기, 인내, 부드러운 힘","나약함, 자기 의심, 감정 폭발"],
["은둔자","THE HERMIT","✶","성찰, 고독, 탐구","고립, 외로움, 회피"],
["운명의 수레바퀴","WHEEL OF FORTUNE","☸","전환점, 행운, 흐름","불운, 정체, 흐름에 저항"],
["정의","JUSTICE","⚖","공정, 균형, 책임","불공정, 편견, 책임 회피"],
["매달린 사람","THE HANGED MAN","▽","관점 전환, 희생, 기다림","헛된 희생, 지연, 고집"],
["죽음","DEATH","✟","끝과 시작, 변화, 정리","변화 거부, 미련, 정체"],
["절제","TEMPERANCE","⚗","조화, 절제, 치유","불균형, 과도함, 조급함"],
["악마","THE DEVIL","♑","집착, 유혹, 속박","해방, 집착에서 벗어남, 자각"],
["탑","THE TOWER","⚡","급변, 붕괴, 깨달음","위기 모면, 변화의 두려움, 미뤄진 붕괴"],
["별","THE STAR","★","희망, 영감, 치유","실망, 비관, 자신감 부족"],
["달","THE MOON","☽","불안, 환상, 무의식","혼란 해소, 진실 드러남, 두려움 극복"],
["태양","THE SUN","☀","성공, 기쁨, 활력","일시적 좌절, 과신, 늦어지는 성공"],
["심판","JUDGEMENT","✺","부활, 각성, 결단","자기 비판, 후회, 결단 미루기"],
["세계","THE WORLD","◎","완성, 성취, 통합","미완성, 마무리 부족, 지연"]];
const ROMAN=["0","I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV","XV","XVI","XVII","XVIII","XIX","XX","XXI"];
const MAJC=["#f2c230","#d6312b","#2b59c3","#3f9a55","#d6312b","#2b59c3","#d6312b","#2b59c3","#f2a530","#5b4a8a","#f2c230","#2b59c3","#2b59c3","#1d1512","#3f9a55","#1d1512","#d6312b","#2b59c3","#5b4a8a","#f2a530","#d6312b","#3f9a55"];
const RANKN=["에이스","2","3","4","5","6","7","8","9","10","시종","기사","여왕","왕"];
const RANKS=["A","2","3","4","5","6","7","8","9","10","P","N","Q","K"];
const SUITS=[
{k:"완드",g:"♣",c:"#d6312b",th:"열정·일·행동",m:[
["열정의 시작, 영감, 새 프로젝트","의욕 상실, 지연, 헛된 시작"],["계획, 미래 구상, 결정","두려움, 계획 부족, 망설임"],["확장, 전망, 기다림의 결실","지연, 좌절, 좁은 시야"],["축하, 안정, 화합","불안정, 축하 연기, 갈등"],["경쟁, 충돌, 의견 대립","갈등 회피, 화해, 내적 갈등"],["승리, 인정, 자신감","실패, 자만, 인정받지 못함"],["방어, 신념 고수, 도전","압도됨, 포기, 지침"],["빠른 진행, 소식, 움직임","지연, 혼란, 성급함"],["인내, 경계, 마지막 고비","지침, 방어적 태도, 의심"],["부담, 과한 책임, 막바지","짐 내려놓기, 번아웃, 위임"],
["열정적인 소식, 호기심, 탐험","산만함, 나쁜 소식, 계획 없음"],["모험, 열정적 행동, 추진","성급함, 충동, 좌절"],["자신감, 매력, 결단력","질투, 불안, 고집"],["비전, 리더십, 대담함","독선, 성급한 판단, 오만"]]},
{k:"컵",g:"♥",c:"#2b59c3",th:"감정·사랑·관계",m:[
["새로운 사랑, 충만한 감정, 직관","감정 억압, 공허함, 막힌 감정"],["연결, 파트너십, 서로 끌림","불균형한 관계, 이별, 오해"],["우정, 축하, 공동체","과잉, 소외, 삼각관계"],["권태, 무관심, 성찰","새로운 동기, 관심 회복, 기회 인식"],["상실, 후회, 슬픔","수용, 회복, 앞으로 나아감"],["추억, 순수함, 과거의 인연","과거 집착, 성장 거부, 현실 도피"],["환상, 많은 선택지, 상상","현실 직시, 선택 확정, 혼란 정리"],["떠남, 더 나은 것을 찾아서, 포기","미련, 두려움, 떠나지 못함"],["소원 성취, 만족, 기쁨","불만족, 과욕, 겉치레"],["행복한 가정, 조화, 정서적 충만","관계 불화, 가치관 차이, 깨진 이상"],
["감성적인 소식, 창의성, 고백","감정적 미숙함, 실망, 창의력 막힘"],["로맨스, 제안, 낭만","비현실적 기대, 변덕, 실망"],["공감, 따뜻함, 직관","감정 기복, 의존, 자기희생"],["감정 조절, 관대함, 성숙함","감정 조종, 냉담, 변덕"]]},
{k:"소드",g:"♠",c:"#4a4f63",th:"생각·갈등·결단",m:[
["명확함, 진실, 돌파구","혼란, 잘못된 판단, 가혹함"],["교착, 결정 회피, 갈림길","결정, 정보 과부하, 혼란"],["상처, 슬픔, 이별","회복, 용서, 상처 치유"],["휴식, 회복, 재충전","번아웃, 불안, 휴식 부족"],["갈등, 패배, 이기적인 승리","화해, 후회, 갈등의 끝"],["전환, 이동, 회복으로 가는 길","정체, 풀리지 않은 문제, 떠나지 못함"],["전략, 속임수, 몰래 하는 일","들통남, 양심, 정직"],["제약, 갇힌 느낌, 스스로 만든 한계","해방, 새로운 관점, 자유"],["불안, 걱정, 악몽","희망, 걱정 해소, 회복"],["끝, 바닥, 고통의 절정","회복, 재기, 최악은 지남"],
["호기심, 정보, 경계","험담, 성급한 말, 산만함"],["돌진, 야망, 빠른 행동","무모함, 공격성, 충동"],["명석함, 독립, 솔직함","냉정함, 비판적 태도, 고립"],["지성, 권위, 공정한 판단","냉혹함, 권력 남용, 조종"]]},
{k:"펜타클",g:"♦",c:"#c58a12",th:"돈·현실·건강",m:[
["새로운 기회, 번영, 실현","기회 상실, 계획 부족, 낭비"],["균형, 적응, 여러 일 병행","과부하, 혼란, 재정 불균형"],["협업, 기술, 인정","팀워크 부족, 평범함, 노력 부족"],["저축, 안정, 소유","인색함, 집착, 재정 불안"],["어려움, 결핍, 소외","회복, 도움의 손길, 곤경 탈출"],["나눔, 관대함, 도움","불공정한 거래, 빚, 조건부 도움"],["인내, 투자, 중간 점검","조급함, 성과 부족, 헛된 노력"],["숙련, 성실, 집중","완벽주의, 의욕 부족, 반복되는 일상"],["풍요, 자립, 여유","과소비, 의존, 겉치레"],["부, 가족, 유산","재정 손실, 가족 갈등, 불안정"],
["배움, 새 계획, 성실함","게으름, 미루기, 비현실적 계획"],["꾸준함, 책임감, 신중함","지루함, 정체, 게으름"],["실용성, 돌봄, 풍요","일과 삶의 불균형, 소유욕, 걱정"],["성공, 안정, 재정 능력","물질주의, 고집, 탐욕"]]}];
const VS="︎";

// 카드 그림: 라이더-웨이트-스미스 원본(1909, 퍼블릭 도메인) — 위키미디어 공용에서 불러와요.
const FP = "https://commons.wikimedia.org/wiki/Special:FilePath/";
const MAJF = ["00_Fool","01_Magician","02_High_Priestess","03_Empress","04_Emperor","05_Hierophant","06_Lovers","07_Chariot","08_Strength","09_Hermit","10_Wheel_of_Fortune","11_Justice","12_Hanged_Man","13_Death","14_Temperance","15_Devil","16_Tower","17_Star","18_Moon","19_Sun","20_Judgement","21_World"];
const SUITF = ["Wands","Cups","Swords","Pents"];
function imgFile(i){
  if (i < 22) return "RWS_Tarot_" + MAJF[i] + ".jpg";
  const s = Math.floor((i - 22) / 14), r = (i - 22) % 14;
  if (s === 0 && r === 8) return "Tarot_Nine_of_Wands.jpg";
  return SUITF[s] + String(r + 1).padStart(2, "0") + ".jpg";
}
export const cardImg = i => FP + imgFile(i) + "?width=360";
export function card(i){
  if(i<22){const m=MAJ[i];return{name:m[0],en:m[1],gl:m[2]+VS,num:ROMAN[i],c:MAJC[i],up:m[3],major:true}}
  const s=SUITS[Math.floor((i-22)/14)],r=(i-22)%14;
  return{name:s.k+" "+RANKN[r],en:"",gl:s.g+VS,num:RANKS[r],c:s.c,up:s.m[r][0],theme:s.th,major:false};
}
export const SPREADS={
  // 자리 이름(과거·현재·미래 등)은 쓰지 않아요. pos는 장수만 나타내요.
  one:{n:"1장 뽑기",d:"가볍게 한 장",pos:[""]},
  three:{n:"3장 뽑기",d:"기본으로 세 장",pos:["","",""]},
  five:{n:"5장 뽑기",d:"깊게 다섯 장",pos:["","","","",""]}};
export const CATS=["연애","일·진로","학업","금전","인간관계","건강·마음","기타"];
const ADJ=["보랏빛","새벽의","달빛","별빛","조용한","은빛","푸른","따뜻한","안개 속","반짝이는","수줍은","느긋한"];
const NOUN=["여우","고양이","올빼미","사슴","토끼","고래","나비","늑대","까마귀","곰","수달","두더지"];

export const $=id=>document.getElementById(id);
export const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pick=a=>a[Math.floor(Math.random()*a.length)];
export const newAlias=()=>pick(ADJ)+" "+pick(NOUN)+" "+(10+Math.floor(Math.random()*90));
export const rid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const fmt=new Intl.DateTimeFormat("ko-KR",{month:"long",day:"numeric",weekday:"short",hour:"numeric",minute:"2-digit"});
export const fmtT=new Intl.DateTimeFormat("ko-KR",{hour:"numeric",minute:"2-digit"});
export const when=ms=>fmt.format(new Date(ms));
const pad=n=>String(n).padStart(2,"0");
export const localInput=ms=>{const d=new Date(ms);return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())+"T"+pad(d.getHours())+":"+pad(d.getMinutes())};
export const parseLocal=v=>{if(!v)return null;const t=new Date(v).getTime();return isNaN(t)?null:t};
export function until(ms){const d=ms-Date.now();if(d<=0)return"지금";const m=Math.round(d/60000);if(m<60)return m+"분 후";const h=Math.floor(m/60);if(h<48)return h+"시간 "+(m%60?m%60+"분 ":"")+"후";return Math.floor(h/24)+"일 후"}
export function ago(ms){const m=Math.round((Date.now()-ms)/60000);if(m<1)return"방금";if(m<60)return m+"분 전";const h=Math.floor(m/60);if(h<24)return h+"시간 전";return Math.floor(h/24)+"일 전"}

// 역방향은 쓰지 않아요. 예전 신청서에 역방향 표시가 있어도 정방향으로 보여요.
export function faceHTML(i){const c=card(i);return`<div class="tc"><img src="${cardImg(i)}" alt="${esc(c.name)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.classList.add('noimg');this.remove()"><div class="face" style="--c:${c.c}"><b class="num">${c.num}</b><i class="gl">${c.gl}</i><span class="nm">${esc(c.name)}</span></div></div>`}
export const backHTML=()=>`<span class="tc back"></span>`;
export function readoutHTML(cards,spread,full){
  const pos=(SPREADS[spread]||SPREADS.three).pos;
  return cards.map((x,k)=>{const c=card(x.i);return`<div class="ro">${faceHTML(x.i)}<div>${pos[k]?`<div class="pos">${esc(pos[k])}</div>`:""}<b>${esc(c.name)}</b>${c.en?` <span class="tag">${esc(c.en)}</span>`:""}${full?`<div class="kw">${esc(c.up)}</div>${c.theme?`<div class="kw" style="opacity:.75">${esc(c.theme)}</div>`:""}`:""}</div></div>`}).join("");
}
export function spreadHTML(cards,spread){const pos=(SPREADS[spread]||SPREADS.three).pos;return cards.map((x,k)=>`<div class="slot">${faceHTML(x.i)}${pos[k]?`<small>${esc(pos[k])}</small>`:""}</div>`).join("")}
export function cleanCards(a){return Array.isArray(a)?a.filter(x=>x&&Number.isInteger(x.i)&&x.i>=0&&x.i<78).map(x=>({i:x.i,r:false})).slice(0,5):[]}

export const ST_LABEL={pending:"대기",scheduled:"예약 확정",live:"상담 시간",done:"완료",declined:"거절"};
export function statusOf(req,bk){if(!req)return null;if(bk&&bk.rid===req.rid)return bk.status;return"pending"}
export function liveish(bk){return !!bk&&bk.status==="scheduled"&&Date.now()>=bk.slot-10*60000}

/* ---- 날짜 따로, 시간은 30분 단위로 따로 ---- */
export const todayStr = () => localInput(Date.now()).slice(0, 10);
export function fillTimes(sel){
  if (sel.options.length > 1) return;
  const base = new Date(2000, 0, 1, 0, 0);
  sel.innerHTML = `<option value="">시간 선택</option>` + Array.from({ length: 48 }, (_, k) => {
    const h = Math.floor(k / 2), m = k % 2 ? 30 : 0, v = pad(h) + ":" + pad(m);
    base.setHours(h, m); return `<option value="${v}">${fmtT.format(base)}</option>`;
  }).join("");
}
// 오늘을 고르면 이미 지난 시간은 못 고르게
export function syncPast(dateEl, sel){
  const isToday = dateEl.value === todayStr(), now = new Date(), cur = pad(now.getHours()) + ":" + pad(now.getMinutes());
  [...sel.options].forEach(o => { if (o.value) o.disabled = isToday && o.value <= cur; });
  if (sel.selectedOptions[0] && sel.selectedOptions[0].disabled) sel.value = "";
}
export const joinDT = (d, tm) => (d && tm) ? parseLocal(d + "T" + tm) : null;
export function setDT(dateEl, sel, ms){
  if (!ms){ dateEl.value = ""; sel.value = ""; return; }
  const s = localInput(ms), d = s.slice(0, 10), tm = s.slice(11, 16);
  dateEl.value = d;
  if (![...sel.options].some(o => o.value === tm)){ const o = document.createElement("option"); o.value = tm; o.textContent = fmtT.format(new Date(ms)); sel.appendChild(o); }
  sel.value = tm;
}

/* ---- 상담사가 열어 둔 시간 (config/site.slots) ---- */
const fmtDay = new Intl.DateTimeFormat("ko-KR", { month: "long", day: "numeric", weekday: "short" });
export const dayLabel = ms => fmtDay.format(new Date(ms));
export const timeLabel = ms => fmtT.format(new Date(ms));
export const dayKey = ms => localInput(ms).slice(0, 10);
export function futureSlots(slots){
  const now = Date.now();
  return [...new Set((Array.isArray(slots) ? slots : []).filter(t => typeof t === "number" && t > now))].sort((a, b) => a - b);
}
export function byDay(slots){
  const m = new Map();
  slots.forEach(t => { const k = dayKey(t); if (!m.has(k)) m.set(k, []); m.get(k).push(t); });
  return m;
}
