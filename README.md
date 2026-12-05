# 달빛 타로 상담소

친구들이 질문을 적고 타로 카드를 뽑아 상담을 신청하면, 상담사가 시간을 정하고 그 시간에 익명 채팅으로 상담하는 웹사이트예요.

- 손님 페이지: `https://3w66s1-max.github.io/tarot-counseling/`
- 상담사 페이지: `https://3w66s1-max.github.io/tarot-counseling/admin.html`

사이트 파일은 `docs/` 폴더에 있고 GitHub Pages로 배포돼요. 신청서 저장과 로그인은 Google **Firebase**(무료 요금제)가 맡아요.

---

## 처음 한 번만 하는 설정

### 1. Firebase 프로젝트 만들기
https://console.firebase.google.com 에서 **프로젝트 추가**를 눌러요. 애널리틱스는 꺼도 돼요.

### 2. 로그인 방법 켜기
**빌드 → Authentication → 시작하기 → 로그인 방법**에서 사용 설정:
- **익명**: 친구들이 로그인 없이 신청할 때
- **Google**: 상담사가 관리자 페이지에 들어갈 때

그리고 **Authentication → 설정 → 승인된 도메인**에 `3w66s1-max.github.io`를 추가해요. 이걸 빼먹으면 로그인이 안 돼요.

### 3. 데이터베이스와 보안 규칙
1. **빌드 → Firestore Database → 데이터베이스 만들기**를 눌러요. 위치는 `asia-northeast3 (서울)`, **프로덕션 모드**로 만들어요.
2. **규칙** 탭에 이 저장소의 `firestore.rules` 내용을 전부 붙여넣어요.
3. `'you@gmail.com'`을 본인 Google 이메일로 바꾸고 **게시**해요.

### 4. 사이트에 연결 정보 넣기
1. 톱니바퀴 → **프로젝트 설정 → 내 앱**에서 웹 앱(`</>`)을 등록하고 `firebaseConfig` 값을 복사해요.
2. 이 저장소의 `docs/config.js`를 열고 연필 아이콘으로 수정해요.
   - `firebaseConfig`: 복사한 값으로 교체
   - `ADMIN_EMAIL`: 3번에 적은 이메일과 똑같이
3. **Commit changes**를 눌러요. 1~2분 뒤 사이트에 반영돼요.

이 값들은 공개돼도 괜찮아요. 누가 무엇을 읽고 쓸 수 있는지는 보안 규칙이 막아줘요.

### 5. GitHub Pages 켜기
저장소 **Settings → Pages**에서 Source를 **Deploy from a branch**, 브랜치를 **main**, 폴더를 **/docs**로 고르고 **Save**를 눌러요.

---

## 써보기
1. 상담사 페이지에서 Google로 로그인한 뒤 **상담소 설정**에서 이름, 닉네임, 안내문을 정해요.
2. 시크릿 창으로 손님 페이지에 들어가 신청서를 보내 봐요.
3. 관리자 페이지에 바로 뜨면 성공이에요. 시간을 확정하고 채팅까지 확인해요.
4. 친구들에게는 **손님 주소만** 보내요.

## 알아두면 좋은 점
- **익명성:** 친구들은 로그인하지 않고, 상담사에게는 닉네임과 신청 내용만 보여요.
- **같은 브라우저로:** 신청 기록은 신청한 브라우저에 묶여 있어요. 확인과 채팅도 같은 기기, 같은 브라우저로 들어와야 해요.
- **알림:** 관리자 페이지의 **알림 켜기**를 누르면, 그 탭이 열려 있는 동안 새 신청이 오면 브라우저 알림이 떠요.
- **채팅 시간:** 손님은 예약 시간 10분 전부터 메시지를 보낼 수 있어요. 서버 규칙으로도 막혀 있어요.
- 주소를 아는 사람은 누구나 신청할 수 있어요. 모르는 신청은 관리자 페이지에서 거절하거나 삭제하면 돼요.
- 결제 수단을 등록하지 않으면 Firebase 요금은 나가지 않아요.

## Firebase Hosting으로 옮기고 싶다면
`firebase.json`이 이미 들어 있어요. 터미널에서 `npm install -g firebase-tools`, `firebase login`, `firebase use --add`, `firebase deploy`를 실행하면 `프로젝트ID.web.app`에도 배포되고 보안 규칙도 함께 올라가요.

## 파일 구성
```
docs/
  index.html, guest.js   손님 페이지
  admin.html, admin.js   상담사 페이지
  chat.js                익명 채팅
  tarot.js               카드 78장 데이터와 그리기
  fb.js, config.js       Firebase 연결 (config.js 수정 필요)
  style.css              공통 디자인
firestore.rules          보안 규칙 (이메일 수정 필요)
firebase.json            Firebase Hosting 설정 (선택)
```
