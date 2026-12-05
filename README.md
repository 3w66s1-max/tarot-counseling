# 달빛 타로 상담소

친구들이 질문을 적고 타로 카드를 뽑아 상담을 신청하면, 상담사가 시간을 정하고 그 시간에 익명 채팅으로 상담하는 웹사이트예요.

- 손님 페이지: `https://tarot-counseling-rb.netlify.app`
- 상담사 페이지: `https://tarot-counseling-rb.netlify.app/admin.html`

사이트 파일은 `docs/` 폴더에 있어요. 사이트는 **Netlify**가 올려 주고, 신청서 저장과 로그인은 **Firebase**가 맡아요. 둘 다 무료 요금제로 충분하고 카드 등록이 필요 없어요.

---

## A. Netlify에 사이트 올리기

1. https://app.netlify.com 에서 **Sign up → GitHub로 가입**해요. GitHub 권한 요청이 나오면 허용해요.
2. 처음 가입하면 팀 이름 같은 걸 물어봐요. 아무거나 적고 넘어가요.
3. **Add new site(또는 Add new project) → Import an existing project → GitHub**를 눌러요.
4. GitHub 창이 열리면 **Only select repositories**를 고르고 `tarot-counseling`을 선택한 다음 **Install(설치)**을 눌러요.
5. 저장소 목록에서 `tarot-counseling`을 눌러요.
6. 설정 화면이 나와요.
   - 이름(Site/Project name) 칸이 있으면 `tarot-counseling-rb`를 적어요.
   - Branch: `main`
   - Build command: 비워 둬요.
   - Publish directory: `docs`. 저장소의 `netlify.toml` 덕분에 자동으로 채워져 있을 거예요.
7. **Deploy**를 누르고 30초~1분 기다려요.
8. 6번에서 이름을 못 정했다면: **Site configuration(프로젝트 설정) → General → Change site name**에서 `tarot-counseling-rb`로 바꿔요.
9. `https://tarot-counseling-rb.netlify.app`에 들어가요. "아직 Firebase 설정이 안 됐어요" 안내와 첫 화면이 보이면 성공이에요.

이제부터는 GitHub에서 파일을 고칠 때마다 Netlify가 1분 안에 알아서 다시 배포해요.

## B. Firebase 준비하기

1. https://console.firebase.google.com → **프로젝트 추가**를 눌러요. 이름은 자유롭게 정하고, 애널리틱스는 꺼도 돼요. 요금제는 무료인 **Spark** 그대로 둬요. Blaze로 업그레이드하라는 안내가 나와도 누르지 마세요.
2. **빌드 → Authentication → 시작하기 → 로그인 방법**에서 두 가지를 사용 설정해요.
   - **익명**: 친구들이 로그인 없이 신청할 때
   - **Google**: 상담사가 관리자 페이지에 들어갈 때 (지원 이메일은 본인 Gmail)
3. **Authentication → 설정 → 승인된 도메인 → 도메인 추가**에 `tarot-counseling-rb.netlify.app`을 넣어요. 이걸 빼먹으면 로그인이 안 돼요.
4. **빌드 → Firestore Database → 데이터베이스 만들기**를 눌러요. 위치는 `asia-northeast3 (서울)`, **프로덕션 모드**로 만들어요.
5. Firestore의 **규칙** 탭을 열어요. 이 저장소의 `firestore.rules` 내용을 전부 복사해 붙여넣고, `'you@gmail.com'`을 본인 Gmail로 바꾼 다음 **게시**를 눌러요.
6. 톱니바퀴 → **프로젝트 설정 → 일반 → 내 앱**에서 웹 아이콘(`</>`)을 눌러요. 앱 닉네임을 적고(Hosting 체크는 하지 않아요) 등록하면 `const firebaseConfig = { ... }`가 나와요. 이 중괄호 안의 내용을 복사해 둬요.

## C. 사이트에 Firebase 연결하기

1. GitHub 저장소에서 `docs/config.js`를 열고 연필 아이콘(Edit)을 눌러요.
2. `firebaseConfig = { ... }` 안의 값을 B-6에서 복사한 값으로 바꿔요.
3. `ADMIN_EMAIL`을 B-5에 적은 Gmail과 똑같이 바꿔요.
4. **Commit changes**를 눌러요. 1분쯤 뒤 Netlify에 자동으로 반영돼요.

이 값들은 사이트 방문자에게 보여도 괜찮은 정보예요. 누가 무엇을 읽고 쓸 수 있는지는 B-5의 보안 규칙이 막아줘요. 다만 관리자 이메일도 페이지 소스에서 보일 수 있어요.

## D. 써보기

1. `https://tarot-counseling-rb.netlify.app/admin.html`에서 **Google로 로그인**해요.
2. **상담소 설정**에서 상담소 이름, 채팅에 보일 상담사 닉네임, 첫 화면 안내문을 정하고 저장해요.
3. 휴대폰이나 시크릿 창으로 `https://tarot-counseling-rb.netlify.app`에 들어가 신청서를 하나 보내 봐요.
4. 관리자 페이지 목록에 바로 뜨면 성공이에요. 시간을 지금으로 확정하고 채팅방에서 양쪽으로 메시지를 주고받아 봐요.
5. 테스트 신청서는 관리자 페이지에서 삭제하고, 친구들에게는 **손님 주소만** 보내요.

## 잘 안 될 때

| 증상 | 확인할 것 |
|---|---|
| "아직 Firebase 설정이 안 됐어요"가 계속 보여요 | C단계 커밋 후 1~2분 기다렸는지, `apiKey` 값을 바꿨는지 |
| 로그인 창이 뜨다가 오류가 나요 | B-3 승인된 도메인에 주소를 정확히 넣었는지 |
| "상담사 계정이 아니에요"라고 나와요 | `config.js`와 `firestore.rules`의 이메일이 로그인한 Gmail과 똑같은지 |
| 신청서를 보내지 못했대요 | B-2 익명 로그인을 켰는지, B-5 규칙을 게시했는지 |
| 손님이 채팅을 보낼 수 없어요 | 예약 시간 10분 전부터 보낼 수 있어요. 상담사가 '예약 확정'을 했는지 확인 |

## 알아두면 좋은 점

- **익명성:** 친구들은 로그인하지 않고, 상담사에게는 닉네임과 신청 내용만 보여요.
- **같은 브라우저로:** 신청 기록은 신청한 브라우저에 묶여 있어요. 확인과 채팅도 같은 기기, 같은 브라우저로 들어와야 해요.
- **알림:** 관리자 페이지의 **알림 켜기**를 누르면, 그 탭이 열려 있는 동안 새 신청이 오면 브라우저 알림이 떠요.
- 주소를 아는 사람은 누구나 신청할 수 있어요. 모르는 신청은 거절하거나 삭제하면 돼요.

## 파일 구성
```
docs/
  index.html, guest.js   손님 페이지
  admin.html, admin.js   상담사 페이지
  chat.js                익명 채팅
  tarot.js               카드 78장 데이터와 그리기
  fb.js, config.js       Firebase 연결 (config.js 수정 필요)
  style.css              공통 디자인
firestore.rules          보안 규칙 (이메일 수정 필요, Firebase 콘솔에 붙여넣기)
netlify.toml             Netlify 배포 설정
firebase.json            Firebase Hosting으로 옮길 때만 사용 (선택)
```
