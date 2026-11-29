# 2026-11-29 구조 변경 (최우선)
하단 메뉴는 홈 / 채팅 / 커뮤니티 / 마이입니다.
사용자 약속 생성·모집·관리 경로는 라우트 등록에서 제거되어 접근할 수 없습니다.
예약 흐름은 detail → experienceApply → applicationDone → applications(마이) 순서입니다.
웹 앱은 Supabase RPC로 서울 시간 기준 월별 일정 조회, 예약 신청, 본인 예약 취소를 처리합니다. 운영자가 승인할 때 DB가 정원을 확인합니다.
기존 희망 일정 신청은 `slot_id` 없이 목록에 표시됩니다. `?preview=1`에서 8개 샘플 체험과 하루 시간표를 확인할 수 있으며, 신청 및 모의 결제를 누르면 데모 예약이 완료됩니다.
운영 절차는 [README의 일정 등록과 예약 확정](../README.md#일정-등록과-예약-확정)을 참고하세요.
아래 이전 계약의 사용자 약속 생성 관련 항목은 폐기되었습니다. app.js에는 비활성 이전 함수가 일부 남아 있으나 views에 없는 경로는 홈으로 돌아갑니다.

# Seoul First Step — 개발 인계

2026-11-29 프론트엔드 프로토타입. 실제 백엔드 서버는 포함되지 않습니다.

## 실행
Python 3 설치 후 압축을 풀고 최상위 폴더에서:

```sh
python3 -m http.server 8080 --directory dist
```

http://localhost:8080 접속. 빌드와 npm 설치가 필요 없는 HTML/CSS/JavaScript입니다.

## 파일
- dist/app.js: 데이터, localStorage 상태, 해시 라우팅, 화면 함수, 클릭/폼 처리
- dist/style.css → tokens.css → glass.css: 순서대로 로드. 뒤 파일이 앞 규칙을 덮어씁니다.
- dist/viewport.js: 데스크톱 기기 프레임 비율 조절
- dist/ux/: 이전 와이어프레임 보드/명세. 최신 동작은 app.js 기준이며 보드와 일부 차이가 있습니다.
- dist/assets/: 이미지/벡터 자산

## 현재 구현의 한계
- localStorage `sfs-prototype-v1`에 사용자별 브라우저 상태를 저장합니다.
- 이메일 인증은 고정 데모 코드 123456이며 실제 인증이 아닙니다.
- 신청 수락/확정 등은 클라이언트 시뮬레이션입니다. 서버 권한 검증이 없습니다.
- 실제 진행 약속은 단일 state 슬롯입니다. 여러 약속/채팅 구현에는 ID 기반 컬렉션으로 변경해야 합니다.
- sampleRooms, sampleMessages 및 피드/경험 데이터는 샘플입니다. 채팅은 실제 전송되지 않습니다.
- 피드 상세의 추가 본문도 샘플이며 실사용자 게시물이 아닙니다.
- 결제, 예약, 번역, 신고 접수, 이미지 업로드는 연동되지 않았습니다.
- 이 ZIP에는 Git 인증정보, .git, 호스팅 계정 설정, 개인 브라우저 데이터가 없습니다.

## 주요 진입 화면
#discover 홈, #together 약속 관리, #chats 채팅 목록, #chat 채팅방,
#community 피드/질문, #questionWrite 질문 작성, #feedDetail 피드 상세, #my 마이.
피드 상세는 선택된 인덱스를 사용합니다. 실제 API 연동 때 게시물 ID 기반 URL로 교체하세요.

## 연동 위치와 권장 계약 (제안; 현재 구현된 API 아님)
| 현재 위치 | 서버 계약 제안 |
| --- | --- |
| loginForm / verifyForm | POST /auth/email-code, POST /auth/verify; 만료·재전송 제한·세션 발급 |
| profileForm / state.profile | GET/PATCH /me; 이름·언어·관심사 |
| data / discover / activityList | GET /experiences?category=&cursor=, GET /experiences/:id |
| data-save / state.saved | GET /me/scraps, PUT/DELETE /me/scraps/:experienceId |
| projectForm / publishProject | POST /appointments, GET/PATCH /appointments/:id |
| requestForm / approve / decline | POST /appointments/:id/applications, PATCH /applications/:id |
| edit / toConfirm / finalCheck | POST /appointments/:id/proposals, POST /proposals/:id/confirm |
| chats / chatForm | GET /rooms, GET/POST /rooms/:id/messages; WebSocket message.created 이벤트 |
| outingPosts / feedDetail | GET /posts?cursor=, GET/POST /posts/:id (작성은 POST /posts) |
| questionForm | GET/POST /questions, POST /questions/:id/answers |
| reportForm | POST /reports, POST/DELETE /blocks/:userId |

메시지: {id, roomId, senderId, text, createdAt, clientMessageId}. clientMessageId 중복 방지와 커서 페이지네이션 권장.
게시물: {id, authorId, appointmentId, title, body, imageUrls, visibility, createdAt}.
약속: {id, hostId, experienceId, title, startAt, endAt, timezone, place, capacity, budget, languages, status, revision}.
참여: {id, appointmentId, userId, status, message, createdAt}. 채팅방 멤버십은 수락된 참여와 연결.

## 서버가 소유해야 하는 규칙
클라이언트의 state.status, authenticated, role을 신뢰하지 마세요. 사용자/주최자/참여자 권한을 매 요청 검증합니다.
신청 상태와 약속 상태를 별도 모델로 분리하세요. 수락된 사용자만 대화방에 접근 가능해야 합니다.
조건 변경 시 revision 증가, 이전 확인 무효화, 최신 revision을 모든 참여자가 확인한 뒤 확정합니다.
인원 초과 방지·중복 신청 방지는 트랜잭션/유니크 제약으로 처리합니다.
시간은 timezone(Asia/Seoul)과 UTC 저장 기준을 합의하세요. 기간 종료는 시작보다 빨라질 수 없습니다.
인증은 HttpOnly Secure 세션 쿠키, 오류는 {code,message,fieldErrors}, 목록은 {items,nextCursor} 형태를 권장합니다.
샘플 데이터와 로컬 데모 인증을 운영 서비스에서 제거하고, 입력 검증·업로드 권한·실시간 재연결·읽음 처리를 구현하세요.

## 검증 상태
JavaScript 구문 및 파일 구성 검사 완료. 최근 변경의 브라우저 시각 검증은 미완료입니다.
