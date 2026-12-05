# 달빛 타로 상담소

친구들이 질문을 적고 타로 카드를 뽑아 상담을 신청하면, 상담사가 시간을 정하고 그 시간에 익명 채팅으로 상담하는 웹사이트예요.

- 손님 페이지: `https://tarot-counseling-rb.netlify.app`
- 상담사 페이지: `https://tarot-counseling-rb.netlify.app/admin.html`

사이트 파일은 `docs/` 폴더에 있어요. 사이트는 **Netlify**가 올려 주고, 신청서 저장과 닉네임 로그인은 **Firebase**가 맡아요. 둘 다 무료 요금제로 충분하고 카드 등록이 필요 없어요.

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
2. **빌드 → Authentication → 시작하기 → 로그인 방법**에서 **이메일/비밀번호**를 사용 설정해요. 아래쪽 '이메일 링크' 옵션은 켜지 않아요. 다른 로그인 방법은 켤 필요 없어요.
   - 이 사이트는 닉네임을 내부용 주소로 바꿔서 로그인해요. 실제 메일은 오가지 않아요.
3. **Authentication → 설정 → 승인된 도메인 → 도메인 추가**에 `tarot-counseling-rb.netlify.app`을 넣어요.
4. **빌드 → Firestore Database → 데이터베이스 만들기**를 눌러요. 위치는 `asia-northeast3 (서울)`, **프로덕션 모드**로 만들어요.
5. Firestore의 **규칙** 탭에 이 저장소의 `firestore.rules` 내용을 **그대로** 붙여넣고 **게시**를 눌러요. 수정할 부분은 없어요.
6. 톱니바퀴 → **프로젝트 설정 → 일반 → 내 앱**에서 웹 아이콘(`</>`)을 눌러요. 앱 닉네임을 적고(Hosting 체크는 하지 않아요) 등록하면 `const firebaseConfig = { ... }`가 나와요. 이 중괄호 안의 내용을 복사해 둬요.

## C. 사이트에 Firebase 연결하기

1. GitHub 저장소에서 `docs/config.js`를 열고 연필 아이콘(Edit)을 눌러요.
2. `firebaseConfig = { ... }` 안의 값을 B-6에서 복사한 값으로 바꿔요.
3. **Commit changes**를 눌러요. 1분쯤 뒤 Netlify에 자동으로 반영돼요.

이 값들은 사이트 방문자에게 보여도 괜찮은 정보예요. 누가 무엇을 읽고 쓸 수 있는지는 B-5의 보안 규칙이 막아줘요.

## D. 상담사 계정 만들기 (배포 직후 바로!)

1. `https://tarot-counseling-rb.netlify.app/admin.html`에 들어가면 **상담사 계정 만들기** 화면이 나와요.
2. 상담사로 쓸 닉네임과 비밀번호(6자 이상)를 정하고 **상담사 계정 만들기**를 눌러요.
3. 이 계정이 상담사로 등록되고, 그 뒤로는 아무도 상담사로 등록할 수 없어요. **친구들에게 주소를 보내기 전에 꼭 먼저 해 주세요.**
4. **상담소 설정**에서 상담소 이름, 채팅에 보일 상담사 닉네임, 첫 화면 안내문을 정하고 저장해요.

## E. 써보기

1. 휴대폰이나 시크릿 창으로 `https://tarot-counseling-rb.netlify.app`에 들어가요.
2. **상담 신청하기 → 처음이에요**에서 손님 닉네임과 비밀번호를 만들고 신청서를 보내 봐요.
3. 관리자 페이지 목록에 바로 뜨면 성공이에요. 시간을 지금으로 확정하고 채팅방에서 양쪽으로 메시지를 주고받아 봐요.
4. 테스트 신청서는 관리자 페이지에서 삭제하고, 친구들에게는 **손님 주소만** 보내요.

## 잘 안 될 때

| 증상 | 확인할 것 |
|---|---|
| "준비 중이에요"가 계속 보여요 | C단계 커밋 후 1~2분 기다렸는지, `apiKey` 값을 바꿨는지 |
| 가입할 때 "이메일/비밀번호 로그인이 꺼져 있어요"라고 나와요 | B-2를 했는지 |
| 로그인할 때 도메인 관련 오류가 나요 | B-3 승인된 도메인에 주소를 정확히 넣었는지 |
| "상담사 계정이 아니에요"라고 나와요 | D단계에서 만든 상담사 닉네임으로 로그인했는지 |
| 신청서를 보내지 못했대요 | B-5 규칙을 게시했는지 |
| 손님이 채팅을 보낼 수 없어요 | 예약 시간 10분 전부터 보낼 수 있어요. 상담사가 '예약 확정'을 했는지 확인 |

## 비밀번호를 잊어버렸다면

이메일이 없어서 비밀번호를 찾을 수는 없어요.

- **손님:** 새 닉네임으로 가입해서 다시 신청하면 돼요. 예전 신청서는 상담사가 관리자 페이지에서 지울 수 있어요.
- **상담사:** Firebase 콘솔에서 두 가지를 지운 뒤 D단계를 다시 해요.
  1. **Authentication → 사용자**에서 상담사 계정을 삭제해요. 아이디가 `n…@users.tarot-counseling.app` 모양이라 누가 누군지 구분하기 어려워요. 가장 먼저 만든 계정을 찾으면 돼요.
  2. **Firestore → config → admin** 문서를 삭제해요.

## 알아두면 좋은 점

- **익명성:** 실명, 이메일, 전화번호를 받지 않아요. 상담사에게는 닉네임과 신청 내용만 보여요.
- **어느 기기에서나:** 같은 닉네임과 비밀번호로 로그인하면 휴대폰, 컴퓨터 어디서든 예약 확인과 채팅을 할 수 있어요.
- **닉네임:** 2~10자, 한글·영어·숫자·밑줄·띄어쓰기를 쓸 수 있어요. 다른 사람이 쓰는 닉네임은 가입할 수 없어요. 영어 대소문자는 같은 닉네임으로 봐요.
- **알림:** 관리자 페이지의 **알림 켜기**를 누르면, 그 탭이 열려 있는 동안 새 신청이 오면 브라우저 알림이 떠요.
- 주소를 아는 사람은 누구나 가입하고 신청할 수 있어요. 모르는 신청은 거절하거나 삭제하면 돼요.

## 파일 구성
```
docs/
  index.html, guest.js   손님 페이지
  admin.html, admin.js   상담사 페이지
  chat.js                익명 채팅
  tarot.js               카드 78장 데이터와 그리기
  fb.js, config.js       Firebase 연결과 닉네임 로그인 (config.js 수정 필요)
  style.css              공통 디자인
firestore.rules          보안 규칙 (Firebase 콘솔에 그대로 붙여넣기)
netlify.toml             Netlify 배포 설정
firebase.json            Firebase Hosting으로 옮길 때만 사용 (선택)
```
