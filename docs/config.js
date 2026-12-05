// ① Firebase 콘솔 → 프로젝트 설정 → 내 앱(웹)에서 복사한 값을 그대로 붙여넣으세요.
//    이 값은 공개돼도 괜찮아요. 실제 보안은 firestore.rules가 지켜요.
export const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "000000000000",
  appId: "1:000000000000:web:0000000000000000"
};

// ② 상담사(본인)가 관리자 페이지에 로그인할 Google 계정 이메일.
//    firestore.rules 안의 이메일과 똑같이 적어야 해요.
export const ADMIN_EMAIL = "you@gmail.com";
