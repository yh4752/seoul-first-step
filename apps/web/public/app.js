import { getSupabase, supabaseEnabled } from './supabase-client.js';
import {
  bookingCalendar, bookingHasStarted, demoSlots, formatBookingDay, monthOf, monthOffset,
  paymentPreview, seoulDay, slotDay,
} from './booking.js';

const $=s=>document.querySelector(s);
const icons={discover:'<circle cx="12" cy="12" r="9"/><path d="m16 8-3 5-5 3 3-5Z"/>',together:'<circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3m1-16a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v3"/>',saved:'<path d="M6 3h12v18l-6-4-6 4Z"/>',my:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',back:'<path d="m14 6-6 6 6 6"/>',pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2"/>',check:'<path d="m5 12 4 4L19 6"/>',flow:'<rect x="8" y="2" width="8" height="5" rx="1"/><rect x="2" y="17" width="7" height="5" rx="1"/><rect x="15" y="17" width="7" height="5" rx="1"/><path d="M12 7v5H5v5m7-5h7v5"/>',globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',community:'<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/>'};
icons.chats='<path d="M4 4h16v12H9l-5 4V4Z"/><path d="M8 8h8M8 12h5"/>';
const icon=n=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[n]||icons.discover}</svg>`;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fresh=()=>({questions:[],lang:'ko',role:'jp',category:'all',selected:'pc',profile:false,nickname:'Mio',interest:'먹고 즐기는 경험',saved:[],status:'none',date:'2026-11-28',tripStart:'2026-11-26',tripEnd:'2026-11-30',time:'14:00',area:'홍대 · 연남',language:'한국어 + 日本語',people:'1:1',budget:'20000',place:'홍대입구역 3번 출구 앞',mine:false,other:false,version:1,messages:[],rating:0,review:'',record:null,blocked:false,requestMessage:'',ownRecruit:false,again:false});
const previewParams=new URLSearchParams(location.search);const boardPreview=previewParams.get('preview')==='1';
const live = supabaseEnabled && !boardPreview;
const stateKey = live ? 'sfs-web-v1' : 'sfs-prototype-v1';
let state;try{state={...fresh(),...JSON.parse(localStorage.getItem(stateKey)||'{}')}}catch{state=fresh()}
let route=location.hash.slice(1)||'discover',historyStack=[],emptyMode=false,translation=true,togetherTab='all',manageTab='ongoing',profileStep=Number(previewParams.get('step')||0),communityTab=previewParams.get('tab')||'feed',toastTimer;
if(boardPreview){state={...fresh(),authenticated:true,profile:true,email:'mio@example.com',activity:'pc',saved:['pc','key'],codeExpiry:Date.now()+300000,resendAt:Date.now()+30000};const statuses={pending:'waiting',incoming:'recruiting',chat:'chat',edit:'confirming',confirmation:'confirming',confirmed:'confirmed',guide:'confirmed',complete:'confirmed',memory:'complete',together:'confirmed',projectManage:'recruiting',safety:'confirmed'};state.status=previewParams.get('status')||statuses[route]||'none';if(['login','verify','profile'].includes(route))state.profile=false;if(['login','verify'].includes(route))state.authenticated=false;if(route==='confirmation')state.mine=true;if(route==='confirmed')state.mine=state.other=true;if(route==='memory'){state.rating=5;state.record={activity:'pc',review:'추천 메뉴를 나누고 같이 게임하며 자연스럽게 이야기했어요.'}}state.projectDraft={title:'망원시장에서 간식 나누기',description:'서로 좋아하는 간식을 추천하고 같이 걸어요.',tripStart:state.tripStart,tripEnd:state.tripEnd,date:state.date,time:state.time,area:'망원 · 합정',place:'망원역 2번 출구 앞',people:'1:1',language:state.language,budget:'15000'};emptyMode=previewParams.get('empty')==='1';manageTab=previewParams.get('manage')||'ongoing'}
const save=()=>{if(boardPreview)return;try{localStorage.setItem(stateKey,JSON.stringify(live?{lang:state.lang,selected:state.selected,saved:state.saved,questions:state.questions,sampleMessages:state.sampleMessages}:state))}catch{}};
const t=(ko,ja)=>state.lang==='ja'?ja:ko;
const data=[
{id:'pc',image:'gaming',category:'play',type:'LOCAL KNOW-HOW',title:['PC방에서는 밥도 먹는다고?','PCバンでは、ごはんも食べるの？'],desc:['자리에서 라면을 주문하고, 한 팀이 되어 게임해요.','席からラーメンを注文して、同じチームでゲーム。'],area:'홍대 · 연남',cost:'₩15,000–20,000',time:'약 2시간',tags:['음식 주문','팀 게임'],guide:['비회원 이용과 해외 게임 계정 사용이 가능한지 매장에 확인해요.','옆자리에 앉을 수 있는지 확인하고 이용 시간을 선택해요.','PC 화면의 음식 주문 메뉴에서 각자 먹을 메뉴를 골라요.','게임과 음식 비용은 각자 계산해요.'],jpguide:['非会員利用と海外のゲームアカウントが使えるか、お店に確認します。','隣同士の席を確認し、利用時間を選びます。','PCのフードメニューから、それぞれ食べたいものを注文します。','ゲームと食事の代金は各自で支払います。']},
{id:'meal',image:'food',category:'food',type:'HIDDEN CULTURE',title:['한국인의 평범한 점심, 백반 한 상','いつものランチ、韓国の定食。'],desc:['좋아하는 반찬을 나누며 서로의 집밥을 이야기해요.','好きなおかずをきっかけに、お互いの家庭の味を話そう。'],area:'망원 · 합정',cost:'₩10,000–15,000',time:'약 1시간',tags:['동네 식당','집밥 이야기'],guide:['알레르기와 먹기 어려운 음식을 미리 나눠요.','당일 메뉴와 1인분 가격을 함께 확인해요.','반찬 리필이 가능한지 직원에게 물어봐요.','각자 식사 비용을 계산해요.'],jpguide:['アレルギーや苦手な食材を事前に伝えます。','今日のメニューと一人分の値段を確認します。','おかずのおかわりができるか聞いてみます。','食事代は各自で支払います。']},
{id:'key',image:'keyring',category:'make',type:'SHARED MOMENTS',title:['서로의 취향을 담은 키링 만들기','お互いの「好き」をキーホルダーに。'],desc:['파츠를 고르고, 세상에 하나뿐인 선물을 교환해요.','パーツを選んで、世界に一つだけの贈り物を交換。'],area:'동대문',cost:'₩10,000–20,000',time:'약 2시간',tags:['파츠 고르기','선물 교환'],guide:['매장의 소량 구매 조건을 확인해요.','각자의 재료 예산과 제작 장소를 먼저 합의해요.','좋아하는 색과 취향을 나누며 파츠를 골라요.','완성한 키링을 서로 교환해요.'],jpguide:['少量で購入できるか確認します。','材料の予算と制作場所を相談します。','好きな色や好みを話しながらパーツを選びます。','完成したキーホルダーを交換します。']},
{id:'sport',image:'sports',category:'play',type:'LOCAL KNOW-HOW',title:['오늘만큼은, 같은 팀의 팬','今日だけは、同じチームのファン。'],desc:['같은 팀을 응원하며 한국의 관람 문화를 즐겨요.','同じチームを応援しながら、韓国の観戦文化を体験。'],area:'잠실',cost:'경기별 상이',time:'경기별 상이',tags:['스포츠 응원','일정 확인 필요'],guide:['실제 경기 일정과 티켓 잔여석을 확인한 뒤 약속해요.','좌석과 티켓 비용을 양쪽이 합의해요.','경기장의 음식 반입 규정을 확인해요.','관람 후 귀가 동선을 미리 확인해요.'],jpguide:['試合日程と残席を確認してから約束します。','席とチケット代を双方で相談します。','会場の飲食物持ち込みルールを確認します。','帰りの交通手段を確認します。']}
];
data.push(...[{"id": "market", "image": "local", "category": "food", "type": "LOCAL DISCOVERY", "title": ["시장에서 간식 하나씩 나누기", "市場でおやつをシェア"], "desc": ["떡볶이부터 꽈배기까지 서로의 최애 간식을 골라요.", "떡볶이부터 꽈배기까지 서로의 최애 간식을 골라요."], "area": "망원", "cost": "₩5,000–15,000", "time": "약 2시간", "tags": ["함께 발견하기"], "guide": ["운영 시간과 예약 필요 여부를 먼저 확인해요.", "개인 예산과 만날 장소를 함께 정해요.", "날씨와 이동 시간을 확인하고 출발해요."], "jpguide": ["営業時間と予約の要否を確認します。", "予算と集合場所を相談します。", "天気と移動時間を確認します。"]}, {"id": "picnic", "image": "local", "category": "play", "type": "LOCAL DISCOVERY", "title": ["한강에서 느긋한 피크닉", "漢江でピクニック"], "desc": ["돗자리를 펴고 음악과 간식으로 오후를 채워요.", "돗자리를 펴고 음악과 간식으로 오후를 채워요."], "area": "여의도", "cost": "₩5,000–15,000", "time": "약 2시간", "tags": ["함께 발견하기"], "guide": ["운영 시간과 예약 필요 여부를 먼저 확인해요.", "개인 예산과 만날 장소를 함께 정해요.", "날씨와 이동 시간을 확인하고 출발해요."], "jpguide": ["営業時間と予約の要否を確認します。", "予算と集合場所を相談します。", "天気と移動時間を確認します。"]}, {"id": "photo", "image": "local", "category": "play", "type": "LOCAL DISCOVERY", "title": ["연남동 골목 사진 산책", "延南洞で写真散歩"], "desc": ["서로의 시선으로 골목 풍경을 한 장씩 담아요.", "서로의 시선으로 골목 풍경을 한 장씩 담아요."], "area": "연남", "cost": "무료 · 개인 지출 별도", "time": "약 2시간", "tags": ["함께 발견하기"], "guide": ["운영 시간과 예약 필요 여부를 먼저 확인해요.", "개인 예산과 만날 장소를 함께 정해요.", "날씨와 이동 시간을 확인하고 출발해요."], "jpguide": ["営業時間と予約の要否を確認します。", "予算と集合場所を相談します。", "天気と移動時間を確認します。"]}, {"id": "pottery", "image": "local", "category": "make", "type": "LOCAL DISCOVERY", "title": ["나만의 작은 도자기 컵", "自分だけの陶器カップ"], "desc": ["흙을 만지고 모양을 빚으며 천천히 이야기해요.", "흙을 만지고 모양을 빚으며 천천히 이야기해요."], "area": "성수", "cost": "₩30,000–50,000", "time": "약 2시간", "tags": ["함께 발견하기"], "guide": ["운영 시간과 예약 필요 여부를 먼저 확인해요.", "개인 예산과 만날 장소를 함께 정해요.", "날씨와 이동 시간을 확인하고 출발해요."], "jpguide": ["営業時間と予約の要否を確認します。", "予算と集合場所を相談します。", "天気と移動時間を確認します。"]}, {"id": "bakery", "image": "local", "category": "food", "type": "LOCAL DISCOVERY", "title": ["동네 빵집 취향 찾기", "街のパン屋めぐり"], "desc": ["달콤한 빵과 담백한 빵, 서로의 취향을 발견해요.", "달콤한 빵과 담백한 빵, 서로의 취향을 발견해요."], "area": "망원", "cost": "₩8,000–18,000", "time": "약 2시간", "tags": ["함께 발견하기"], "guide": ["운영 시간과 예약 필요 여부를 먼저 확인해요.", "개인 예산과 만날 장소를 함께 정해요.", "날씨와 이동 시간을 확인하고 출발해요."], "jpguide": ["営業時間と予約の要否を確認します。", "予算と集合場所を相談します。", "天気と移動時間を確認します。"]}, {"id": "book", "image": "local", "category": "play", "type": "LOCAL DISCOVERY", "title": ["독립서점에서 책 한 권 추천", "独立書店で本をおすすめ"], "desc": ["마음에 드는 문장과 작은 책방을 함께 찾아요.", "마음에 드는 문장과 작은 책방을 함께 찾아요."], "area": "서촌", "cost": "무료 · 구매 별도", "time": "약 2시간", "tags": ["함께 발견하기"], "guide": ["운영 시간과 예약 필요 여부를 먼저 확인해요.", "개인 예산과 만날 장소를 함께 정해요.", "날씨와 이동 시간을 확인하고 출발해요."], "jpguide": ["営業時間と予約の要否を確認します。", "予算と集合場所を相談します。", "天気と移動時間を確認します。"]}, {"id": "beads", "image": "local", "category": "make", "type": "LOCAL DISCOVERY", "title": ["서로를 위한 비즈 팔찌", "お互いにビーズブレスレット"], "desc": ["색을 고르고 작은 비즈를 엮어 선물을 만들어요.", "색을 고르고 작은 비즈를 엮어 선물을 만들어요."], "area": "동대문", "cost": "₩10,000–20,000", "time": "약 2시간", "tags": ["함께 발견하기"], "guide": ["운영 시간과 예약 필요 여부를 먼저 확인해요.", "개인 예산과 만날 장소를 함께 정해요.", "날씨와 이동 시간을 확인하고 출발해요."], "jpguide": ["営業時間と予約の要否を確認します。", "予算と集合場所を相談します。", "天気と移動時間を確認します。"]}, {"id": "noodle", "image": "local", "category": "food", "type": "LOCAL DISCOVERY", "title": ["골목 칼국수 한 그릇", "路地のカルグクス"], "desc": ["따뜻한 국수 한 그릇으로 서울의 점심을 즐겨요.", "따뜻한 국수 한 그릇으로 서울의 점심을 즐겨요."], "area": "종로", "cost": "₩8,000–12,000", "time": "약 2시간", "tags": ["함께 발견하기"], "guide": ["운영 시간과 예약 필요 여부를 먼저 확인해요.", "개인 예산과 만날 장소를 함께 정해요.", "날씨와 이동 시간을 확인하고 출발해요."], "jpguide": ["営業時間と予約の要否を確認します。", "予算と集合場所を相談します。", "天気と移動時間を確認します。"]}]);
if(state.customActivity)data.push(state.customActivity);
const item=()=>data.find(x=>x.id===(route==='memory'&&state.record?state.record.activity:route==='guide'?(state.guideActivity||state.selected):['pending','incoming','chat','chatInfo','edit','confirmation','confirmed','complete','together','safety'].includes(route)?(state.activity||state.selected):state.selected))||data[0];
const title=x=>x.title[state.lang==='ja'?1:0];const desc=x=>x.desc[state.lang==='ja'?1:0];
const partner=()=>state.role==='jp'?t('서연','ソヨン'):t('미오','ミオ');
const names=()=>[["discover",t('홈','ホーム')],["chats",t('채팅','チャット')],["community",t('커뮤니티','コミュニティ')],["my",t('마이','マイ')]];
const states=()=>({none:t('아직 약속 없음','まだ予定がありません'),waiting:t('요청 대기','申請待ち'),recruiting:t('모집 중','募集中'),chat:t('조율 중','相談中'),confirming:t('최종 확인 대기','最終確認待ち'),confirmed:t('약속 확정','約束確定'),active:t('함께 경험 중','体験中'),complete:t('완료','完了'),declined:t('요청 거절','申請辞退'),expired:t('기한 만료','期限切れ'),cancelled:t('취소됨','キャンセル済み'),reported:t('신고 · 차단','通報・ブロック')});
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2600)}
function go(next){if(next==='guide')state.guideActivity=['confirmed','chat','together','complete'].includes(route)?(state.activity||state.selected):state.selected;historyStack.push(route);route=next;location.hash=next;render();window.scrollTo(0,0)}
function back(){route=historyStack.pop()||'discover';location.hash=route;render();window.scrollTo(0,0)}
function nav(active){return names().map(([id,label])=>`<button class="navbutton ${active===id?'active':''}" data-go="${id}">${icon(id)}${label}${id==='together'&&state.status!=='none'?'<span class="small">1</span>':''}</button>`).join('')}
function shell(body,active='discover'){return `<div class="device-status" aria-label="기기 상태 영역"><span>9:41</span><span class="camera-island" aria-label="카메라 영역"></span><span class="device-signals">▮▮▮ ▰</span></div><div class="home-safe" aria-hidden="true"><span></span></div><div class="shell"><aside class="sidebar"><button class="brand" data-go="discover" aria-label="Seoul First Step 홈"><span class="brand-mark">✳</span><span><strong>seoul<br>first step.</strong><small>서울에서의 처음을 함께</small></span></button><nav aria-label="메인 메뉴">${nav(active)}</nav><div class="sidebar-bottom"><div class="locale"><button class="${state.lang==='ko'?'selected':''}" data-lang="ko">한국어</button><button class="${state.lang==='ja'?'selected':''}" data-lang="ja">日本語</button></div><p class="small muted" style="margin-top:18px">A little local.<br>A little closer.</p></div></aside><main class="content-wrap"><div class="page-top"><span>SEOUL, ONE EXPERIENCE AT A TIME</span><div class="top-right"><button class="top-locale" data-action="toggleLang" aria-label="언어 변경">${icon('globe')} ${state.lang==='ko'?'KR':'JP'}</button></div></div>${body}</main></div><nav class="mobile-nav" aria-label="하단 메뉴">${names().map(([id,label])=>`<button data-go="${id}" class="${active===id?'active':''}">${icon(id)}${label}</button>`).join('')}</nav>`}
function backButton(){return `<button class="back" data-action="back">${icon('back')}${t('이전으로','戻る')}</button>`}
function intro(step,heading,sub){return `<div class="screen-intro"><div class="step-label">${step}</div><h1>${heading}</h1><p>${sub}</p></div>`}
function progress(n){return `<div class="progress" aria-label="3단계 중 ${n}단계">${[1,2,3].map(x=>`<span class="${x<=n?'done':''}"></span>`).join('')}</div>`}
function person(){return `<div class="person"><span class="avatar">${state.role==='jp'?'서':'M'}</span><div><h3>${partner()} <small class="muted">${state.role==='jp'?'24':'25'}</small></h3><p>${state.role==='jp'?t('서울 거주 · 일본어 중급','ソウル在住 · 日本語 中級'):t('서울 재방문 · 한국어 기초','ソウルリピーター · 韓国語 初級')}</p></div></div>`}
function statusBadge(){return `<span class="status ${['waiting','confirming','recruiting'].includes(state.status)?'wait':['cancelled','declined','expired','reported'].includes(state.status)?'stop':''}">${states()[state.status]}</span>`}
function plan(){return `<div class="plan-row"><span>${t('경험','体験')}</span><strong>${title(item())}</strong></div><div class="plan-row"><span>${t('여행 기간','旅行期間')}</span><strong>${esc(state.tripStart)} – ${esc(state.tripEnd)}</strong></div><div class="plan-row"><span>${t('함께 만날 일정','待ち合わせ日時')}</span><strong>${esc(state.date)} · ${esc(state.time)}</strong></div><div class="plan-row"><span>${t('만남 장소','待ち合わせ')}</span><strong>${esc(state.place)}</strong></div><div class="plan-row"><span>${t('예상 활동비','体験費の目安')}</span><strong>${t('1인','1人')} ₩${Number(state.budget).toLocaleString()} ${t('이내 · 각자 부담','以内 · 各自負担')}</strong></div><div class="plan-row"><span>${t('인원 · 언어','人数 · 言語')}</span><strong>${esc(state.people)} · ${esc(state.language)}</strong></div>`}
function saveButton(id){return `<button class="save ${state.saved.includes(id)?'saved':''}" data-save="${id}" aria-label="${state.saved.includes(id)?'저장 취소':'경험 저장'}" aria-pressed="${state.saved.includes(id)}">${icon('saved')}</button>`}
function card(x){return `<article class="experience-card"><button class="card-open" data-item="${x.id}"><div class="card-art wire-media" role="img" aria-label="${esc(title(x))} 이미지 영역"><span>IMAGE / ${esc(x.image.toUpperCase())}</span></div><div class="type-label">${x.type}</div><h3>${title(x)}</h3><div class="card-meta"><span>${x.area}</span><span>·</span><span>${x.cost}</span></div></button>${saveButton(x.id)}</article>`}
function rail(){return `<aside class="rail"><div class="seoul-pass"><div class="pass-head"><span>YOUR SEOUL CHAPTER</span><span>✳</span></div><div class="pass-drawing wire-media"><span>CITY IMAGE</span></div><div class="pass-copy"><h3>${t('서울을 조금 더 가까이.','ソウルを、もっと近くに。')}</h3><p>${t('누군가의 평범한 하루가<br>당신의 특별한 여행이 되도록.','誰かのいつもの日常が、<br>あなたの特別な旅になる。')}</p><button class="secondary wide" data-go="applications">${t('나의 함께하기','一緒に楽しむ予定')}</button></div><div class="ticket-end"><span>SEOUL ↔ YOU</span><span>FIRST STEP</span></div></div><div class="rail-note"><div class="eyebrow">BETTER, TOGETHER</div><h3>${t('가이드가 아닌,<br>같은 경험을 하는 친구.','ガイドではなく、<br>一緒に体験する仲間。')}</h3><p>${t('연결 비용은 없어요.<br>실제 활동비는 각자 부담하고,<br>시간과 장소는 함께 정해요.','マッチング料は無料。<br>体験費は各自で負担し、<br>時間と場所は一緒に決めます。')}</p></div><div class="studio"><h3>${t('프로토타입 둘러보기','プロトタイプを体験')}</h3><p class="small muted">${t('PC방 카드를 눌러 첫 약속을 만들어보세요.','PCバンのカードから最初の約束へ。')}</p></div><div class="city-tag">37.5665° N &nbsp; 126.9780° E</div></aside>`}
function previousDiscover(){let list=data.filter(x=>state.category==='all'||x.category===state.category);return `<div class="main-grid"><section><div class="feed-head"><div><div class="eyebrow" style="margin-bottom:10px">DISCOVER A DIFFERENT SEOUL</div><h1>${t('구경하는 서울에서,<br>경험하는 서울로.','眺めるソウルから、<br>体験するソウルへ。')}</h1><p>${state.role==='jp'?t('한국인과 함께, 서울의 새로운 일상을 발견해요.','韓国の仲間と、ソウルの新しい日常を。'):t('좋아하는 일상을 나누며, 일본인 친구와 가까워져요.','好きな日常を分かち合い、日本の仲間と近くに。')}</p></div><span class="pill">${icon('pin')} Seoul</span></div><article class="hero"><div class="hero-copy"><span class="pill">${t('이번 주의 첫걸음','今週のファーストステップ')}</span><h2>${t('게임 한 판,<br>라면 한 그릇,<br>새로운 친구.','ゲームも、<br>ラーメンも、<br>新しい友達も。')}</h2><p>${t('PC방의 진짜 재미는<br>함께할 때 시작되니까.','PCバンの楽しさは、<br>一緒にいることから。')}</p><button class="primary" data-item="pc">${t('이 경험 알아보기','この体験を見てみる')}</button></div><div class="hero-art wire-media" role="img" aria-label="대표 경험 이미지 자리"><span>HERO IMAGE</span></div></article><div class="chips" role="group" aria-label="경험 카테고리">${[['all','모든 경험','すべて'],['food','한 끼의 발견','食べる'],['play','같이 놀아요','遊ぶ'],['make','취향을 나눠요','作る']].map(([id,ko,ja])=>`<button class="chip ${state.category===id?'active':''}" data-category="${id}" aria-pressed="${state.category===id}">${t(ko,ja)}</button>`).join('')}</div><div class="section-title"><h2>${t('함께하면 더 좋은 일상','一緒なら、もっと楽しい日常')}</h2><small class="muted">${list.length} ${t('가지 첫걸음','つの体験')}</small></div><div class="cards">${list.map(card).join('')}</div><footer>${t('일러스트와 활동 조건은 UX 검증용 예시입니다. 스포츠는 실제 경기 일정 확인 후 참여할 수 있어요.','イラスト・条件はUX検証用の例です。スポーツは実際の試合日程の確認が必要です。')}</footer></section>${rail()}</div>`}
function detail(){const x=item();return `<section class="screen">${backButton()}<div class="detail-hero wire-media" role="img" aria-label="경험 대표 이미지 자리"><span>EXPERIENCE IMAGE</span></div><div class="type-label">${x.type}</div><div class="detail-heading"><h1>${title(x)}</h1><button class="secondary" data-save="${x.id}" aria-label="경험 저장">${icon('saved')}</button></div><p class="muted" style="margin-top:12px">${desc(x)}</p><div class="tags">${x.tags.map(a=>`<span class="pill">${a}</span>`).join('')}</div><div class="facts"><div><span>${t('지역','エリア')}</span><strong>${x.area}</strong></div><div><span>${t('예상 활동비 / 1인','体験費 / 1人')}</span><strong>${x.cost}</strong></div><div><span>${t('추천 소요 시간','時間の目安')}</span><strong>${x.time}</strong></div></div><div class="panel purple"><h3>${t('함께하면 뭐가 다를까요?','一緒だと、何が違う？')}</h3><p>${x.id==='pc'?t('서로의 추천 메뉴를 고르고 한 팀으로 게임해요. 잘하는 사람이 알려주고, 모르는 표현은 함께 찾아보면 어느새 대화가 시작돼요.','おすすめのメニューを選び、同じチームでゲーム。得意なことを教え合えば、自然に会話が始まります。'):desc(x)}</p></div><h3>${t('이렇게 즐겨요','こんなふうに楽しもう')}</h3><ol class="bullets">${(state.lang==='ja'?x.jpguide:x.guide).slice(0,3).map(s=>`<li>${s}</li>`).join('')}</ol><button class="inline-link" data-go="guide">${t('문화·이용 가이드 자세히 보기','文化・利用ガイドを読む')}</button><div class="notice">${t('별도 연결·동행비는 없어요. 실제 활동비는 각자 부담하고, 공동 비용은 약속 전에 합의해요.','マッチング・同行料は無料。体験費は各自で支払い、共通費用は事前に相談します。')}</div><div class="actions"><button class="primary" data-action="join">${t('예약 가능한 일정 보기','予約できる日程を見る')}</button></div></section>`}
function profile() {
  const step = Math.min(profileStep, 2);
  const options = (choices, selected) => choices.map(([ko, ja]) =>
    `<option value="${ko}"${ko === selected ? ' selected' : ''}>${t(ko, ja)}</option>`).join('');
  const languageChoices = [['한국어 + 日本語', '韓国語と日本語'], ['한국어 중심', '韓国語が中心'], ['日本語 중심', '日本語が中心']];
  const interestChoices = [['먹고 즐기는 경험', '食を楽しむ体験'], ['동네 산책', '街歩き'], ['만들기와 취미', 'ものづくりと趣味']];
  const fields = [
    `<label class="field"><span>${t('이름', '名前')}</span><input name="nickname" value="${esc(state.nickname)}" maxlength="20" required></label>`,
    `<label class="field"><span>${t('사용할 언어', '使用する言語')}</span><select name="language">${options(languageChoices, state.language)}</select></label>`,
    `<label class="field"><span>${t('관심 경험', '興味のある体験')}</span><select name="interest">${options(interestChoices, state.interest)}</select></label>
     <label class="check"><input type="checkbox" name="adult" required><span>${t('성인입니다', '成人です')}</span></label>`,
  ];
  const headings = [t('이름을 알려주세요', 'お名前を教えてください'), t('사용 언어를 골라주세요', '使用する言語を選んでください'), t('관심 경험을 골라주세요', '興味のある体験を選んでください')];
  const submit = step < 2 ? t('계속', '次へ') : state.afterLogin === 'experienceApply' ? t('예약 신청으로 돌아가기', '予約申請に戻る') : t('프로필 저장', 'プロフィールを保存');
  return `<section class="screen narrow">${backButton()}${progress(step + 1)}<h1>${headings[step]}</h1>
    <form id="profileForm">${fields[step]}<button class="primary wide">${submit}</button></form></section>`;
}

function field(label,name,type,value,extra=''){return `<label class="field"><span>${label}</span><input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`}
function select(label,name,opts,value){return `<label class="field"><span>${label}</span><select name="${name}">${opts.map(x=>`<option ${x===value?'selected':''}>${x}</option>`).join('')}</select></label>`}
function settings(create=false,edit=false){return `<section class="screen narrow">${backButton()}${progress(2)}${intro(edit?'PLAN · EDIT':create?'CONNECT · CREATE':'CONNECT · PREFERENCES',edit?t('변경된 약속은<br>다시 함께 확인해요.','変更した約束は、<br>もう一度確認。'):create?t('원하는 경험,<br>먼저 제안해볼까요?','したい体験を、<br>先に提案しよう。'):t('언제, 어디서<br>함께할까요?','いつ、どこで<br>一緒に楽しむ？'),title(item()))}<form id="${edit?'editForm':create?'createForm':'settingsForm'}"><div class="row">${field(t('서울 여행 시작일','ソウル旅行の開始日'),'tripStart','date',state.tripStart,'required min="2026-11-25" max="2027-12-31"')}${field(t('서울 여행 종료일','ソウル旅行の終了日'),'tripEnd','date',state.tripEnd,'required min="2026-11-25" max="2027-12-31"')}<p class="small muted">${t('여행 기간 안에서 함께 만날 날짜와 시간을 골라요.','旅行期間内で、一緒に会う日と時間を選びます。')}</p>${field(t('함께 만날 날짜','一緒に会う日'),'date','date',state.date,'required min="2026-11-25" max="2027-12-31"')}${field(t('만날 시간','待ち合わせ時間'),'time','time',state.time,'required')}</div>${select(t('지역','エリア'),'area',['홍대 · 연남','망원 · 합정','동대문','잠실'],state.area)}${edit||create?field(t('공개 만남 장소','公共の待ち合わせ場所'),'place','text',state.place,'required maxlength="80"'):''}<div class="row">${select(t('인원','人数'),'people',['1:1','3–4인 소규모'],state.people)}${select(t('희망 언어','使いたい言語'),'language',['한국어 + 日本語','한국어 중심','日本語 중심'],state.language)}</div>${field(t('1인 예상 활동비 상한 (원)','一人あたりの体験費上限 (₩)'),'budget','number',state.budget,'required min="1000" max="200000" step="1000"')}${create?`<label class="field"><span>${t('함께하고 싶은 이야기','一緒にしたいこと')}</span><textarea name="requestMessage" required maxlength="200" placeholder="${t('서로 좋아하는 메뉴를 추천하며 게임하고 싶어요.','おすすめのメニューを紹介しながらゲームしたいです。')}"></textarea></label>`:''}<div class="notice">${edit?t('조건을 바꾸면 양쪽의 기존 최종 확인이 해제됩니다. 변경된 조건을 다시 확인해야 약속이 확정돼요.','条件を変更すると双方の最終確認がリセットされます。新しい条件を再確認してください。'):t('연결 비용은 무료예요. 실제 활동비와 공동 비용은 대화 후 최종 확인해요.','マッチングは無料。体験費・共通費用は相談して最終確認します。')}</div><button class="primary wide" type="submit">${edit?t('변경하고 재확인 요청','変更して再確認を依頼'):create?t('모집 등록하기','募集を作成'):t('함께할 사람 찾기','一緒に楽しむ仲間を探す')}</button></form></section>`}
function activityList(){const match=!emptyMode&&!state.blocked&&state.date==='2026-11-28'&&state.area===item().area&&state.tripStart<='2026-11-28'&&state.tripEnd>='2026-11-28';return `<section class="screen narrow">${backButton()}${progress(2)}${intro('CONNECT · ACTIVITIES',t('같은 경험을<br>기다리는 사람들.','同じ体験を、<br>待っている仲間。'),title(item()))}<div class="tags"><span class="pill">${esc(state.tripStart)} – ${esc(state.tripEnd)}</span><span class="pill">${t('만남','待ち合わせ')} ${esc(state.date)} · ${esc(state.time)}</span><span class="pill">${esc(state.area)}</span><button class="pill" data-go="settings">${t('조건 변경','条件変更')}</button></div>${match?`<article class="panel"><div style="display:flex;justify-content:space-between;align-items:center">${person()}<span class="status">${t('모집 중','募集中')}</span></div><h3 style="margin-top:20px">${state.selected==='pc'?t('라면 먹고 같이 한 팀 어때요?','ラーメンを食べて、同じチームで遊ぼう！'):title(item())}</h3><p class="muted small" style="margin-top:8px">${t('안내자가 아닌, 같이 즐기는 친구로 만나요.','ガイドではなく、一緒に楽しむ仲間として。')}</p><div class="tags"><span class="pill">${t('같은 활동','同じ体験')}</span><span class="pill">${t('날짜·지역 일치','日付・エリア一致')}</span><span class="pill">${t('시간·예산은 조율','時間・予算は相談')}</span></div><div class="plan-row"><span>${t('예시 모집 일정','募集の日時例')}</span><strong>2026-11-28 · 14:00</strong></div><button class="primary wide" style="margin-top:20px" data-go="request">${t('모집 자세히 보기','募集の詳細を見る')}</button></article>`:`<div class="panel empty"><div class="large-icon">✳</div><h2>${t('아직 꼭 맞는 모집이 없어요','ぴったりの募集は、まだありません')}</h2><p>${t('조건을 바꾸거나 먼저 모집을 열어보세요.','条件を変えるか、先に募集してみましょう。')}</p><button class="secondary" data-go="settings">${t('조건 다시 선택','条件を選び直す')}</button></div>`}<button class="secondary wide" data-go="create">${t('이 경험으로 직접 모집하기','この体験で募集を作る')}</button><div class="app-control"><span class="muted">${t('시연 상태','デモ状態')}</span><button data-action="toggleEmpty">${emptyMode?t('예시 모집 표시','募集例を表示'):t('모집 없음 보기','募集なしを表示')}</button></div></section>`}
function request(){return `<section class="screen narrow">${backButton()}${intro('CONNECT · REQUEST',t('함께할 이유가<br>벌써 있네요.','一緒に楽しむ理由は、<br>もうここに。'),title(item()))}<div class="panel">${person()}<p style="margin-top:18px">${t('“서로 좋아하는 메뉴를 추천하면서 즐기고 싶어요. 말이 서툴러도 천천히 이야기해요!”','「お互いのおすすめを紹介しながら楽しみたいです。言葉が苦手でも、ゆっくり話しましょう！」')}</p><div class="tags"><span class="pill">${t('문화교류','文化交流')}</span><span class="pill">${t('동등한 참여','対等な参加')}</span></div></div><div class="panel"><h3>${t('신청할 조건','希望条件')}</h3>${plan()}<p class="small muted" style="margin-top:12px">${t('아직 확정된 약속이 아니에요. 상대가 수락한 뒤 함께 조율해요.','まだ確定した約束ではありません。承認後に一緒に相談します。')}</p></div><form id="requestForm"><label class="field"><span>${t('짧은 인사','ひとこと挨拶')}</span><textarea name="requestMessage" maxlength="300" required>${state.lang==='ja'?'初めての体験なので、一緒に楽しみたいです！':'처음 해보는 경험이라 같이 즐겨보고 싶어요!'}</textarea></label><button class="primary wide" type="submit">${t('참여 신청 보내기','参加を申し込む')}</button></form></section>`}
function pending(){let recruit=state.status==='recruiting';let stopped=['declined','expired','cancelled','reported'].includes(state.status);return `<section class="screen narrow">${backButton()}<div class="empty"><div class="large-icon">${stopped?'○':'✳'}</div><div style="margin-top:20px">${statusBadge()}</div><h1 style="margin-top:18px">${stopped?t('다른 첫걸음을<br>찾아볼까요?','次の一歩を、<br>探してみよう。'):recruit?t('함께할 사람을<br>기다리고 있어요.','一緒に楽しむ仲間を<br>待っています。'):t('첫 인사를<br>보냈어요.','最初の挨拶を<br>送りました。')}</h1><p>${stopped?t('사유를 설명할 필요 없이, 편한 조건으로 다시 시작해요.','理由を説明する必要はありません。無理のない条件で再スタート。'):recruit?t('신청이 오면 참여 조건을 확인하고 수락할 수 있어요.','申請が届いたら、条件を確認して承認できます。'):t('상대의 수락 후 대화가 열려요. 아직 약속은 확정되지 않았어요.','相手が承認するとチャットが開きます。約束はまだ確定していません。')}</p></div><div class="panel">${plan()}${state.requestMessage?`<p class="small review-body" style="margin-top:16px">${esc(state.requestMessage)}</p>`:''}</div>${stopped?`<button class="primary wide" data-action="retry">${t('다른 모집 찾아보기','ほかの募集を探す')}</button>`:`<button class="secondary wide" data-go="safety">${t(recruit?'모집 종료':'요청 취소',recruit?'募集を終了':'申請を取り消す')}</button><div class="panel green"><h3>${t('시연 컨트롤 · 실제 알림 없음','デモ操作 · 実際の通知なし')}</h3><p class="small muted">${t('상대방의 행동을 선택해서 다음 흐름을 확인해보세요.','相手の行動を選んで、次のフローを確認できます。')}</p><div class="app-control">${recruit?`<button data-go="incoming">${t('신청 도착 시뮬레이션','申請の到着を再現')}</button>`:`<button data-action="approve">${t('상대 수락','相手が承認')}</button><button data-action="decline">${t('상대 거절','相手が辞退')}</button><button data-action="expire">${t('기한 만료','期限切れ')}</button>`}</div></div>`}</section>`}
function incoming(){return `<section class="screen narrow">${backButton()}${intro('CONNECT · RECEIVED',t('함께하고 싶은<br>사람이 찾아왔어요.','一緒に楽しみたい<br>仲間が来ました。'),t('신청 내용을 확인하고 편하게 결정하세요.','申請内容を確認して、無理なく決めてください。'))}<div class="panel">${person()}<p style="margin-top:20px">${t('“같은 경험에 관심 있어요. 천천히 대화하며 함께 즐겨요!”','「同じ体験に興味があります。ゆっくり話しながら楽しみましょう！」')}</p>${plan()}</div><div class="actions"><button class="secondary" data-action="declineIncoming">${t('거절하기','辞退')}</button><button class="primary" data-action="approve">${t('수락하고 대화하기','承認して相談する')}</button></div></section>`}
function canChat(){return !state.blocked&&['chat','confirming','confirmed','active','complete'].includes(state.status)}
function chats(){const a=data.find(x=>x.id===(state.activity||state.selected))||data[0];return `<section class="screen narrow">${intro('CHAT',t('채팅','チャット'),t('함께할 사람과 약속을 이야기해요.','一緒に過ごす人と予定を相談しましょう。'))}${canChat()?`<button class="chat-room" data-chat-room="current"><span class="avatar">${esc(partner().slice(0,1))}</span><span class="chat-room-copy"><strong>${esc(title(a))}</strong><small>${esc(partner())} · ${states()[state.status]}</small><small>${esc(state.messages.length?state.messages[state.messages.length-1]:t('대화를 열고 시간과 장소를 확인해요.','会話を開いて時間と場所を確認しましょう。'))}</small></span></button>`:`<div class="chat-empty">${icon('chats')}<h2>${t('아직 대화방이 없어요','まだ会話はありません')}</h2><p>${t('약속 참여가 수락되면 여기에 대화방이 생겨요. 신청 중인 약속은 마이의 신청 내역에서 확인할 수 있어요.','参加が承認されると、ここに会話が表示されます。申請中の予定は予定管理で確認できます。')}</p><button class="primary" data-go="applications">${t('신청 내역 보기','予定管理を見る')}</button></div>`}<div class="sample-rooms">${sampleRooms.map(r=>`<button class="chat-room ${r.color}" data-chat-room="${r.id}"><span class="avatar">${r.name[0]}</span><span class="chat-room-copy"><strong>${r.title}</strong><small>${r.name}</small><small>${r.message}</small></span></button>`).join('')}</div></section>`}
let selectedChat='current';
const sampleRooms=[{id:'picnic',name:'유키',title:'한강에서 느긋한 피크닉',message:'돗자리는 제가 챙길게요!',color:'mint'},{id:'pottery',name:'민아',title:'성수 도자기 컵 만들기',message:'공방 앞에서 만나요.',color:'lilac'},{id:'book',name:'하나',title:'서촌 독립서점 산책',message:'추천해 준 책이 정말 좋았어요.',color:'yellow'}];
function chat(){if(selectedChat==='current'&&!canChat())return chats();const room=sampleRooms.find(x=>x.id===selectedChat),who=room?room.name:partner(),messages=room?(state.sampleMessages?.[room.id]||[]):state.messages;return `<section class="conversation"><header class="conversation-head"><button data-go="chats" aria-label="채팅 목록">${icon('back')}</button><div><h1>${esc(who)}</h1><small>${room?esc(room.title):esc(title(data.find(x=>x.id===(state.activity||state.selected))||data[0]))}</small></div><button data-go="chatInfo">약속 정보</button></header><div class="conversation-log" role="log" aria-label="대화 내용"><p class="chat-date">${room?'대화 예시':'약속 대화'}</p><div class="bubble">${room?esc(room.message):'안녕하세요! 역 앞에서 만나서 같이 가면 어때요?'}</div><div class="bubble mine">좋아요! 그때 만나요.</div>${messages.map(m=>`<div class="bubble mine">${esc(m)}</div>`).join('')}</div><form id="chatForm" class="conversation-compose"><input name="message" aria-label="메시지" placeholder="메시지 입력" autocomplete="off" required maxlength="500"><button class="primary" type="submit">전송</button></form></section>`}
function chatInfo(){if(selectedChat!=='current'){const room=sampleRooms.find(x=>x.id===selectedChat);return `<section class="screen">${backButton()}<h1>${esc(room.title)}</h1><div class="panel"><p>${esc(room.name)} 님과 함께한 대화 예시입니다.</p></div><button class="secondary" data-go="chat">대화로 돌아가기</button></section>`}if(!canChat())return chats();return `<section class="screen narrow">${backButton()}<h1>약속 정보</h1><div class="panel"><div class="section-title"><h3>${t('함께 정한 약속','一緒に決めた約束')}</h3><span class="pill">v${state.version}</span></div>${plan()}<button class="inline-link" style="margin-top:15px" data-go="applications">${t('시간·장소·비용 수정하기','時間・場所・費用を変更')}</button></div><button class="primary wide" data-go="applications">${t('최종 약속 확인하기','約束を最終確認する')}</button><button class="inline-link" style="margin-top:18px" data-go="safety">${t('취소·신고·차단','キャンセル・通報・ブロック')}</button></section>`}

function confirmation(){return `<section class="screen narrow">${backButton()}${progress(3)}${intro('CONNECT · FINAL CONFIRMATION',t('같은 약속을,<br>서로 한 번 더.','同じ約束を、<br>お互いにもう一度。'),t('양쪽이 아래 조건을 확인하면 약속이 확정됩니다.','双方が以下の条件を確認すると約束が確定します。'))}<div class="panel"><div class="section-title"><h3>${t('최종 약속 카드','最終の約束カード')}</h3><span class="pill">v${state.version}</span></div>${plan()}<button class="inline-link" style="margin-top:15px" data-go="applications">${t('조건 수정하기','条件を変更する')}</button></div><div class="panel green"><div class="approval-row"><span class="mark">${state.mine?'✓':'○'}</span><strong>${t('나','自分')}</strong><span>${state.mine?t('확인 완료','確認済み'):t('확인 대기','確認待ち')}</span></div><div class="approval-row"><span class="mark">${state.other?'✓':'○'}</span><strong>${partner()}</strong><span>${state.other?t('확인 완료','確認済み'):t('확인 대기','確認待ち')}</span></div></div><form id="confirmForm"><label class="check"><input type="checkbox" required ${state.mine?'checked disabled':''}><span>${t('일정·공개 장소·인원·각자 부담 비용에 동의해요.','日時・公共の場所・人数・各自負担の費用に同意します。')}</span></label><button class="primary wide" type="submit" ${state.mine?'disabled':''}>${state.mine?t('상대의 확인을 기다리는 중','相手の確認を待っています'):t('이 조건으로 동의하기','この条件に同意する')}</button></form><div class="app-control"><span class="muted">${t('시연 컨트롤','デモ操作')}</span><button data-action="otherConfirm" ${state.other?'disabled':''}>${t('상대도 최종 확인','相手も最終確認')}</button><button data-go="applications">${t('조건 변경 시 재확인','変更時の再確認')}</button></div></section>`}
function confirmed(){return `<section class="screen narrow">${progress(4)}<div class="empty" style="padding-top:10px"><div class="large-icon">✓</div><div style="margin:18px 0">${statusBadge()}</div><h1>${t('서울에서,<br>우리의 첫걸음.','ソウルで、<br>私たちの最初の一歩。')}</h1><p>${t('같은 경험을 기대하는 두 사람이 만나요.','同じ体験を楽しみにしている二人が出会います。')}</p></div><div class="panel">${person()}${plan()}</div><div class="panel green"><h3>${icon('pin')} ${t('첫 만남은 공개된 장소에서','最初の出会いは公共の場所で')}</h3><p class="small" style="margin-top:10px">${t('약속 장소는 사람들의 왕래가 있는 역 출구 앞이에요. 연락처를 공유하지 않아도 앱 안에서 대화할 수 있어요.','待ち合わせは人通りのある駅の出口前。連絡先を共有せず、アプリ内で会話できます。')}</p></div><button class="primary wide" data-go="guide">${t('만남·체험 가이드 열기','待ち合わせ・体験ガイド')}</button><div class="actions"><button class="secondary" data-go="chat">${t('대화 보기','チャット')}</button><button class="secondary" data-go="safety">${t('약속 취소·안전 도움','キャンセル・安全サポート')}</button></div><button class="inline-link" style="margin-top:15px" data-go="applications">${t('약속 조건 수정 · 재확인 필요','約束の変更 · 再確認が必要')}</button></section>`}
function guide(){let canComplete=['confirmed','active'].includes(state.status);return `<section class="screen narrow">${backButton()}${intro('EXPERIENCE · LOCAL GUIDE',t('처음이어도<br>함께라면 괜찮아요.','初めてでも、<br>一緒なら大丈夫。'),title(item()))}<div class="timeline">${(state.lang==='ja'?item().jpguide:item().guide).map((s,i)=>`<article><div class="eyebrow">STEP 0${i+1}</div><p>${s}</p></article>`).join('')}</div><div class="panel purple"><div class="eyebrow">A LITTLE CONVERSATION</div><h3 style="margin-top:13px">${t('“어떤 메뉴를 제일 좋아해요?”','「どのメニューが一番好きですか？」')}</h3><p class="muted">${t('どのメニューが一番好きですか？','어떤 메뉴를 제일 좋아해요?')}</p><p class="small" style="margin-top:13px">${t('서로의 추천 하나가 자연스러운 대화의 시작이에요.','お互いのおすすめが、自然な会話のきっかけに。')}</p></div>${canComplete?`<div class="notice">${t('데모에서는 시간 경과 없이 경험 완료 화면으로 이동할 수 있어요.','デモでは時間の経過を待たずに完了画面へ進めます。')}</div><button class="primary wide" data-go="complete">${t('경험을 마치고 기록하기','体験を終えて記録する')}</button><button class="inline-link" style="margin-top:15px" data-go="safety">${t('활동 중단·신고·차단','体験の中止・通報・ブロック')}</button>`:`<button class="primary wide" data-action="join">${t('이 경험 함께하기','この体験を一緒に楽しむ')}</button>`}</section>`}
function complete(){return `<section class="screen narrow">${backButton()}${intro('MEMORY · A DAY TO REMEMBER',t('경험은 끝나도,<br>기억은 남으니까.','体験が終わっても、<br>思い出は残るから。'),t('오늘 함께한 순간은 어땠나요?','今日、一緒に過ごした時間はどうでしたか？'))}<div class="detail-hero wire-media" role="img" aria-label="경험 이미지 자리"><span>MEMORY IMAGE</span></div><form id="completeForm"><label class="check"><input type="checkbox" required><span>${t('상대와 실제로 함께 체험을 마쳤어요. (시연 확인)','相手と一緒に体験を終えました。（デモ確認）')}</span></label><h3>${t('함께한 경험은 어땠나요?','一緒に過ごした体験は？')}</h3><div class="rating" role="group" aria-label="만족도">${[1,2,3,4,5].map(x=>`<button type="button" class="${state.rating>=x?'on':''}" data-rating="${x}" aria-label="${x}점" aria-pressed="${state.rating===x}">★</button>`).join('')}</div><label class="field"><span>${t('기억하고 싶은 순간 (선택)','覚えておきたい瞬間（任意）')}</span><textarea name="review" maxlength="500" placeholder="${t('처음 주문해 본 PC방 라면, 생각보다 맛있었어요.','初めて注文したPCバンのラーメン、おいしかった！')}">${esc(state.review)}</textarea></label><label class="check"><input name="again" type="checkbox" ${state.again?'checked':''}><span>${t('다시 함께하고 싶어요. 상대도 동의하면 연결해 주세요.','また一緒に楽しみたい。相手も同意した場合につないでください。')}</span></label><div class="notice">${t('기록은 나만 볼 수 있어요. 후속 교류는 상대 동의가 있어야 연결되며 자동으로 확정되지 않아요.','記録は自分だけに表示されます。再交流は相手の同意がある場合につながります。')}</div><button class="primary wide" type="submit">${t('나의 경험 기록하기','体験を記録する')}</button></form></section>`}
function memory(){return `<section class="screen narrow">${intro('MEMORY · SEOUL, WITH YOU',t('함께한 서울의<br>한 페이지.','一緒に過ごしたソウルの、<br>一ページ。'),t('작은 일상이 특별한 추억이 되었어요.','小さな日常が、特別な思い出になりました。'))}<div class="panel"><div class="card-art wire-media" style="height:240px"><span>MEMORY IMAGE</span></div><div class="eyebrow" style="margin-top:20px">${esc(state.date)} · ${esc(state.area)}</div><h2 style="margin-top:12px">${title(item())}</h2><p class="muted" style="margin-top:6px">with ${partner()} · ${'★'.repeat(state.rating)}</p><p class="review-body" style="margin-top:20px">${esc(state.record?.review||t('함께한 첫걸음을 기록했어요.','一緒に踏み出した最初の一歩を記録しました。'))}</p><span class="pill" style="margin-top:20px">${t('나만 보기','自分のみ')}</span></div>${state.again?`<div class="notice">${t('다시 함께하기 · 상대의 동의를 기다리는 중 (데모)','また一緒に · 相手の同意を待っています（デモ）')}</div>`:''}<button class="primary wide" data-go="discover">${t('다음 첫걸음 발견하기','次の一歩を見つける')}</button></section>`}
function together(){
const activeStates=['waiting','recruiting','chat','confirming','confirmed','active'];
const isSaved=manageTab==='saved';
const isCreated=manageTab==='created';
const own=state.ownRecruit&&state.status!=='none';
const showAppointment=isCreated?own:activeStates.includes(state.status);
const destination={waiting:'pending',recruiting:'pending',chat:'chat',confirming:'confirmation',confirmed:'confirmed',active:'guide'}[state.status]||'pending';
return `<section class="screen">${intro('APPOINTMENT MANAGER','약속을 한곳에서 관리해요','저장한 경험, 진행 중인 약속, 내가 만든 모집을 확인할 수 있어요.')}<button class="primary wide" data-action="newProject">+ 약속 만들기</button><div class="tab-line">${[['saved','스크랩'],['ongoing','진행 중'],['created','내가 만든 약속']].map(([id,label])=>`<button data-manage-tab="${id}" class="${manageTab===id?'active':''}">${label}</button>`).join('')}</div>${isSaved?(state.saved.length?`<div class="cards">${data.filter(x=>state.saved.includes(x.id)).map(card).join('')}</div>`:`<div class="panel empty"><div class="large-icon">${icon('saved')}</div><h2>저장한 경험이 아직 없어요</h2><p>홈에서 마음에 드는 경험을 스크랩해 보세요.</p><button class="primary" data-go="discover">홈에서 경험 둘러보기</button></div>`):showAppointment?`<article class="panel"><div class="section-title">${statusBadge()}<small class="muted">${esc(state.date)}</small></div><h2>${title(item())}</h2><p class="muted" style="margin-top:8px">${esc(state.area)} · ${esc(state.time)} · ${esc(state.people)}</p><button class="primary" style="margin-top:22px" data-go="${destination}">약속 자세히 보기</button>${['chat','confirming','confirmed','active'].includes(state.status)?'<button class="secondary" style="margin-top:12px" data-go="chat">채팅방 열기</button>':''}</article>`:`<div class="panel empty"><div class="large-icon">✳</div><h2>${isCreated?'내가 만든 약속이 아직 없어요':'진행 중인 약속이 없어요'}</h2><p>${isCreated?'직접 약속을 만들어 함께할 사람을 찾아보세요.':'홈에서 경험을 고르거나 모집 중인 약속에 참여해 보세요.'}</p><button class="primary" data-${isCreated?'action="newProject"':'go="discover"'}>${isCreated?'약속 만들기':'홈으로 가기'}</button></div>`}</section>`}

function saved(){manageTab='saved';return together()}
function my(){return `<section class="screen narrow">${intro('MY · YOUR FIRST STEPS',t('안녕하세요,<br>'+esc(state.profile?state.nickname:'새로운 여행자')+' 님.','こんにちは、<br>'+esc(state.profile?state.nickname:'旅人')+'さん。'),t('당신의 속도로, 당신만의 서울을 만나세요.','自分のペースで、自分だけのソウルに出会おう。'))}<div class="panel"><div class="plan-row"><span>${t('참여자','参加者')}</span><strong>${state.role==='jp'?t('일본인 여행자','日本人旅行者'):t('한국인 참여자','韓国人参加者')}</strong></div><div class="plan-row"><span>${t('프로필','プロフィール')}</span><strong>${state.profile?(live?t('프로필 설정됨','設定済み'):t('데모 프로필 설정됨','デモ設定済み')):t('둘러보는 중','閲覧中')}</strong></div><div class="actions">${live&&!state.authenticated?`<button class="secondary" data-go="login">${t('이메일로 로그인','メールでログイン')}</button>`:`<button class="secondary" data-go="profile">${t('프로필 설정','プロフィール設定')}</button>${live?`<button class="secondary" data-action="logout">${t('로그아웃','ログアウト')}</button>`:''}`}</div></div><div class="panel"><h3>${t('언어 설정','表示言語')}</h3><div class="locale"><button data-lang="ko" class="${state.lang==='ko'?'selected':''}">한국어</button><button data-lang="ja" class="${state.lang==='ja'?'selected':''}">日本語</button></div></div>${state.record?`<button class="secondary wide" data-go="memory">${t('나의 경험 기록 보기','自分の体験記録')}</button>`:''}<div class="actions"><button class="secondary wide" data-go="applications">${t('신청·예약 내역','申請・予約履歴')}</button><button class="secondary wide" data-go="saved">스크랩한 경험</button></div></section>`}
function safety(){return `<section class="screen narrow">${backButton()}${intro('SAFETY · YOUR CHOICE COMES FIRST',t('언제든 멈춰도<br>괜찮아요.','いつでも、<br>やめて大丈夫。'),t('불편하다면 활동을 중단하고 안전한 장소로 이동하세요.','不安なら体験を中止し、安全な場所へ移動してください。'))}<div class="panel"><h3>${t('요청·약속 취소','申請・約束をキャンセル')}</h3><p class="small muted" style="margin-top:10px">${t('상대에게 취소 상태가 표시됩니다. 사유 작성은 필수가 아니에요. 이 데모에서는 실제 알림이 전송되지 않아요.','相手にキャンセル状態が表示されます。理由の入力は任意です。デモでは実際の通知は送られません。')}</p><button class="secondary wide" style="margin-top:18px" data-action="cancel">${t('취소 확정하기','キャンセルを確定')}</button></div><form id="reportForm" class="panel"><h3>${t('신고 및 차단','通報とブロック')}</h3>${select(t('신고 사유','通報理由'),'reason',[t('불편한 언행','不快な言動'),t('금전 요구','金銭の要求'),t('약속 불이행','約束の不履行'),t('기타','その他')],'')}<label class="field"><span>${t('내용 (선택)','内容（任意）')}</span><textarea name="report" maxlength="500"></textarea></label><label class="check"><input name="block" type="checkbox" checked><span>${t('이 참여자도 차단하기','この参加者をブロックする')}</span></label><div class="notice">${t('실제 운영팀 신고 접수 기능은 연결되지 않았습니다. 제출하면 데모에서 활동이 종료됩니다.','実際の運営への通報受付は未接続です。送信するとデモ内の体験が終了します。')}</div><button class="danger wide" type="submit">${t('데모 신고 제출·활동 종료','デモ通報を送信・体験終了')}</button></form></section>`}
const liveForms = new Set(['loginForm', 'verifyForm', 'profileForm']);
const accountViews = new Set(['profile', 'applicationDone', 'applications']);
const loginDestinations = new Set(['profile', 'experienceApply', 'applications']);
const loginReturnKey = 'sfs-login-return-v1';
let returningByEmail = live && (previewParams.has('code') || previewParams.has('error_code'));
let liveUserId = null, authRevision = 0, authReady = false, authError = false, watchingAuth = false;
let applicationRows = null, applicationError = false, loadingApplications = false, applicationRevision = 0;
let bookingDraft, bookingSending = false, cancellingBooking = null;
let paymentBookingId, paymentComplete = false;

function resetApplicationList() {
  applicationRevision++;
  applicationRows = null;
  applicationError = loadingApplications = false;
}

async function loadAccount(client, user) {
  const revision = ++authRevision;
  authReady = authError = false;
  liveUserId = user?.id ?? null;
  state.authenticated = Boolean(liveUserId);
  state.profile = false;
  state.nickname = '';
  state.language = fresh().language;
  state.interest = fresh().interest;
  profileStep = 0;
  resetApplicationList();
  if (user) {
    const { data: profile, error } = await client.from('profiles')
      .select('nickname,language,interest').eq('user_id', user.id).maybeSingle();
    if (revision !== authRevision) return false;
    authError = Boolean(error);
    if (profile) Object.assign(state, profile, { profile: true });
    if (bookingDraft) {
      bookingDraft.slots = null;
      bookingDraft.error = false;
    }
  }
  authReady = !authError;
  return authReady;
}

async function restoreAccount() {
  authReady = authError = false;
  render();
  try {
    const client = await getSupabase();
    const { data: { session }, error } = await client.auth.getSession();
    if (error) throw error;
    await loadAccount(client, session?.user);
    if (!watchingAuth) {
      client.auth.onAuthStateChange((event, nextSession) => {
        if (event !== 'SIGNED_IN' && event !== 'SIGNED_OUT') return;
        const user = nextSession?.user;
        setTimeout(async () => {
          if ((user?.id ?? null) === liveUserId) return;
          await loadAccount(client, user);
          render();
        }, 0);
      });
      watchingAuth = true;
    }
  } catch {
    authError = true;
  }
  if (returningByEmail) {
    returningByEmail = false;
    finishEmailLogin();
    return;
  }
  render();
}

function finishEmailLogin() {
  const url = new URL(location.href);
  for (const param of ['code', 'error', 'error_code', 'error_description']) url.searchParams.delete(param);
  history.replaceState(null, '', url);
  if (!authReady || !liveUserId) {
    go('login');
    toast(t('메일을 요청한 브라우저에서 로그인 링크를 다시 열어 주세요.', 'メールを送信したブラウザーでログインリンクを開き直してください。'));
    return;
  }

  try {
    const pending = JSON.parse(localStorage.getItem(loginReturnKey) || 'null');
    localStorage.removeItem(loginReturnKey);
    if (loginDestinations.has(pending?.destination)) state.afterLogin = pending.destination;
    if (data.some(experience => experience.id === pending?.experienceId)) state.selected = pending.experienceId;
    if (state.afterLogin === 'experienceApply') setBookingDraft(state.selected, pending?.booking);
  } catch {}
  if (state.profile) finishProfile();
  else go('profile');
}

function replaceRoute(next) {
  route = next;
  history.replaceState(null, '', `#${next}`);
}

function accountView() {
  if (!live || !accountViews.has(route)) return null;
  if (!authReady) {
    return `<section class="screen narrow">${backButton()}<div class="panel" role="status">${authError ? t('계정 정보를 불러오지 못했어요.', 'アカウント情報を読み込めませんでした。') : t('계정 정보를 확인하고 있어요.', 'アカウント情報を確認しています。')}</div>${authError ? `<button class="secondary" data-action="retryAccount">${t('다시 시도', '再試行')}</button>` : ''}</section>`;
  }
  if (!liveUserId) {
    state.afterLogin = route === 'applicationDone' ? 'applications' : route;
    replaceRoute('login');
  }
  if (route === 'applications' && !applicationRows && !applicationError && !loadingApplications) {
    void readApplications();
  }
  return null;
}

async function readApplications() {
  const revision = ++applicationRevision;
  const userId = liveUserId;
  loadingApplications = true;
  try {
    const client = await getSupabase();
    const { data: rows, error } = await client.from('experience_applications')
      .select('id,experience_id,requested_date,requested_time,people,status,slot_id,meeting_place,meeting_place_ja')
      .eq('user_id', userId).order('created_at', { ascending: false }).order('id', { ascending: false });
    if (error) throw error;
    if (revision !== applicationRevision) return;
    applicationRows = rows.map(row => ({
      id: row.id,
      experienceId: row.experience_id,
      date: row.requested_date,
      time: row.requested_time,
      people: row.people,
      status: row.status,
      slotId: row.slot_id,
      place: row.meeting_place,
      placeJa: row.meeting_place_ja,
    }));
  } catch {
    if (revision !== applicationRevision) return;
    applicationError = true;
  } finally {
    if (revision === applicationRevision) {
      loadingApplications = false;
      if (route === 'applications') render();
    }
  }
}

async function sendLiveCode(email) {
  const destination = state.afterLogin;
  const experienceId = state.selected;
  const booking = destination === 'experienceApply' && bookingDraft
    ? { month: bookingDraft.month, date: bookingDraft.date, slotId: bookingDraft.slotId, people: bookingDraft.people }
    : undefined;
  const client = await getSupabase();
  const emailRedirectTo = new URL('.', location.href).href;
  const { error } = await client.auth.signInWithOtp({ email, options: { emailRedirectTo } });
  if (error) throw error;
  try {
    localStorage.setItem(loginReturnKey, JSON.stringify({ destination, experienceId, booking }));
  } catch {}
  state.email = email;
  state.resendAt = Date.now() + 60000;
}

async function resendLiveCode(button) {
  if (!state.email) { go('login'); return; }
  if (Date.now() < state.resendAt) { toast(t('잠시 후 다시 요청해 주세요.', 'しばらくしてから再送してください。')); return; }
  button.disabled = true;
  try {
    await sendLiveCode(state.email);
    toast(t('새 인증 메일을 보냈어요.', '新しい認証メールを送信しました。'));
  } catch {
    toast(t('인증 메일을 보내지 못했어요. 잠시 후 다시 시도해 주세요.', '認証メールを送信できませんでした。しばらくしてから再試行してください。'));
  } finally {
    button.disabled = false;
  }
}

function finishProfile() {
  profileStep = 0;
  const destination = state.afterLogin || 'discover';
  state.afterLogin = null;
  go(destination === 'profile' ? 'my' : destination);
}

async function submitLiveForm(form, values) {
  const submit = form.querySelector('button:not([type]), button[type="submit"]');
  if (submit?.disabled) return;
  if (submit) submit.disabled = true;
  let failure = t('처리하지 못했어요. 잠시 후 다시 시도해 주세요.', '処理できませんでした。しばらくしてから再試行してください。');
  try {
    if (form.id === 'loginForm') {
      failure = t('인증 메일을 보내지 못했어요. 이메일을 확인하고 잠시 후 다시 시도해 주세요.', '認証メールを送信できませんでした。アドレスを確認して再試行してください。');
      await sendLiveCode(values.get('email').trim());
      if (route === 'login') go('verify');
      return;
    }
    if (form.id === 'verifyForm') {
      if (!state.email) { go('login'); return; }
      failure = t('코드가 일치하지 않거나 만료됐어요. 다시 확인해 주세요.', 'コードが一致しないか、期限切れです。もう一度ご確認ください。');
      const client = await getSupabase();
      const { data: { user }, error } = await client.auth.verifyOtp({ email: state.email, token: values.get('code'), type: 'email' });
      if (error) throw error;
      try { localStorage.removeItem(loginReturnKey); } catch {}
      const ready = await loadAccount(client, user);
      if (route === 'verify') {
        const destination = state.afterLogin || 'discover';
        if (ready && state.profile) state.afterLogin = null;
        go(ready && state.profile ? destination : 'profile');
      }
      return;
    }

    if (!authReady || !liveUserId) { render(); return; }
    if (form.id === 'profileForm') {
      if (profileStep === 0) {
        const nickname = values.get('nickname').trim();
        if (!nickname) { toast(t('이름을 입력해 주세요.', '名前を入力してください。')); return; }
        state.nickname = nickname;
      } else if (profileStep === 1) {
        state.language = values.get('language');
      } else {
        const userId = liveUserId;
        const interest = values.get('interest');
        const client = await getSupabase();
        const { error } = await client.from('profiles').upsert({
          user_id: userId, nickname: state.nickname, language: state.language, interest,
          adult_confirmed: values.has('adult'),
        });
        if (error) throw error;
        if (userId !== liveUserId) return;
        Object.assign(state, { profile: true, interest });
        if (route === 'profile') finishProfile();
        return;
      }
      profileStep++;
      render();
    }
  } catch {
    if (form.isConnected) toast(failure);
  } finally {
    if (submit) submit.disabled = false;
  }
}

async function signOutLive() {
  try {
    const client = await getSupabase();
    const { error } = await client.auth.signOut({ scope: 'local' });
    if (error) throw error;
    await loadAccount(client, null);
    state.email = '';
    state.afterLogin = null;
    go('login');
  } catch {
    toast('로그아웃하지 못했어요. 다시 시도해 주세요.');
  }
}

const views={experienceApply,applicationDone,applications,paymentDemo,feedDetail,chatInfo,questionWrite,chats,community,login,verify,discover,detail,profile,chat,guide,memory,saved,my,safety};
let renderedRoute;
function render() {
  if (!Object.hasOwn(views, route)) route = 'discover';
  if (route === 'paymentDemo' && !currentPaymentBooking()) replaceRoute('applications');
  if (renderedRoute === 'applications' && route !== 'applications') resetApplicationList();
  const keepCalendarPosition = renderedRoute === route && route === 'experienceApply';
  const focused = keepCalendarPosition ? document.activeElement?.id : null;
  const scrollTop = keepCalendarPosition ? $('.shell')?.scrollTop : 0;
  const content = accountView() ?? views[route]();
  renderedRoute = route;
  document.documentElement.lang = state.lang;
  document.title = 'Seoul First Step';
  $('#app').innerHTML = shell(content, ['my', 'applications', 'applicationDone', 'paymentDemo', 'saved'].includes(route) ? 'my'
    : ['chats', 'chat', 'chatInfo'].includes(route) ? 'chats'
    : ['community', 'questionWrite', 'feedDetail'].includes(route) ? 'community' : 'discover');
  if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
  if (scrollTop) $('.shell').scrollTop = scrollTop;
  $('#app').classList.toggle('in-conversation', route === 'chat' && (selectedChat !== 'current' || canChat()));
  if (route === 'chat') {
    const log = $('.conversation-log');
    if (log) log.scrollTop = log.scrollHeight;
  }
  if (route === 'community' && communityTab === 'questions') $('#app').insertAdjacentHTML('beforeend', '<button class="question-fab" data-go="questionWrite" aria-label="질문 작성">+</button>');
  save();
}
function resetApprovals(){state.mine=false;state.other=false;state.version++}
function finalCheck(){if(state.mine&&state.other){state.status='confirmed';go('confirmed')}else{state.status='confirming';render()}}
function collectPlan(form){for(const key of ['date','tripStart','tripEnd','time','area','people','language','budget','place','requestMessage'])if(form.has(key))state[key]=form.get(key)}
function validTrip(form){const start=form.get('tripStart'),end=form.get('tripEnd'),meet=form.get('date');if(start&&end&&start>end){toast(t('여행 종료일은 시작일 이후로 선택해 주세요.','旅行終了日は開始日以降にしてください。'));return false}if(start&&end&&meet&&(meet<start||meet>end)){toast(t('만남 날짜는 여행 기간 안에서 선택해 주세요.','待ち合わせ日は旅行期間内で選択してください。'));return false}return true}
function preview(r){state.selected='pc';state.activity='pc';emptyMode=false;if(['chat','confirmation','confirmed','complete'].includes(r)){state.profile=true;state.status=r==='chat'?'chat':r==='confirmation'?'confirming':'confirmed';state.mine=false;state.other=false;if(['confirmed','complete'].includes(r))state.mine=state.other=true}go(r)}
document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;if(b.dataset.bookingAction){bookingAction(b,e.detail>0);return}if(b.dataset.feed!==undefined){state.selectedFeed=Number(b.dataset.feed);go('feedDetail');return}if(b.dataset.chatRoom){selectedChat=b.dataset.chatRoom;go('chat');return}if(b.dataset.go){if(b.dataset.go==='chat'&&route!=='chatInfo')selectedChat='current';go(b.dataset.go);return}if(b.dataset.item){state.selected=b.dataset.item;go('detail');return}if(b.dataset.save){const id=b.dataset.save;state.saved=state.saved.includes(id)?state.saved.filter(x=>x!==id):[...state.saved,id];save();render();toast(t('저장 목록을 업데이트했어요.','保存リストを更新しました。'));return}if(b.dataset.lang){state.lang=b.dataset.lang;render();return}if(b.dataset.category){state.category=b.dataset.category;render();return}if(b.dataset.tab){togetherTab=b.dataset.tab;render();return}if(b.dataset.manageTab){manageTab=b.dataset.manageTab;render();return}if(b.dataset.communityTab){communityTab=b.dataset.communityTab;render();return}if(b.dataset.rating){state.review=$('[name=review]')?.value||'';state.again=$('[name=again]')?.checked||false;state.rating=Number(b.dataset.rating);document.querySelectorAll('[data-rating]').forEach(x=>{x.classList.toggle('on',Number(x.dataset.rating)<=state.rating);x.setAttribute('aria-pressed',String(Number(x.dataset.rating)===state.rating))});save();return}if(b.dataset.preview){preview(b.dataset.preview);return}switch(b.dataset.action){case'carouselPrev':case'carouselNext':{const rail=$('.home-carousel');if(rail){const card=rail.querySelector('.home-experience');rail.scrollBy({left:(card.getBoundingClientRect().width+12)*(b.dataset.action==='carouselNext'?1:-1),behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}}break;case'openCommunityFeed':communityTab='feed';go('community');break;case'newProject':state.afterLogin='project';go(state.authenticated?(state.profile?'project':'profile'):'login');break;case'publishProject':publishProject();break;case'closeProject':state.status='cancelled';go('projectManage');break;case'retryAccount':void restoreAccount();break;case'resend':if(live){void resendLiveCode(b);break}if(Date.now()<state.resendAt){toast('잠시 후 다시 요청해 주세요.');return}state.codeExpiry=Date.now()+300000;state.resendAt=Date.now()+30000;toast('새 데모 코드: 123456 · 5분 유효');break;case'logout':if(live){void signOutLive();break}state.authenticated=false;go('login');break;case'back':back();break;case'toggleLang':state.lang=state.lang==='ko'?'ja':'ko';render();break;case'join':setBookingDraft(state.selected);go('experienceApply');break;case'toggleEmpty':emptyMode=!emptyMode;render();break;case'approve':state.status='chat';state.mine=state.other=false;state.messages=[];go('together');break;case'decline':state.status='declined';go('pending');break;case'expire':state.status='expired';go('pending');break;case'declineIncoming':state.status='recruiting';go('pending');toast(t('신청을 거절했어요. 모집은 계속됩니다.','申請を辞退しました。募集は続きます。'));break;case'translation':translation=!translation;render();break;case'toConfirm':if(state.status==='confirmed'){go('confirmed')}else{state.status='confirming';go('confirmation')}break;case'otherConfirm':state.other=true;finalCheck();break;case'cancel':state.status='cancelled';state.mine=state.other=false;go('pending');break;case'retry':state.status='none';state.mine=state.other=false;emptyMode=false;go('settings');break;case'switchRole':state.role=state.role==='jp'?'kr':'jp';state.nickname=state.role==='jp'?'Mio':'서연';render();toast(t('참여자 관점을 전환했어요.','参加者の視点を切り替えました。'));break;case'reset':state=fresh();historyStack=[];emptyMode=false;go('discover');toast(t('데모 기록을 초기화했어요.','デモ記録をリセットしました。'));break}});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;if(!f.checkValidity())return;if(f.id==='bookingForm'){void submitBooking();return}const values=new FormData(f);if(live&&liveForms.has(f.id)){void submitLiveForm(f,values);return}switch(f.id){case'questionForm':if(!values.get('title').trim()||!values.get('body').trim()){toast('제목과 내용을 입력해 주세요.');return}state.questions.unshift({title:values.get('title').trim(),body:values.get('body').trim()});communityTab='questions';go('community');break;case'projectForm':if(!validTrip(values))return;state.projectDraft=Object.fromEntries(values);go('projectReview');break;case'loginForm':state.email=values.get('email').trim();state.codeExpiry=Date.now()+300000;state.resendAt=Date.now()+30000;go('verify');break;case'verifyForm':if(Date.now()>state.codeExpiry){toast('코드가 만료됐어요. 다시 받아주세요.');return}if(values.get('code')!=='123456'){toast('인증 코드가 일치하지 않아요.');return}state.authenticated=true;go(state.profile?(state.afterLogin||'discover'):'profile');break;case'profileForm':if(profileStep===0){state.nickname=values.get('nickname').trim()||'Mio';profileStep=1;render()}else if(profileStep===1){state.language=values.get('language');profileStep=2;render()}else{state.interest=values.get('interest');state.profile=true;profileStep=0;const destination=state.afterLogin||'discover';state.afterLogin=null;go(destination)}break;case'settingsForm':if(!validTrip(values))return;collectPlan(values);state.place=state.area==='홍대 · 연남'?'홍대입구역 3번 출구 앞':state.area==='망원 · 합정'?'망원역 2번 출구 앞':state.area==='동대문'?'동대문역 9번 출구 앞':'잠실종합운동장역 5번 출구 앞';emptyMode=false;go('list');break;case'createForm':if(!validTrip(values))return;collectPlan(values);state.activity=state.selected;state.status='recruiting';state.ownRecruit=true;state.mine=state.other=false;go('pending');break;case'editForm':if(!validTrip(values))return;collectPlan(values);resetApprovals();state.status='confirming';go('confirmation');toast(t('조건이 변경되어 양쪽 확인을 초기화했어요.','条件変更により双方の確認をリセットしました。'));break;case'requestForm':state.activity=state.selected;state.requestMessage=values.get('requestMessage');state.status='waiting';state.ownRecruit=false;go('pending');break;case'chatForm':{const message=values.get('message').trim();if(!message)return;if(selectedChat==='current'){if(!canChat())return;state.messages.push(message)}else{state.sampleMessages ||= {};state.sampleMessages[selectedChat] ||= [];state.sampleMessages[selectedChat].push(message)}render();document.querySelector('.conversation-compose input')?.focus();break;}case'confirmForm':state.mine=true;finalCheck();break;case'completeForm':if(!state.rating){toast(t('만족도를 선택해 주세요.','満足度を選んでください。'));return}state.review=values.get('review');state.again=values.has('again');state.record={review:state.review,rating:state.rating,date:state.date,activity:state.selected};state.status='complete';go('memory');break;case'reportForm':state.status='reported';state.blocked=values.has('block');state.mine=state.other=false;go('pending');toast(t('데모 신고 완료 · 실제 접수는 되지 않습니다.','デモ通報完了 · 実際の受付ではありません。'));break}});
window.addEventListener('hashchange',()=>{const r=location.hash.slice(1)||'discover';if(r!==route){route=r;render();window.scrollTo(0,0)}});
document.addEventListener('change', event => {
  if (event.target.id !== 'booking-people' || route !== 'experienceApply') return;
  bookingDraft.people = Number(event.target.value);
  keepAvailableSelection(bookingDraft);
  render();
});

function login() {
  return `<section class="screen narrow">${backButton()}
    <h1>${t('이메일로 시작하기', 'メールアドレスで始める')}</h1>
    <p class="notice">${live ? t('처음이라면 이메일 인증 후 프로필을 만들어요.', '初めての方はメール認証後にプロフィールを作成します。') : t('데모 인증 코드는 123456입니다.', 'デモ認証コードは123456です。')}</p>
    <form id="loginForm"><label class="field"><span>${t('이메일', 'メールアドレス')}</span>
      <input type="email" name="email" autocomplete="email" required value="${esc(state.email || '')}" placeholder="name@example.com"></label>
      <button class="primary wide">${live ? t('인증 메일 받기', '認証メールを受け取る') : t('인증 코드 받기', '認証コードを受け取る')}</button></form>
    <button class="inline-link" data-go="discover">${t('먼저 둘러보기', '先に体験を探す')}</button></section>`;
}

function verify() {
  return `<section class="screen narrow">${backButton()}
    <h1>${live ? t('인증 메일을 확인해 주세요', '認証メールを確認してください') : t('인증 코드 입력', '認証コードを入力')}</h1>
    <p>${esc(state.email || '')}</p>
    <p class="notice">${live ? t('이 브라우저에서 메일의 로그인 링크를 열어 주세요. 인증 코드를 받았다면 아래에 입력할 수 있어요.', 'このブラウザーでメール内のログインリンクを開いてください。認証コードを受け取った場合は下に入力できます。') : t('데모 코드 123456 · 5분 유효', 'デモコード 123456 · 有効期限5分')}</p>
    <form id="verifyForm"><label class="field"><span>${t('이메일 인증 코드', 'メール認証コード')}</span>
      <input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="${live ? '[0-9]{6,10}' : '[0-9]{6}'}" maxlength="${live ? '10' : '6'}" required${live ? '' : ' placeholder="123456"'}></label>
      <button class="primary wide">${t('확인하고 계속하기', '確認して続行')}</button></form>
    <div class="actions"><button class="secondary" data-action="resend">${t('다시 받기', '再送する')}</button>
      <button class="secondary" data-go="login">${t('이메일 수정', 'アドレスを変更')}</button></div></section>`;
}

function project(){const d=state.projectDraft||state;return `<section class="screen narrow">${backButton()}${intro('CREATE · MY PLAN','약속 만들기','내가 하고 싶은 서울의 일상을 함께할 사람에게 제안해요.')}<form id="projectForm">${field('약속 제목','title','text',d.title||'','required maxlength="60" placeholder="예: 망원시장에서 서로 추천하는 간식 먹기"')}<label class="field"><span>함께 할 활동</span><textarea name="description" required maxlength="1000" placeholder="무엇을 하고, 어떤 이야기를 나누고 싶은가요?">${esc(d.description||'')}</textarea></label><div class="row">${field('여행·참여 가능 시작일','tripStart','date',d.tripStart,'required')}${field('여행·참여 가능 종료일','tripEnd','date',d.tripEnd,'required')}${field('만날 날짜','date','date',d.date,'required')}${field('만날 시간','time','time',d.time,'required')}</div>${field('지역','area','text',d.area,'required maxlength="40"')}${field('공개 만남 장소','place','text',d.place,'required maxlength="100"')}${select('총 참여 인원 (나 포함)','people',['1:1','3–4인 소규모'],d.people)}${select('대화 언어','language',['한국어 + 日本語','한국어 중심','日本語 중심'],d.language)}${field('1인 예상 활동비 상한 (원)','budget','number',d.budget,'required min="0" max="200000" step="1000"')}<label class="check"><input type="checkbox" required><span>공개된 장소에서 만나며, 실제 활동비는 각자 부담하고 공동 비용은 미리 합의합니다.</span></label><button class="primary wide">약속 미리보기</button></form><p class="notice">이 데모는 한 번에 하나의 약속을 진행할 수 있어요. 작성 내용은 이 브라우저에 저장됩니다.</p></section>`}
function projectSummary(d){return `<div class="panel"><div class="wire-media" style="height:120px"><span>활동 이미지 영역</span></div><h2 style="margin-top:16px">${esc(d.title||'내가 만드는 약속')}</h2><p class="review-body" style="margin-top:12px">${esc(d.description||'함께할 활동 소개')}</p>${[['가능 기간',d.tripStart+' – '+d.tripEnd],['약속 일정',d.date+' · '+d.time],['지역',d.area],['공개 장소',d.place],['인원 · 언어',d.people+' · '+d.language],['각자 부담',Number(d.budget||0).toLocaleString()+'원 이내']].map(([k,v])=>`<div class="plan-row"><span>${k}</span><strong>${esc(v)}</strong></div>`).join('')}</div>`}
function projectReview(){const d=state.projectDraft||state;return `<section class="screen narrow">${backButton()}${intro('CREATE · PREVIEW','이 약속으로 모집할까요?','다른 사람에게 보이는 내용을 확인해 주세요.')}${projectSummary(d)}<div class="actions"><button class="secondary" data-go="project">내용 수정</button><button class="primary" data-action="publishProject">모집 시작하기</button></div><div class="notice">시연용 등록이며 실제 사용자에게 공개되지는 않습니다.</div></section>`}
function publishProject(){if(!state.authenticated||!state.profile){state.afterLogin='projectReview';go(state.authenticated?'profile':'login');return}if(!state.projectDraft){go('project');return}if(['waiting','recruiting','chat','confirming','confirmed','active'].includes(state.status)){toast('진행 중인 약속을 완료하거나 종료한 뒤 등록해 주세요.');go('together');return}const d=state.projectDraft;for(const k of ['tripStart','tripEnd','date','time','area','place','people','language','budget'])state[k]=d[k];const a={...data[0],id:'custom',title:[d.title,d.title],desc:[d.description,d.description],area:d.area,cost:'₩'+Number(d.budget).toLocaleString(),type:'MY LOCAL PLAN',guide:['약속 장소와 일정을 서로 확인해요.','합의한 활동과 예산으로 함께 즐겨요.','공동 비용은 미리 합의하고 각자 비용을 계산해요.'],jpguide:['待ち合わせ場所と日時を確認します。','合意した活動と予算で楽しみます。','共通費用は事前に相談します。']};state.customActivity=a;const i=data.findIndex(x=>x.id==='custom');if(i<0)data.push(a);else data[i]=a;state.activity=state.selected='custom';state.requestMessage=d.description;state.status='recruiting';state.ownRecruit=true;state.mine=state.other=false;state.afterLogin=null;go('projectManage')}
function projectManage(){return `<section class="screen narrow">${intro('MY PLAN · MANAGE','내가 만든 약속',state.status==='cancelled'?'모집이 종료되었어요.':'신청을 확인하고 함께할 사람을 결정해요.')}${statusBadge()}${projectSummary(state.projectDraft||state)}${state.status==='recruiting'?`<div class="actions"><button class="primary" data-go="incoming">받은 신청 보기 (데모)</button><button class="secondary" data-action="closeProject">모집 종료</button></div>`:''}<button class="secondary wide" data-go="applications">함께하기로 이동</button></section>`}

function discover(){const list=data.filter(x=>x.id!=='custom'&&(state.category==='all'||x.category===state.category));return `<section class="screen"><div class="screen-title-row"><h1>${t('서울에서 함께','ソウルで一緒に')}</h1></div><p class="muted" style="margin:12px 0 20px">${t('하고 싶은 경험을 고르고, 함께할 사람을 만나요.','体験を選んで、一緒に楽しむ仲間に出会おう。')}</p><div class="section-title"><h2>${t('서울에 이런 경험도 있어요','ソウルには、こんな体験も。')}</h2></div><div class="chips">${[['all','전체','すべて'],['food','먹기','食べる'],['play','놀기','遊ぶ'],['make','만들기','作る']].map(([id,k,j])=>`<button class="chip ${state.category===id?'active':''}" data-category="${id}" aria-pressed="${state.category===id}">${t(k,j)}</button>`).join('')}</div><div class="home-carousel" tabindex="0" role="region" aria-label="옆으로 넘겨보는 서울 경험">${list.map(homeCard).join('')}</div><div class="carousel-controls"><span class="small muted">${t('옆으로 넘겨서 발견해요','横にスワイプして見つけよう')}</span><div><button class="secondary" data-action="carouselPrev" aria-label="이전 경험">${t('이전','前へ')}</button><button class="secondary" data-action="carouselNext" aria-label="다음 경험">${t('다음','次へ')}</button></div></div><section class="home-personal"><div class="section-title"><h2>인기 피드</h2><button class="inline-link" data-action="openCommunityFeed">모두 보기</button></div><p class="small muted">함께 놀았던 순간을 둘러보세요.</p>${outingPosts().slice(0,8).map(outingCard).join('')}</section><div class="notice">${t('첫 만남은 공개 장소에서. 시간·장소·비용은 서로 확인하고 약속해요.','最初の出会いは公共の場所で。時間・場所・費用は双方で確認。')}</div></section>`}
function outingPosts(){const posts=[{"name": "Sora", "activity": "망원시장 간식 산책", "date": "2026-11-22", "body": "서로 좋아하는 간식을 추천하며 시장 골목을 걸었어요.", "tag": "함께한 피드 예시"}, {"name": "Mina", "activity": "동대문 키링 만들기", "date": "2026-11-21", "body": "좋아하는 색을 모아 서로에게 작은 선물을 만들었어요.", "tag": "함께한 피드 예시"}, {"name": "Yuki", "activity": "한강의 느긋한 오후", "date": "2026-11-20", "body": "간식과 음악을 나누다 보니 해 질 시간이 됐어요.", "tag": "함께한 피드 예시"}, {"name": "준", "activity": "성수 도자기 공방", "date": "2026-11-19", "body": "삐뚤빼뚤한 컵도 직접 만드니 더 마음에 들어요.", "tag": "함께한 피드 예시"}, {"name": "Hana", "activity": "서촌 독립서점 산책", "date": "2026-11-18", "body": "서로에게 어울리는 책을 한 권씩 골라봤어요.", "tag": "함께한 피드 예시"}, {"name": "지수", "activity": "연남동 사진 산책", "date": "2026-11-17", "body": "같은 골목을 전혀 다르게 찍어서 재미있었어요.", "tag": "함께한 피드 예시"}, {"name": "Ren", "activity": "동네 빵집 탐방", "date": "2026-11-16", "body": "소금빵과 단팥빵 중 최애를 고르기가 어려웠어요.", "tag": "함께한 피드 예시"}, {"name": "수빈", "activity": "처음 가 본 야구장", "date": "2026-11-15", "body": "응원가를 같이 부르며 같은 팀의 팬이 됐어요.", "tag": "함께한 피드 예시"}];return state.record?[{name:esc(state.nickname||'Mio'),activity:title(data.find(x=>x.id===state.record.activity)||item()),date:state.record.date,body:esc(state.record.review||'함께 나눈 순간을 기록했어요.'),tag:'나의 기록'},...posts]:posts}
function outingCard(post,index){return `<article class="panel outing-card"><a class="feed-open" href="#feedDetail" data-feed="${index}" aria-label="${post.activity} 게시물 읽기"><div class="wire-media outing-image"><span>함께한 순간 이미지</span></div><div class="section-title"><strong>${post.name}</strong><small class="muted">${post.date} · ${post.tag}</small></div><h3>${post.activity}</h3><p>${post.body}</p><div class="small muted" style="margin-top:10px">${icon('together')} 함께 놀았던 하루</div></a></article>`}
function community(){const questions=[...state.questions.map(x=>({title:esc(x.title),body:esc(x.body),label:'내 질문'})),{title:'한국에서 친구를 처음 만날 때 보통 어디서 만나요?',body:'처음이라 공개 장소를 찾고 있어요. 추천하는 만남 장소가 있나요?',label:'여행 준비 질문'},{title:'PC방에서 외국 카드로 음식 주문이 되나요?',body:'매장에서 미리 확인하면 좋은 점도 궁금해요.',label:'경험 질문'}];return `<section class="screen">${intro('COMMUNITY','서로의 경험을 나눠요','질문을 올리거나, 함께 놀았던 순간을 둘러보세요.')}<div class="tab-line">${[['feed','피드'],['questions','질문']].map(([id,label])=>`<button data-community-tab="${id}" class="${communityTab===id?'active':''}">${label}</button>`).join('')}</div>${communityTab==='feed'?`<div class="section-title"><h2>같이 놀았던 피드</h2><span class="small muted">함께한 경험 예시</span></div>${outingPosts().map(outingCard).join('')}`:`<div class="section-title"><h2>최근 질문</h2></div>${questions.map(q=>`<article class="panel question-card"><span class="small muted">${q.label}</span><h3 style="margin-top:8px">${q.title}</h3><p style="margin-top:8px">${q.body}</p><div class="small muted" style="margin-top:12px">답변 0 · 질문 예시</div></article>`).join('')}`}</section>`}
function communityDetail(){return `<section class="screen narrow">${backButton()}${intro('COMMUNITY · SAMPLE','망원시장 간식 산책','사용자가 직접 제안하는 약속의 예시입니다.')}<div class="panel"><div class="wire-media" style="height:140px">활동 이미지 영역</div><p>좋아하는 간식을 하나씩 골라 함께 맛보며 한국과 일본의 길거리 음식을 이야기해요.</p><div class="plan-row"><span>일정</span><strong>2026-11-28 · 14:00</strong></div><div class="plan-row"><span>공개 장소</span><strong>망원역 2번 출구 앞</strong></div><div class="plan-row"><span>인원·활동비</span><strong>2명 · 각자 15,000원 이내</strong></div></div><div class="notice">시연 예시입니다. 실제 신청을 받는 모집이 아닙니다.</div><button class="primary wide" data-action="newProject">비슷한 약속 직접 만들기</button></section>`}

function homeCard(x){return `<article class="home-experience"><button class="home-card-open" data-item="${x.id}"><div class="wire-media home-image" role="img" aria-label="${esc(title(x))} 이미지 영역"><svg class="motif-art" aria-hidden="true"><use href="assets/motifs.svg#${x.id==='pc'?'spark':x.id==='meal'?'flower':x.id==='key'?'heart':'sticker-cat'}"/></svg><span class="image-caption">SEOUL / ${x.type}</span></div><div class="home-card-copy"><span class="small muted">${t(x.category==='food'?'먹기':x.category==='make'?'만들기':'놀기',x.category==='food'?'食べる':x.category==='make'?'作る':'遊ぶ')}</span><h2>${title(x)}</h2><p>${desc(x)}</p><div class="card-meta">${x.area} · ${x.cost}</div></div></button>${saveButton(x.id)}</article>`}

function questionWrite(){return `<section class="screen narrow question-write"><button class="back" data-go="community">${icon("back")} 질문 목록</button>${intro("COMMUNITY", "질문 작성", "서울에서 궁금했던 것을 물어보세요.")}<form id="questionForm" class="panel"><label class="field"><span>질문 제목</span><input name="title" maxlength="80" required placeholder="예: 처음 만날 때 어디서 만나나요?"></label><label class="field"><span>질문 내용</span><textarea name="body" maxlength="400" required placeholder="궁금한 내용을 적어주세요"></textarea></label><button class="primary wide" type="submit">질문 올리기</button></form></section>`}

function feedDetail(){const post=outingPosts()[state.selectedFeed||0];if(!post)return community();return `<article class="screen feed-detail">${backButton()}<p class="eyebrow">함께 놀았던 순간</p><h1>${post.activity}</h1><p class="muted">${post.name} · ${post.date}</p><div class="wire-media feed-cover" role="img" aria-label="게시물 대표 이미지 영역">함께한 순간 이미지</div><div class="feed-prose"><p>${post.body}</p><h2>함께 발견한 것들</h2><p>처음에는 서로의 취향을 물어보며 천천히 시작했어요. 좋아하는 것 하나씩을 추천하다 보니 자연스럽게 이야기가 이어졌어요.</p><h2>다음에 함께한다면</h2><p>서두르지 않고 둘러볼 시간을 넉넉하게 잡으면 좋겠어요. 만날 장소와 각자 사용할 예산도 미리 나눠 보세요.</p></div><button class="secondary" data-go="community">피드 목록 보기</button></article>`}

function setBookingDraft(experienceId, restored = {}) {
  const current = monthOf(seoulDay());
  const month = /^\d{4}-(0[1-9]|1[0-2])-01$/.test(restored?.month) && restored.month >= current ? restored.month : current;
  const date = typeof restored?.date === 'string' && monthOf(restored.date) === month ? restored.date : '';
  bookingDraft = { experienceId, month, date, people: restored?.people === 2 ? 2 : 1,
    slotId: date && typeof restored.slotId === 'string' ? restored.slotId : '', slots: null, error: false };
}

function keepAvailableSelection(draft) {
  if (!draft.slots.some(slot => slotDay(slot) === draft.date)) draft.date = '';
  if (!draft.slots.some(slot => slot.id === draft.slotId && slotDay(slot) === draft.date && slot.remaining >= draft.people)) draft.slotId = '';
}

async function readBookingSlots(draft) {
  draft.loading = true;
  try {
    const client = await getSupabase();
    const { data: slots, error } = await client.rpc('list_experience_slots', {
      p_experience_id: draft.experienceId, p_from: draft.month, p_to: monthOffset(draft.month, 1),
    });
    if (error) throw error;
    draft.slots = slots;
    keepAvailableSelection(draft);
  } catch {
    draft.error = true;
  } finally {
    draft.loading = false;
    if (bookingDraft === draft && route === 'experienceApply') render();
  }
}

function experienceApply() {
  const experience = item();
  if (bookingDraft?.experienceId !== experience.id) setBookingDraft(experience.id);
  if (!live) {
    bookingDraft.slots = demoSlots(experience.id, bookingDraft.month, state.applications ?? []);
    keepAvailableSelection(bookingDraft);
  } else if (!bookingDraft.slots && !bookingDraft.error && !bookingDraft.loading) {
    void readBookingSlots(bookingDraft);
  }
  const accountStep = !state.authenticated ? 'login' : !state.profile ? 'profile' : 'book';
  return `<section class="screen narrow booking-screen">${backButton()}
    <h1>${t('예약 가능한 일정', '予約できる日程')}</h1>
    <p class="booking-context"><strong>${title(experience)}</strong><br>${t('서울 시간 기준', 'ソウル時間')}</p>
    ${bookingCalendar(bookingDraft, state.lang, accountStep, bookingSending)}</section>`;
}

async function submitBooking() {
  if (bookingSending || route !== 'experienceApply') return;
  const draft = bookingDraft;
  const slot = draft?.slots?.find(candidate => candidate.id === draft.slotId && candidate.remaining >= draft.people);
  if (!slot) return;
  if (live && !authReady) {
    if (authError) void restoreAccount();
    toast(t('계정 정보를 확인하는 중이에요. 잠시 후 다시 시도해 주세요.', 'アカウント情報を確認しています。しばらくしてから再試行してください。'));
    return;
  }
  if (!state.authenticated || (live && !liveUserId) || !state.profile) {
    state.afterLogin = 'experienceApply';
    go(state.authenticated ? 'profile' : 'login');
    return;
  }

  if (!live) {
    state.applications ??= [];
    if (state.applications.some(row => row.slotId === slot.id && ['pending', 'confirmed'].includes(row.status))) {
      toast(t('이미 같은 일정에 신청했어요.', '同じ日程に申し込み済みです。'));
      return;
    }
    state.applications.unshift({ id: `demo-booking-${state.applications.length + 1}`, experienceId: draft.experienceId,
      date: slotDay(slot), time: slot.starts_at.slice(11, 19), people: draft.people, status: 'pending',
      slotId: slot.id, place: slot.meeting_place, placeJa: slot.meeting_place_ja });
    go('applicationDone');
    return;
  }

  const userId = liveUserId;
  bookingSending = true;
  render();
  try {
    const client = await getSupabase();
    const { error } = await client.rpc('book_experience_slot', { p_slot_id: slot.id, p_people: draft.people });
    if (error) throw error;
    if (userId !== liveUserId) return;
    resetApplicationList();
    if (route === 'experienceApply' && bookingDraft === draft) go('applicationDone');
  } catch (error) {
    if (route !== 'experienceApply' || bookingDraft !== draft || userId !== liveUserId) return;
    let message = t('신청하지 못했어요. 잠시 후 다시 시도해 주세요.', '申し込めませんでした。しばらくしてから再試行してください。');
    if (error.code === '23505') message = t('이미 같은 일정에 신청했어요.', '同じ日程に申し込み済みです。');
    if (error.message === 'SLOT_UNAVAILABLE') {
      draft.slots = null;
      draft.slotId = '';
      message = t('이 시간은 마감됐어요. 다른 시간을 선택해 주세요.', 'この時間は受付を終了しました。別の時間を選んでください。');
    }
    toast(message);
  } finally {
    bookingSending = false;
    if (route === 'experienceApply') render();
  }
}

function applicationDone() {
  return `<section class="screen narrow booking-screen"><h1>${t('예약 신청을 접수했어요', '予約を受け付けました')}</h1>
    <p class="booking-feedback">${t('운영자가 일정을 확인한 뒤 확정해요. 신청·예약 내역에서 확인해 주세요.', '運営が日程を確認して予約を確定します。申請・予約履歴をご確認ください。')}</p>
    <button class="primary wide" data-go="applications">${t('신청·예약 내역 보기', '申請・予約履歴を見る')}</button></section>`;
}

function bookingRow(id) {
  return (live ? applicationRows : state.applications)?.find(row => row.id === id);
}

function currentPaymentBooking() {
  if (!boardPreview || !paymentBookingId) return null;
  const row = bookingRow(paymentBookingId);
  return row?.slotId && row.status === 'confirmed' ? row : null;
}

function paymentDemo() {
  const booking = currentPaymentBooking();
  const experience = data.find(experience => experience.id === booking.experienceId);
  return paymentPreview(booking, experience ? title(experience) : t('체험', '体験'), state.lang, paymentComplete);
}

async function cancelBooking(row) {
  if (cancellingBooking || !row.slotId || !['pending', 'confirmed'].includes(row.status) || bookingHasStarted(row)) return;
  if (!window.confirm(t('이 예약을 취소할까요?', 'この予約をキャンセルしますか？'))) return;
  if (!live) {
    row.status = 'cancelled';
    render();
    return;
  }
  const userId = liveUserId;
  cancellingBooking = row.id;
  render();
  try {
    const client = await getSupabase();
    const { error } = await client.rpc('cancel_experience_booking', { p_application_id: row.id });
    if (error) throw error;
    if (userId === liveUserId) resetApplicationList();
  } catch {
    if (userId === liveUserId) toast(t('취소하지 못했어요. 내역을 새로고침한 뒤 확인해 주세요.', 'キャンセルできませんでした。履歴を更新して確認してください。'));
  } finally {
    cancellingBooking = null;
    if (route === 'applications') render();
  }
}

function bookingAction(button, pointerClick) {
  const { bookingAction: action, value } = button.dataset;
  const row = bookingRow(value);
  switch (action) {
    case 'month': {
      const month = monthOffset(bookingDraft.month, Number(value));
      if (month < monthOf(seoulDay())) return;
      setBookingDraft(bookingDraft.experienceId, { month, people: bookingDraft.people });
      render();
      break;
    }
    case 'day':
      if (bookingDraft.date !== value) bookingDraft.slotId = '';
      bookingDraft.date = value;
      render();
      if (pointerClick) $('.booking-session-heading')?.scrollIntoView({ block: 'nearest' });
      break;
    case 'slot':
      bookingDraft.slotId = value;
      render();
      break;
    case 'retry':
      bookingDraft.error = false;
      render();
      break;
    case 'refreshHistory':
      resetApplicationList();
      render();
      break;
    case 'cancelBooking':
      if (row) void cancelBooking(row);
      break;
    case 'pickAnother':
      if (!row) return;
      state.selected = row.experienceId;
      setBookingDraft(state.selected);
      go('experienceApply');
      break;
    case 'approveDemo': {
      if (!boardPreview || row?.status !== 'pending') return;
      const slot = demoSlots(row.experienceId, monthOf(row.date), state.applications).find(slot => slot.id === row.slotId);
      row.status = slot?.remaining >= row.people ? 'confirmed' : 'declined';
      render();
      break;
    }
    case 'openPayment':
      if (!boardPreview || !row?.slotId || row.status !== 'confirmed') return;
      paymentBookingId = row.id;
      paymentComplete = false;
      go('paymentDemo');
      break;
    case 'pay':
      if (!currentPaymentBooking() || route !== 'paymentDemo') return;
      paymentComplete = true;
      render();
      break;
  }
}

function applicationTicket(row) {
  const experience = data.find(experience => experience.id === row.experienceId);
  const labels = {
    pending: row.slotId ? t('확정 대기', '確定待ち') : t('접수 완료', '受付済み'),
    confirmed: row.slotId ? t('예약 확정', '予約確定') : t('확정', '確定'),
    declined: t('확정 불가', '確定できませんでした'),
    cancelled: t('취소', 'キャンセル済み'),
  };
  const place = state.lang === 'ja' ? row.placeJa || row.place : row.place;
  const status = labels[row.status] ?? row.status;
  const action = (name, label) => `<button class="secondary" data-booking-action="${name}" data-value="${esc(row.id)}"${cancellingBooking === row.id ? ' disabled' : ''}>${label}</button>`;
  const actions = [];
  if (row.slotId && ['pending', 'confirmed'].includes(row.status) && !bookingHasStarted(row)) {
    actions.push(action('cancelBooking', t('취소하기', 'キャンセル')));
  }
  if (row.slotId && ['declined', 'cancelled'].includes(row.status)) {
    actions.push(action('pickAnother', t('다른 일정 보기', '別の日程を見る')));
  }
  if (boardPreview && row.slotId && row.status === 'pending') actions.push(action('approveDemo', t('승인 시연', '承認を試す')));
  if (boardPreview && row.slotId && row.status === 'confirmed') actions.push(action('openPayment', t('결제 데모 보기', '決済デモを見る')));
  return `<article class="booking-ticket"><span class="booking-status ${Object.hasOwn(labels, row.status) ? row.status : ''}">${esc(status)}</span>
    <h2>${experience ? title(experience) : t('체험', '体験')}</h2>
    <p>${esc(formatBookingDay(row.date, state.lang))} · ${esc(row.time.slice(0, 5))} · ${esc(row.people)}${t('명', '名')}</p>
    ${row.status === 'confirmed' && place ? `<p>${t('만남 장소', '集合場所')} ${esc(place)}</p>` : ''}
    ${row.slotId ? '' : `<p>${t('희망 일정 신청', '希望日程での申請')}</p>`}
    ${actions.length ? `<div class="booking-ticket-actions">${actions.join('')}</div>` : ''}</article>`;
}

function applications() {
  const rows = live ? applicationRows : state.applications;
  let content;
  if (live && applicationError) {
    content = `<p class="booking-feedback" role="status">${t('신청·예약 내역을 불러오지 못했어요.', '申請・予約履歴を読み込めませんでした。')}</p><button class="secondary" data-booking-action="refreshHistory">${t('다시 시도', '再試行')}</button>`;
  } else if (live && !rows) {
    content = `<p class="booking-feedback" role="status">${t('신청·예약 내역을 불러오고 있어요.', '申請・予約履歴を読み込んでいます。')}</p>`;
  } else if (rows?.length) {
    content = `${live ? `<button class="secondary" data-booking-action="refreshHistory">${t('내역 새로고침', '履歴を更新')}</button>` : ''}${rows.map(applicationTicket).join('')}`;
  } else {
    content = `<p class="booking-feedback">${t('아직 신청한 체험이 없어요.', 'まだ体験を申し込んでいません。')}</p><button class="secondary" data-go="discover">${t('체험 둘러보기', '体験を探す')}</button>`;
  }
  return `<section class="screen narrow booking-screen">${backButton()}<h1>${t('신청·예약 내역', '申請・予約履歴')}</h1><div class="booking-history">${content}</div></section>`;
}

if (live) void restoreAccount();
else render();
