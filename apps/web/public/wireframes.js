const flows=[
 ['회원가입 · 홈 진입','이메일 인증 → 이름 → 언어 → 관심사 → 홈',[['login','이메일 입력'],['verify','인증 코드 확인'],['profile','이름 입력','step=0'],['profile','사용 언어','step=1'],['profile','관심 경험','step=2'],['discover','홈']]],
 ['홈 피드 · 경험','가로로 경험 탐색, 세로로 함께 놀았던 순간을 둘러보기',[['discover','홈 첫 화면'],['discover','같이 놀았던 피드'],['community','피드 탭','tab=feed'],['detail','경험 상세'],['guide','문화·이용 가이드']]]
,['커뮤니티','함께 놀았던 피드와 질문 나누기',[['community','함께 놀았던 피드','tab=feed'],['community','질문 목록과 질문 작성','tab=questions']]]
,['약속 관리','스크랩 · 진행 중 · 내가 만든 약속을 탭으로 관리',[['together','진행 중 약속','manage=ongoing'],['together','스크랩','manage=saved'],['together','내가 만든 약속','manage=created']]]
,['경험 탐색','홈에서 활동을 발견하고 상세와 이용 방법 확인',[['discover','홈에서 경험 선택'],['detail','경험 상세'],['guide','문화·이용 가이드']]],
 ['직접 약속 만들기','약속 작성 → 미리보기 → 모집 관리 → 신청 검토',[['together','함께하기'],['project','약속 작성'],['projectReview','약속 미리보기'],['projectManage','모집 관리'],['incoming','받은 신청']]],
 ['약속에 참여하기','여행 기간과 조건 설정 후 모집에 신청',[['settings','여행 기간·참여 조건'],['list','모집 목록'],['request','참여 신청'],['pending','요청 대기'],['list','맞는 모집 없음','empty=1'],['create','이 경험으로 모집']]],
 ['조율 · 약속 확정','대화와 조건 합의 후 양측 최종 확인',[['chat','대화·약속 조율'],['edit','조건 수정'],['confirmation','양측 최종 확인'],['confirmed','약속 확정']]],
 ['체험 · 기록','체험 가이드 → 완료 확인 → 후기와 기록',[['guide','체험 가이드'],['complete','완료·후기'],['memory','경험 기록'],['my','마이']]],
 ['취소 · 재탐색','신청 거절·만료·취소 시 다음 행동',[['pending','신청 거절','status=declined'],['pending','기한 만료','status=expired'],['safety','취소·신고·차단'],['pending','취소 후 재탐색','status=cancelled']]]
];
const board=document.querySelector('#board');for(const [name,description,screens] of flows){const section=document.createElement('section');section.className='group';section.innerHTML=`<h2>${name}</h2><p class="group-description">${description}</p><div class="frames">${screens.map(([route,title,query=''],i)=>`<article class="frame"><label><span class="step">${i+1}</span>${title}</label><div class="device"><iframe title="${name} · ${title}" loading="lazy" src="/?preview=1&${query}#${route}"></iframe></div><a class="open-screen" href="/?preview=1&${query}#${route}" target="_blank" rel="noopener">화면 크게 보기</a></article>`).join('')}</div>`;board.append(section)}
