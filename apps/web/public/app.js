import { getSupabase, supabaseEnabled } from './supabase-client.js';
import { playSplash } from './splash.js?v=53';
import { demoExperiences, demoSessionCapacity } from './booking-demo-data.js';
import {
  bookingCalendar,
  bookingHasStarted,
  demoExtraTerms,
  demoSlots,
  formatBookingDay,
  formatWon,
  monthOf,
  monthOffset,
  paymentPreview,
  seoulDay,
  slotDay,
  slotTime,
} from './booking.js';

const $ = s => document.querySelector(s);
const appContent = $('#app-content');
const icons = {
  discover: '<circle cx="12" cy="12" r="9"/><path d="m16 8-3 5-5 3 3-5Z"/>',
  together: '<circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3m1-16a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v3"/>',
  saved: '<path d="M6 3h12v18l-6-4-6 4Z"/>',
  my: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  back: '<path d="m14 6-6 6 6 6"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  flow: '<rect x="8" y="2" width="8" height="5" rx="1"/><rect x="2" y="17" width="7" height="5" rx="1"/><rect x="15" y="17" width="7" height="5" rx="1"/><path d="M12 7v5H5v5m7-5h7v5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  community: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/>',
  chats: '<path d="M4 4h16v12H9l-5 4V4Z"/><path d="M8 8h8M8 12h5"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  popular: '<path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2Z"/>',
  local: '<path d="M4 12h16a7 7 0 0 1-14 0Z"/><path d="M8 19h8M9 8l4-4M13 8l4-4"/>',
  active: '<rect x="3" y="8" width="18" height="10" rx="4"/><path d="M8 11v4M6 13h4"/><circle cx="15.5" cy="12" r=".8" fill="currentColor"/><circle cx="17.5" cy="14" r=".8" fill="currentColor"/>',
  craft: '<path d="M8 5h8l-1 4a5 5 0 0 1 2 4v2a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4v-2a5 5 0 0 1 2-4L8 5Z"/><path d="M9 5V3h6v2"/>',
};
const icon = n => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[n] || icons.discover}</svg>`;
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const hobbyAxes = [
  {
    id: 'popular',
    icon: 'popular',
    label: ['첫 서울 · 실패 없는 인기', '初ソウル · 定番人気'],
    hint: ['PC방 · 백반 · 시장 간식 · 빵집', 'PCバン・定食・市場・ベーカリー'],
    priority: ['pc', 'meal', 'market', 'bakery'],
  },
  {
    id: 'local',
    icon: 'local',
    label: ['현지인 찐 로컬 미식', 'ローカルな日常グルメ'],
    hint: ['백반 · 칼국수 · 시장 간식 · 빵집', '定食・カルグクス・市場・ベーカリー'],
    priority: ['meal', 'noodle', 'market', 'bakery'],
  },
  {
    id: 'active',
    icon: 'active',
    label: ['PC방 · 시장 액티비티', 'PCバン・市場体験'],
    hint: ['PC방 팀 게임 · 시장 · 키링 · 팔찌', 'PCチーム戦・市場・キーリング'],
    priority: ['pc', 'market', 'key', 'beads'],
  },
  {
    id: 'craft',
    icon: 'craft',
    label: ['공방 · 나만의 만들기', '工房・ものづくり'],
    hint: ['도자기 컵 · 키링 · 비즈 팔찌', '陶芸カップ・キーリング・ビーズ'],
    priority: ['pottery', 'key', 'beads', 'bakery'],
  },
];

const fresh = () => ({
  questions: [],
  lang: 'ko',
  role: 'jp',
  category: 'all',
  selected: 'pc',
  hobby: null,
  onboarded: false,
  profile: false,
  nickname: 'Mio',
  interest: '먹고 즐기는 경험',
  saved: [],
  applications: [],
  lastApplication: null,
  status: 'none',
  date: seoulDay(),
  tripStart: '2026-11-26',
  tripEnd: '2026-11-30',
  time: '13:30',
  area: '홍대 · 연남',
  language: '한국어 + 日本語',
  people: '1:1',
  budget: '29000',
  place: '홍대입구역 3번 출구 앞',
  mine: false,
  other: false,
  version: 1,
  messages: [],
  rating: 0,
  review: '',
  record: null,
  blocked: false,
  requestMessage: '',
  ownRecruit: false,
  again: false,
});

const previewParams = new URLSearchParams(location.search);
const boardPreview = previewParams.get('preview') === '1';
const live = supabaseEnabled && !boardPreview;
const stateKey = live ? 'sfs-web-v1' : 'sfs-prototype-v1';

let state;
try {
  state = { ...fresh(), ...JSON.parse(localStorage.getItem(stateKey) || '{}') };
} catch {
  state = fresh();
}

let route = location.hash.slice(1) || 'discover',
  historyStack = [],
  emptyMode = false,
  translation = true,
  togetherTab = 'all',
  manageTab = 'ongoing',
  profileStep = Number(previewParams.get('step') || 0),
  communityTab = previewParams.get('tab') || 'feed',
  onboardingOpen = false,
  toastTimer;

if (boardPreview) {
  const previewLangParam = previewParams.get('lang');
  let savedPreviewLang = null;
  try {
    savedPreviewLang = sessionStorage.getItem('sfs-preview-lang');
  } catch {}
  const previewLang =
    previewLangParam === 'ja' || previewLangParam === 'ko'
      ? previewLangParam
      : savedPreviewLang === 'ja' || savedPreviewLang === 'ko'
        ? savedPreviewLang
        : 'ko';
  state = {
    ...fresh(),
    lang: previewLang,
    authenticated: true,
    profile: true,
    onboarded: true,
    email: 'mio@example.com',
    activity: 'pc',
    saved: ['pc', 'key'],
    codeExpiry: Date.now() + 300000,
    resendAt: Date.now() + 30000,
  };
  const statuses = {
    pending: 'waiting',
    incoming: 'recruiting',
    chat: 'chat',
    edit: 'confirming',
    confirmation: 'confirming',
    confirmed: 'confirmed',
    guide: 'confirmed',
    complete: 'confirmed',
    memory: 'complete',
    together: 'confirmed',
    projectManage: 'recruiting',
    safety: 'confirmed',
  };
  state.status = previewParams.get('status') || statuses[route] || 'none';
  if (['login', 'verify', 'profile'].includes(route)) state.profile = false;
  if (['login', 'verify'].includes(route)) state.authenticated = false;
  if (route === 'confirmation') state.mine = true;
  if (route === 'confirmed') state.mine = state.other = true;
  if (route === 'memory') {
    state.rating = 5;
    state.record = {
      activity: 'pc',
      date: seoulDay(),
      review: [
        '추천 메뉴를 나누고 같이 게임하며 자연스럽게 이야기했어요.',
        'おすすめメニューをシェアしながら一緒にゲームをして、自然と会話が弾みました。',
      ],
    };
  }
  emptyMode = previewParams.get('empty') === '1';
  manageTab = previewParams.get('manage') || 'ongoing';
}

const save = () => {
  if (boardPreview) {
    try {
      sessionStorage.setItem('sfs-preview-lang', state.lang);
    } catch {}
    return;
  }
  try {
    const persisted = live
      ? {
          lang: state.lang,
          selected: state.selected,
          saved: state.saved,
          questions: state.questions,
          sampleMessages: state.sampleMessages,
          hobby: state.hobby,
          onboarded: state.onboarded,
        }
      : state;
    localStorage.setItem(stateKey, JSON.stringify(persisted));
    if (live) {
      let proto = {};
      try {
        proto = JSON.parse(localStorage.getItem('sfs-prototype-v1') || '{}');
      } catch {}
      localStorage.setItem(
        'sfs-prototype-v1',
        JSON.stringify({
          ...proto,
          lang: state.lang,
          hobby: state.hobby,
          onboarded: state.onboarded,
        })
      );
    }
  } catch {}
};

const t = (ko, ja) => (state.lang === 'ja' ? ja : ko);

// Finalized 2026-11-29 operations catalog (8 paid small-group experiences, max 4 guests per session)
const data = [
  {
    id: 'bakery',
    image: 'food',
    category: 'food',
    type: 'LOCAL BAKERY',
    title: ['동네 빵집', '街のベーカリー'],
    desc: [
      '서울 동네 빵집에서 갓 구운 대표 빵을 고르고, 진행자와 취향을 나눠요.',
      'ソウルの街のパン屋で焼きたての定番パンを選び、ホストと好みを語り合います。',
    ],
    area: ['망원 · 연남', '望遠・延南'],
    slotSeats: { '11:30': 2, '15:00': 4 },
    seatsLeft: 2,
    language: '한국어 + 日本語',
    tags: ['정해진 빵 1개 포함', '최대 4명 소규모'],
    jptags: ['指定のパン1個込み', '最大4名の少人数'],
    guide: [
      '확정 후 안내된 집합 장소에서 한국인 진행자와 만나 동네 빵집으로 이동해요.',
      '진행자의 설명을 들으며 인기 빵과 한국 베이커리 주문 방식을 익혀요.',
      '참가비에 포함된 정해진 빵 1개를 함께 맛보며 추천 빵 이야기를 나눠요.',
      '추가로 구매하고 싶은 빵이나 음료는 현장에서 별도로 주문할 수 있어요.',
    ],
    jpguide: [
      '予約確定後に案内された集合場所で韓国人ホストと合流し、街のベーカリーへ向かいます。',
      'ホストの案内で人気メニューや韓国のパン屋での注文方法を学びます。',
      '参加費に含まれる指定のパン1個を一緒に味わいながら、おすすめのパンを語り合います。',
      '追加で購入したいパンやドリンクは現地で別途注文できます。',
    ],
  },
  {
    id: 'noodle',
    image: 'food',
    category: 'food',
    type: 'LOCAL NOODLE',
    title: ['칼국수', 'カルグクス'],
    desc: [
      '따뜻한 멸치·바지락 육수 칼국수 한 그릇을 골목 노포에서 함께 즐겨요.',
      '煮干しとあさりの温かい出汁のカルグクス1杯を、路地の老舗食堂で一緒に味わいます。',
    ],
    area: ['종로 · 을지로', '鍾路・乙支路'],
    slotSeats: { '11:30': 3, '13:00': 2, '17:30': 4 },
    seatsLeft: 3,
    language: '한국어 + 日本語',
    tags: ['칼국수 1그릇 포함', '골목 노포'],
    jptags: ['カルグクス1杯込み', '路地の老舗'],
    guide: [
      '집합 장소에서 만난 뒤 골목 안쪽 현지 칼국수 식당으로 함께 이동해요.',
      '알레르기나 매운 음식 취향을 확인하고, 김치·양념장 곁들이는 법을 배워요.',
      '참가비에 포함된 칼국수 1그릇을 함께 먹으며 서울의 일상 식사 문화를 나눠요.',
      '만두나 추가 사리 등 추가 주문이 필요하면 현장에서 별도로 안내해 드려요.',
    ],
    jpguide: [
      '集合場所で合流後、路地裏のローカルなカルグクス店へ一緒に向かいます。',
      'アレルギーや辛さの好みを確認し、キムチや薬味の楽しみ方を教わります。',
      '参加費に含まれるカルグクス1杯を味わいながら、ソウルの日常食文化を話します。',
      '餃子やトッピングの追加注文は現地で別途ご案内します。',
    ],
  },
  {
    id: 'meal',
    image: 'food',
    category: 'food',
    type: 'HIDDEN CULTURE',
    title: ['동네 백반집', '街の定食屋'],
    desc: [
      '한국인의 평범한 한 끼 백반을 주문하는 법부터 반찬 이야기까지 함께 나눠요.',
      '韓国人のいつもの定食を、注文方法からおかずの話まで一緒に体験します。',
    ],
    area: ['망원 · 합정', '望遠・合井'],
    slotSeats: { '12:00': 2, '13:30': 4, '18:00': 3 },
    seatsLeft: 2,
    language: '한국어 + 日本語',
    tags: ['백반 1인 식사 포함', '동네 식당'],
    jptags: ['定食1人前込み', '街の食堂'],
    guide: [
      '회차 확정 후 안내된 역 출구에서 만나 현지 단골 백반집으로 이동해요.',
      '오늘의 국·반찬 구성과 한국식 식당 주문·셀프 리필 방식을 익혀요.',
      '참가비에 포함된 백반 1인 식사를 함께 먹으며 서로의 집밥 이야기를 나눠요.',
      '추가 반찬·음료 주문 시 발생하는 비용은 예약 및 현장에서 별도로 안내돼요.',
    ],
    jpguide: [
      '確定後に案内された駅出口で合流し、地元の常連定食屋へ向かいます。',
      '日替わりスープやおかずの構成、韓国食堂の注文・おかわり方法を学びます。',
      '参加費に含まれる定食1人前を一緒に食べながら、家庭の味を語り合います。',
      '追加のおかずやドリンクの料金は予約時・現地で別途ご案内します。',
    ],
  },
  {
    id: 'pc',
    image: 'gaming',
    category: 'play',
    type: 'LOCAL KNOW-HOW',
    title: ['PC방 팀 게임', 'PCバンでチーム戦'],
    desc: [
      '진행자와 같은 팀으로 게임하고, 자리에서 직접 라면을 주문해 먹는 서울 PC방 체험.',
      'ホストと同じチームでゲームを楽しみ、席からラーメンを注文する韓国PCバン体験。',
    ],
    area: ['홍대 · 연남', '弘大・延南'],
    slotSeats: { '11:30': 3, '13:30': 2, '15:30': 4, '18:30': 2 },
    seatsLeft: 2,
    language: '한국어 + 日本語',
    tags: ['한국 PC방 90분 이용 + 라면 1개', '팀 게임'],
    jptags: ['韓国PCバン90分利用＋ラーメン1杯', 'チーム戦'],
    guide: [
      '집합 후 PC방에 입장해 진행자 안내에 따라 나란히 좌석을 배정받아요.',
      '참가비에 포함된 한국 PC방 90분 이용과 자리에서 라면 1개 주문 방법을 함께 체험해요.',
      '초보자도 즐길 수 있는 팀 게임으로 호흡을 맞추며 자연스럽게 대화해요.',
      '시간 연장이나 추가 간식·음료 주문은 현장에서 별도 결제할 수 있어요.',
    ],
    jpguide: [
      '集合後にPCバンへ入店し、ホストの案内で隣同士の席に座ります。',
      '参加費に含まれる韓国PCバン90分利用と、席からのラーメン1杯注文を体験します。',
      '初心者でも楽しめるチーム戦で協力しながら、自然に会話が弾みます。',
      '時間延長や追加のフード・ドリンク注文は現地で別途精算できます。',
    ],
  },
  {
    id: 'market',
    image: 'food',
    category: 'food',
    type: 'LOCAL MARKET',
    title: ['시장 간식', '市場食べ歩き'],
    desc: [
      '활기찬 전통시장 골목을 걸으며 현지 인기 간식 2종을 함께 맛봐요.',
      '活気あふれる在来市場の路地を歩きながら、人気のローカルおやつ2種を味わいます。',
    ],
    area: ['망원시장', '望遠市場'],
    slotSeats: { '11:30': 3, '14:30': 2, '17:30': 4 },
    seatsLeft: 3,
    language: '한국어 + 日本語',
    tags: ['정해진 간식 2종 포함', '전통시장 산책'],
    jptags: ['指定のおやつ2種込み', '市場散策'],
    guide: [
      '시장 입구에서 한국인 진행자와 만나 시장 동선과 주문 팁을 들어요.',
      '참가비에 포함된 대표 간식 2종을 직접 주문해 보며 갓 만든 맛을 즐겨요.',
      '시장 상인과의 짧은 한국어 표현도 진행자와 함께 써 볼 수 있어요.',
      '포장이나 추가 간식 구매 비용은 현장에서 별도로 안내돼요.',
    ],
    jpguide: [
      '市場の入口で韓国人ホストと合流し、回り方や注文のコツを聞きます。',
      '参加費に含まれる指定のおやつ2種を実際に注文し、出来立てを楽しみます。',
      'お店の人との簡単な韓国語フレーズもホストと一緒に試せます。',
      'お持ち帰りや追加のおやつ購入費は現地で別途ご案内します。',
    ],
  },
  {
    id: 'key',
    image: 'keyring',
    category: 'make',
    type: 'SHARED MOMENTS',
    title: ['키링 만들기', 'キーリング作り'],
    desc: [
      '동대문 공방·부자재 거리에서 파츠를 고르고 나만의 서울 키링을 완성해요.',
      '東大門の工房でパーツを選び、自分だけのソウル記念キーリングを作ります。',
    ],
    area: ['동대문', '東大門'],
    slotSeats: { '13:00': 2, '16:00': 4 },
    seatsLeft: 2,
    language: '한국어 + 日本語',
    tags: ['키링 1개 기본 재료', '파츠 선택'],
    jptags: ['基本材料1個分込み', 'パーツ選び'],
    guide: [
      '동대문 집합 장소에서 만나 체험 공방으로 함께 이동해요.',
      '참가비에 포함된 기본 재료로 색감과 파츠 조합을 고르며 취향을 나눠요.',
      '진행자의 도움으로 키링 1개를 완성하고 바로 가방에 달아갈 수 있어요.',
      '프리미엄 파츠나 추가 재료 선택 시 발생하는 비용은 사전 안내돼요.',
    ],
    jpguide: [
      '東大門の集合場所で合流し、体験工房へ一緒に移動します。',
      '参加費に含まれる基本材料から色やパーツを選びながら好みを話します。',
      'ホストのサポートでキーリング1個を完成させ、そのまま持ち帰れます。',
      'プレミアムパーツや追加材料を選ぶ場合は事前に費用をご案内します。',
    ],
  },
  {
    id: 'beads',
    image: 'keyring',
    category: 'make',
    type: 'CRAFT STUDIO',
    title: ['비즈 팔찌', 'ビーズブレスレット'],
    desc: [
      '좋아하는 색과 비즈를 엮어 여행의 기억을 담은 팔찌를 만들어요.',
      '好きな色のビーズを編んで、旅の思い出を込めたブレスレットを作ります。',
    ],
    area: ['동대문', '東大門'],
    slotSeats: { '13:30': 3, '16:30': 4 },
    seatsLeft: 3,
    language: '한국어 + 日本語',
    tags: ['팔찌 1개 기본 재료', '소규모 공방'],
    jptags: ['基本材料1個分込み', '少人数工房'],
    guide: [
      '공방 앞에 모여 오늘 사용할 비즈 종류와 매듭 방법을 한국어·일본어로 익혀요.',
      '참가비에 포함된 팔찌 1개 기본 재료로 나만의 컬러 조합을 완성해요.',
      '서로의 디자인을 구경하며 여유롭게 대화를 나누고 완성품을 챙겨요.',
      '특수 참(charm)이나 추가 팔찌 제작 재료는 현장에서 별도 안내돼요.',
    ],
    jpguide: [
      '工房前に集合し、ビーズの種類や結び方を韓国語・日本語で教わります。',
      '参加費に含まれる基本材料で自分だけのカラー配色を仕上げます。',
      'お互いのデザインを見せ合いながらゆったり会話し、完成品を持ち帰ります。',
      '特別なチャームや追加制作の材料費は現地で別途ご案内します。',
    ],
  },
  {
    id: 'pottery',
    image: 'keyring',
    category: 'make',
    type: 'CERAMIC STUDIO',
    title: ['도자기 컵', '陶芸カップ作り'],
    desc: [
      '성수 공방에서 흙을 빚어 세상에 하나뿐인 나만의 도자기 컵을 만들어요.',
      '聖水の工房で土をこね、世界に一つだけの陶芸カップをじっくり作ります。',
    ],
    area: ['성수', '聖水'],
    slotSeats: { '14:00': 1, '17:30': 4 },
    seatsLeft: 1,
    language: '한국어 + 日本語',
    tags: ['재료 + 소성 포함', '120분 공방'],
    jptags: ['材料・焼成込み', '120分工房'],
    guide: [
      '성수 공방에서 한국인 진행자와 만나 기본 성형 과정을 일본어·한국어로 안내받아요.',
      '참가비에 포함된 흙·기본 재료로 컵 1개를 빚고 원하는 무늬를 새겨요.',
      '소성(가마 굽기)까지 기본 포함되며, 완성 일정과 수령 방법을 확인해요.',
      '일본 해외 배송비와 추가 작품 제작비는 별도로 안내돼요.',
    ],
    jpguide: [
      '聖水の工房で韓国人ホストと合流し、基本的な成形手順を日本語・韓国語で案内してもらいます。',
      '参加費に含まれる土・基本材料でカップ1個を形づくり、模様を入れます。',
      '焼成まで基本料金に含まれ、完成予定日と受け取り方法を確認します。',
      '日本への国際配送費や追加作品の制作費は別途ご案内します。',
    ],
  },
].map(experience => {
  const { price, included, duration, starts, shipping } = demoExperiences[experience.id];
  return {
    ...experience,
    price,
    included,
    duration: [`${duration}분`, `${duration}分`],
    times: starts,
    capacity: demoSessionCapacity,
    shipping,
  };
});

const validExperienceIds = new Set(data.map(x => x.id));
if (!validExperienceIds.has(state.selected)) state.selected = 'pc';
state.saved = (state.saved || []).filter(id => validExperienceIds.has(id));

const item = () =>
  data.find(
    x =>
      x.id ===
      (route === 'memory' && state.record
        ? state.record.activity
        : route === 'guide'
          ? state.guideActivity || state.selected
          : ['pending', 'incoming', 'chat', 'chatInfo', 'edit', 'confirmation', 'confirmed', 'complete', 'together', 'safety'].includes(route)
            ? state.activity || state.selected
            : state.selected)
  ) || data[0];

const title = x => x.title[state.lang === 'ja' ? 1 : 0];
const desc = x => x.desc[state.lang === 'ja' ? 1 : 0];
const areaOf = x => (Array.isArray(x.area) ? x.area[state.lang === 'ja' ? 1 : 0] : x.area);
const includedOf = x => x.included[state.lang === 'ja' ? 1 : 0];
const durationOf = x => x.duration[state.lang === 'ja' ? 1 : 0];
const tagsOf = x => (state.lang === 'ja' ? x.jptags : x.tags);
const languageMap = {
  '한국어 + 日本語': '韓国語 + 日本語',
  '한국어 + 일본어': '韓国語 + 日本語',
  '한국어 중심': '韓国語中心',
  '日本語 중심': '日本語中心',
};
const languageOf = lang => (state.lang === 'ja' ? languageMap[lang] || lang : lang);
const placeMap = {
  '홍대입구역 3번 출구 앞': '弘大入口駅3番出口前',
  '망원역 2번 출구 앞': '望遠駅2番出口前',
  '동대문역 9번 출구 앞': '東大門駅9番出口前',
  '잠실종합운동장역 5번 출구 앞': '蚕室総合運動場駅5番出口前',
};
const placeOf = place => (state.lang === 'ja' ? placeMap[place] || place : place);
const recordReviewOf = rec =>
  Array.isArray(rec?.review) ? rec.review[state.lang === 'ja' ? 1 : 0] : rec?.review;
const seatBadgeText = (seats, cap = demoSessionCapacity) =>
  boardPreview ? t(`최대 ${cap}명`, `最大${cap}名`) : t(`잔여 ${seats}/${cap}자리`, `残り${seats}席`);
const hobbyAxisById = id => hobbyAxes.find(h => h.id === id) || null;
const hobbyLabel = axis => axis.label[state.lang === 'ja' ? 1 : 0];
const hobbyHint = axis => axis.hint[state.lang === 'ja' ? 1 : 0];

// The order and colors of the covers in the Seoul collection.
const experienceCovers = {
  pottery: 'cobalt',
  beads: 'yellow',
  key: 'red',
  market: 'ink',
  pc: 'gray',
  meal: 'orange',
  noodle: 'cobalt',
  bakery: 'yellow',
};
const featuredExperiences = Object.keys(experienceCovers)
  .map(id => data.find(x => x.id === id))
  .filter(Boolean);
featuredExperiences.push(...data.filter(x => !Object.hasOwn(experienceCovers, x.id)));

function experiencePhoto(id, className, label, { eager = false, badges = '' } = {}) {
  const hasPhoto = Object.hasOwn(experienceCovers, id);
  return `<div class="wire-media photo-frame ${className}">
    ${hasPhoto ? `<img src="assets/photos/${id}.webp" alt="${esc(label)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">` : ''}
    ${badges}
  </div>`;
}

function avatar(name, photo, extra = '') {
  return `<span class="avatar ${extra}" aria-hidden="true">${photo ? `<img src="assets/avatars/${photo}.webp" alt="" decoding="async">` : esc(name.slice(0, 1))}</span>`;
}

function sortExperiences(list) {
  const axis = hobbyAxisById(state.hobby);
  if (!axis) return list;
  const rank = id => {
    const idx = axis.priority.indexOf(id);
    return idx === -1 ? 999 : idx;
  };
  return list
    .map((x, idx) => ({ x, idx }))
    .sort((a, b) => rank(a.x.id) - rank(b.x.id) || a.idx - b.idx)
    .map(({ x }) => x);
}

const partner = () => (state.role === 'jp' ? t('서연', 'ソヨン') : t('미오', 'ミオ'));
const names = () => [
  ['discover', t('홈', 'ホーム')],
  ['chats', t('채팅', 'チャット')],
  ['community', t('커뮤니티', 'コミュニティ')],
  ['my', t('마이', 'マイページ')],
];
const states = () => ({
  none: t('아직 약속 없음', 'まだ予定がありません'),
  waiting: t('요청 대기', '申請待ち'),
  recruiting: t('모집 중', '募集中'),
  chat: t('조율 중', '相談中'),
  confirming: t('최종 확인 대기', '最終確認待ち'),
  confirmed: t('약속 확정', '予約確定'),
  active: t('함께 경험 중', '体験中'),
  complete: t('완료', '完了'),
  declined: t('요청 거절', '申請辞退'),
  expired: t('기한 만료', '期限切れ'),
  cancelled: t('취소됨', 'キャンセル済み'),
  reported: t('신고 · 차단', '通報・ブロック'),
});

function toast(message) {
  $('#toast').textContent = message;
  $('#toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 2800);
}

function go(next) {
  if (next === 'profile') profileStep = 0;
  if (next === 'guide') {
    state.guideActivity = ['confirmed', 'chat', 'together', 'complete'].includes(route)
      ? state.activity || state.selected
      : state.selected;
  }
  historyStack.push(route);
  route = next;
  location.hash = next;
  render();
  const scroller = $('.shell');
  if (scroller) scroller.scrollTop = 0;
  window.scrollTo(0, 0);
}

function back() {
  if (route === 'profile' && profileStep > 0) {
    profileStep--;
    render();
    return;
  }
  if (route === 'profile') profileStep = 0;
  route = historyStack.pop() || 'discover';
  location.hash = route;
  render();
  const scroller = $('.shell');
  if (scroller) scroller.scrollTop = 0;
  window.scrollTo(0, 0);
}
function nav(active) {
  return names()
    .map(
      ([id, label]) =>
        `<button class="navbutton ${active === id ? 'active' : ''}" data-go="${id}">${icon(id)}${label}</button>`
    )
    .join('');
}

function shell(body, active = 'discover') {
  return `<div class="shell"><aside class="sidebar"><button class="brand" data-go="discover" aria-label="Seoul First Step"><span class="brand-mark">✳</span><span><strong>seoul<br>first step.</strong><small>${t('서울에서의 처음을 함께', 'ソウルでの初めてを一緒に')}</small></span></button><nav aria-label="${t('메인 메뉴', 'メインメニュー')}">${nav(active)}</nav><div class="sidebar-bottom"><div class="locale"><button class="${state.lang === 'ko' ? 'selected' : ''}" data-lang="ko">한국어</button><button class="${state.lang === 'ja' ? 'selected' : ''}" data-lang="ja">日本語</button></div><p class="small muted" style="margin-top:18px">A little local.<br>A little closer.</p></div></aside><main class="content-wrap"><div class="page-top"><span>SEOUL, ONE EXPERIENCE AT A TIME</span><div class="top-right"><button class="top-locale" data-action="toggleLang" aria-label="${t('언어 변경', '言語を切り替え')}">${icon('globe')} ${state.lang === 'ko' ? 'KR' : 'JP'}</button></div></div>${body}</main></div><nav class="mobile-nav" aria-label="${t('하단 메뉴', 'ボトムナビゲーション')}">${names()
    .map(([id, label]) => `<button data-go="${id}" class="${active === id ? 'active' : ''}">${icon(id)}${label}</button>`)
    .join('')}</nav>`;
}

function backButton() {
  return `<button class="back" data-action="back">${icon('back')}${t('이전으로', '戻る')}</button>`;
}

function intro(step, heading, sub) {
  return `<div class="screen-intro"><div class="step-label">${step}</div><h1>${heading}</h1><p>${sub}</p></div>`;
}

function progress(n) {
  return `<div class="progress" aria-label="${t(`3단계 중 ${n}단계`, `3ステップ中 ${n}ステップ目`)}">${[1, 2, 3].map(x => `<span class="${x <= n ? 'done' : ''}"></span>`).join('')}</div>`;
}

function plan() {
  const booking = state.lastApplication;
  const x = (booking && data.find(d => d.id === booking.experienceId)) || item();
  const planDate = booking?.date || state.date;
  const planTime = (booking?.time || state.time).slice(0, 5);
  const planPlace =
    state.lang === 'ja'
      ? booking?.placeJa || state.placeJa || placeOf(booking?.place || state.place)
      : booking?.place || state.place;
  return `<div class="plan-row"><span>${t('체험', '体験')}</span><strong>${title(x)}</strong></div><div class="plan-row"><span>${t('예약 일정', '予約日時')}</span><strong>${esc(planDate)} · ${esc(planTime)}</strong></div><div class="plan-row"><span>${t('집합 장소', '集合場所')}</span><strong>${esc(planPlace)}</strong></div><div class="plan-row"><span>${t('1인 참가비', '1名参加費')}</span><strong>${formatWon(x.price)} (${includedOf(x)})</strong></div><div class="plan-row"><span>${t('정원 · 언어', '定員・言語')}</span><strong>${t('유료 최대 4명', '最大4名')} · ${esc(languageOf(x.language))}</strong></div>`;
}

function saveButton(id) {
  const isSaved = state.saved.includes(id);
  return `<button class="save ${isSaved ? 'saved' : ''}" data-save="${id}" aria-label="${isSaved ? t('저장 취소', '保存を解除') : t('경험 저장', '体験を保存')}" aria-pressed="${isSaved}">${icon('saved')}</button>`;
}

function onboardingSheet() {
  return `<div class="onboarding-backdrop" data-action="closeOnboardingBackdrop">
    <div class="onboarding-sheet" role="dialog" aria-modal="true" aria-labelledby="onboardingTitle">
      <div class="onb-handle" aria-hidden="true"></div>
      <div class="onb-top">
        <div class="onb-lang" role="group" aria-label="${t('표시 언어 선택', '表示言語を選択')}">
          <button type="button" class="onb-lang-btn ${state.lang === 'ja' ? 'active' : ''}" data-onboarding-lang="ja" aria-pressed="${state.lang === 'ja'}">日本語</button>
          <button type="button" class="onb-lang-btn ${state.lang === 'ko' ? 'active' : ''}" data-onboarding-lang="ko" aria-pressed="${state.lang === 'ko'}">한국어</button>
        </div>
        <button type="button" class="onb-skip" data-action="skipOnboarding">${t('건너뛰기', 'スキップ')}</button>
      </div>
      <h2 id="onboardingTitle" class="onb-title">${t('어떤 서울을 먼저 만나볼까요?', 'ソウルで何を体験してみたい？')}</h2>
      <p class="onb-sub">${t('취향을 고르면 8개 로컬 체험을 딱 맞게 정렬해 드려요.', '好みを選ぶと、8つのローカル体験をおすすめ順に並び替えます。')}</p>
      <div class="onb-options" role="radiogroup" aria-label="${t('여행 취향 선택', '旅の好みを選択')}">
        ${hobbyAxes
          .map(axis => {
            const active = state.hobby === axis.id;
            return `<button type="button" class="onb-option ${active ? 'selected' : ''}" data-hobby="${axis.id}" role="radio" aria-checked="${active}">
              <span class="onb-opt-icon">${icon(axis.icon)}</span>
              <span class="onb-opt-copy">
                <strong>${hobbyLabel(axis)}</strong>
                <small>${hobbyHint(axis)}</small>
              </span>
              <span class="onb-opt-check" aria-hidden="true">${active ? icon('check') : ''}</span>
            </button>`;
          })
          .join('')}
      </div>
      <button type="button" class="primary wide onb-cta" data-action="confirmOnboarding">${t('맞춤 경험 보기', 'おすすめを見る')}</button>
    </div>
  </div>`;
}

const experienceStepTitles = {
  bakery: [['동네 빵집으로 이동', '주문 방식 알아보기', '대표 빵 맛보기'], ['街のベーカリーへ', '注文方法を知る', '定番のパンを味わう']],
  noodle: [['골목 칼국수집으로', '김치와 양념장 곁들이기', '칼국수 한 그릇'], ['路地のカルグクス店へ', 'キムチと薬味を楽しむ', 'カルグクスを味わう']],
  meal: [['동네 백반집에서 만나기', '오늘의 반찬과 주문법', '함께 나누는 한 끼'], ['街の定食屋へ', '今日のおかずと注文方法', '一緒に食卓を囲む']],
  pc: [['옆자리에 앉기', '자리에서 라면 주문하기', '한 팀으로 게임하기'], ['隣同士に座る', '席からラーメンを注文する', '同じチームでゲームをする']],
  market: [['시장 입구에서 만나기', '인기 간식 주문하기', '상인에게 한마디 건네기'], ['市場の入口で合流', '人気のおやつを注文', 'お店の人に一言']],
  key: [['동대문 공방으로 이동', '색과 파츠 고르기', '키링 완성하기'], ['東大門の工房へ', '色とパーツを選ぶ', 'キーリングを仕上げる']],
  beads: [['재료와 매듭 알아보기', '나만의 색 조합 만들기', '완성한 팔찌 나누어 보기'], ['材料と結び方を知る', '色の組み合わせを選ぶ', '完成品を見せ合う']],
  pottery: [['기본 성형 안내받기', '컵을 빚고 무늬 새기기', '굽기와 수령 방법 확인'], ['成形の基本を教わる', 'カップを形づくり模様を入れる', '焼成と受け取り方法を確認']],
};

function detail() {
  const x = item();
  const langIndex = state.lang === 'ja' ? 1 : 0;
  const guideSteps = state.lang === 'ja' ? x.jpguide : x.guide;
  const stepTitles = experienceStepTitles[x.id][langIndex];
  // The existing community examples are illustrative. They are never used in live detail.
  const sample = boardPreview ? outingPosts(false).find(post => post.experienceId === x.id) : null;
  const ratingText = sample ? t('5.0 · 예시 평점', '5.0 · 評価サンプル') : t('아직 평점 없음', '評価はまだありません');
  const info = [
    [t('소요 시간', '所要時間'), durationOf(x)],
    [t('그룹 규모', '定員'), t(`최대 ${x.capacity}명`, `最大${x.capacity}名`)],
    [t('진행 언어', '対応言語'), languageOf(x.language)],
    [t('포함 항목', '含まれるもの'), includedOf(x)],
  ];
  return `<section class="screen detail-screen" aria-labelledby="experience-title">
    <div class="detail-toolbar">${backButton()}${saveButton(x.id)}</div>
    ${experiencePhoto(x.id, 'detail-hero', title(x), { eager: true })}
    <div class="detail-heading">
      <div class="detail-meta">${esc(areaOf(x))} <span aria-hidden="true">/</span> Seoul</div>
      <h1 id="experience-title">${esc(title(x))}</h1>
      <p>${esc(desc(x))}</p>
      <button type="button" class="detail-rating" data-detail-anchor="experience-reviews">
        <span aria-hidden="true">★</span> ${ratingText}
      </button>
    </div>
    <div class="detail-layout">
      <div class="detail-content">
        <dl class="detail-overview">
          ${info.map(([label, value]) => `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}
        </dl>
        <nav class="detail-jumps" aria-label="${t('체험 상세 목차', '体験詳細の目次')}">
          <button type="button" data-detail-anchor="experience-timeline">${t('진행 순서', '当日の流れ')}</button>
          <button type="button" data-detail-anchor="experience-info">${t('참여 안내', '参加案内')}</button>
          <button type="button" data-detail-anchor="experience-reviews">${t('평점과 후기', '評価とレビュー')}</button>
        </nav>

        <section class="detail-section" aria-labelledby="experience-timeline">
          <h2 id="experience-timeline" tabindex="-1">${t('이렇게 진행돼요', '当日の流れ')}</h2>
          <ol class="detail-itinerary">
            ${guideSteps.slice(0, stepTitles.length).map((step, index) => `
              <li>
                <span class="detail-step" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
                <div><h3>${esc(stepTitles[index])}</h3><p>${esc(step)}</p></div>
              </li>`).join('')}
          </ol>
        </section>

        <section class="detail-section" aria-labelledby="experience-info">
          <h2 id="experience-info" tabindex="-1">${t('참여 전에 확인해 주세요', '参加前にご確認ください')}</h2>
          <dl class="detail-attendance">
            <div class="detail-mobile-schedule">
              <dt>${t('운영 시간대', '開催時間帯')}</dt>
              <dd>${esc(x.times.join(' · '))}<small>${t('날짜별 잔여석은 예약 화면에서 확인할 수 있어요.', '日付ごとの空席は予約画面で確認できます。')}</small></dd>
            </div>
            <div>
              <dt>${t('함께할 호스트', '担当ホスト')}</dt>
              <dd>${t(
                `한국인 호스트 1명과 참가자 최대 ${x.capacity}명이 함께해요. 집합 장소와 참여 방법은 예약 확정 후 안내해 드려요.`,
                `韓国人ホスト1名と参加者最大${x.capacity}名の少人数制です。集合場所と参加方法は予約確定後にご案内します。`
              )}</dd>
            </div>
            <div>
              <dt>${t('추가 비용', '追加料金')}</dt>
              <dd>${esc(guideSteps[stepTitles.length] || demoExtraTerms(x, state.lang))}</dd>
            </div>
          </dl>
        </section>

        <section class="detail-section" aria-labelledby="experience-reviews">
          <h2 id="experience-reviews" tabindex="-1">${t('평점과 후기', '評価とレビュー')}</h2>
          ${sample ? `<figure class="detail-review">
            <figcaption>${avatar(sample.name, sample.avatar)}<div><strong>${esc(sample.name)}</strong><small>${esc(sample.tag)}</small></div><span class="detail-review-score" aria-label="${esc(ratingText)}"><span aria-hidden="true">★ 5.0</span></span></figcaption>
            <blockquote>${esc(sample.body)}</blockquote>
          </figure>` : `<p class="detail-empty-review">${t('아직 공개된 평점이나 후기가 없어요.', '公開されている評価やレビューはまだありません。')}</p>`}
        </section>
      </div>

      <aside class="detail-reserve" aria-label="${t('체험 예약', '体験予約')}">
        <div class="detail-reserve-price"><strong>${formatWon(x.price)}</strong><span>${t('1인 기준', '1名あたり')}</span></div>
        <div class="detail-reserve-schedule">
          <h2>${t('운영 회차', '開催時間')}</h2>
          <ul aria-label="${t('운영 시간대', '開催時間帯')}">${x.times.map(time => `<li>${esc(time)}</li>`).join('')}</ul>
          <p>${t('날짜별 잔여석은 예약 화면에서 확인할 수 있어요.', '日付ごとの空席は予約画面で確認できます。')}</p>
        </div>
        <button type="button" class="primary detail-reserve-button" data-action="join">${t('이 체험 예약하기', 'この体験を予約する')}</button>
      </aside>
    </div>
  </section>`;
}

function profile() {
  const step = Math.min(profileStep, 2);
  const langOptions = [
    ['한국어 + 日本語', t('한국어 + 日本語', '韓国語 + 日本語')],
    ['한국어 중심', t('한국어 중심', '韓国語中心')],
    ['日本語 중심', t('日本語 중심', '日本語中心')],
  ];
  const interestOptions = [
    ['먹고 즐기는 경험', t('먹고 즐기는 경험', 'グルメ・遊びの体験')],
    ['동네 산책', t('동네 산책', 'ローカル街歩き')],
    ['만들기와 취미', t('만들기와 취미', '工房・ものづくり')],
  ];
  const contents =
    step === 0
      ? `<label class="field"><span>${t('이름 (닉네임)', 'お名前（ニックネーム）')}</span><input name="nickname" value="${esc(state.nickname)}" maxlength="20" required placeholder="${t('이름을 입력해 주세요', 'お名前を入力してください')}"></label>`
      : step === 1
        ? `<label class="field"><span>${t('어떤 언어를 사용할까요?', 'どの言語を使いますか？')}</span><select name="language">${langOptions.map(([val, lbl]) => `<option value="${esc(val)}" ${val === state.language ? 'selected' : ''}>${esc(lbl)}</option>`).join('')}</select></label>`
        : `<label class="field"><span>${t('어떤 경험에 관심 있나요?', 'どの体験に興味がありますか？')}</span><select name="interest">${interestOptions.map(([val, lbl]) => `<option value="${esc(val)}" ${val === state.interest ? 'selected' : ''}>${esc(lbl)}</option>`).join('')}</select></label><label class="check"><input type="checkbox" name="adult" required><span>${t('만 19세 이상 성인입니다', '19歳以上です')}</span></label>`;
  return `<section class="screen narrow">${backButton()}${progress(step + 1)}${intro(
    'PROFILE · ' + (step + 1) + ' / 3',
    step === 0
      ? t('이름을 알려주세요', 'お名前を教えてください')
      : step === 1
        ? t('사용 언어를 골라주세요', '使用言語を選んでください')
        : t('관심 경험을 골라주세요', '興味のある体験を選んでください'),
    t('예약 안내에 필요한 정보만 한 단계씩 설정합니다.', '予約案内に必要な情報だけを1ステップずつ設定します。')
  )}<form id="profileForm">${contents}<button class="primary wide">${step === 2 ? t('설정 완료', '設定を完了する') : t('계속', '次へ')}</button></form></section>`;
}

function canChat() {
  return !state.blocked && ['chat', 'confirming', 'confirmed', 'active', 'complete'].includes(state.status);
}

let selectedChat = 'current';
const sampleRooms = [
  {
    id: 'pc',
    avatar: 'seoyeon',
    name: ['서연 호스트', 'ソヨン ホスト'],
    title: ['PC방 팀 게임 · 13:30 회차', 'PCバンでチーム戦 · 13:30回'],
    message: ['홍대입구역 3번 출구 앞에서 만나요!', '弘大入口駅3番出口の前で待ち合わせましょう！'],
  },
  {
    id: 'pottery',
    avatar: 'mina',
    name: ['민아 호스트', 'ミナ ホスト'],
    title: ['성수 도자기 컵 · 14:00 회차', '聖水 陶芸カップ作り · 14:00回'],
    message: ['공방 앞치마는 모두 준비해 두었어요.', '工房のエプロンはすべてご用意しています。'],
  },
  {
    id: 'market',
    avatar: 'hana',
    name: ['하나 호스트', 'ハナ ホスト'],
    title: ['망원시장 간식 · 14:30 회차', '望遠市場食べ歩き · 14:30回'],
    message: ['추천 간식 2종 외에 알레르기 있으시면 알려주세요.', 'おすすめ2種のほか、アレルギーがあれば教えてください。'],
  },
];

function chats() {
  const a = data.find(x => x.id === (state.activity || state.selected)) || data[0];
  const langIdx = state.lang === 'ja' ? 1 : 0;
  return `<section class="screen narrow">
    ${intro('CHAT', t('채팅', 'チャット'), t('예약이 확정된 호스트와 집합 안내를 나눠요.', '予約が確定したホストと集合案内をやり取りできます。'))}
    ${
      canChat()
        ? `<button class="chat-room" data-chat-room="current">${avatar(partner(), state.role === 'jp' ? 'seoyeon' : 'mio')}<span class="chat-room-copy"><strong>${esc(title(a))}</strong><small>${esc(partner())} · ${states()[state.status]}</small><small>${esc(state.messages.length ? state.messages[state.messages.length - 1] : t('대화를 열고 집합 장소와 이용 안내를 확인해요.', 'チャットを開いて集合場所と案内を確認しましょう。'))}</small></span></button>`
        : `<div class="chat-empty">${icon('chats')}<h2>${t('아직 대화방이 없어요', 'まだチャットルームがありません')}</h2><p>${t('체험 예약이 확정되면 호스트와의 안내 대화방이 열려요. 신청 중인 예약은 마이에서 확인할 수 있어요.', '体験予約が確定するとホストとの案内チャットが開きます。申請中の予約はマイページで確認できます。')}</p><button class="primary" data-go="applications">${t('신청·예약 내역 보기', '申請・予約履歴を見る')}</button></div>`
    }
    <div class="sample-rooms">
      ${sampleRooms
        .map(
          r =>
            `<button class="chat-room" data-chat-room="${r.id}">${avatar(r.name[langIdx], r.avatar)}<span class="chat-room-copy"><strong>${esc(r.title[langIdx])}</strong><small>${esc(r.name[langIdx])}</small><small>${esc(r.message[langIdx])}</small></span></button>`
        )
        .join('')}
    </div>
  </section>`;
}

function chat() {
  if (selectedChat === 'current' && !canChat()) return chats();
  const langIdx = state.lang === 'ja' ? 1 : 0;
  const room = sampleRooms.find(x => x.id === selectedChat);
  const who = room ? room.name[langIdx] : partner();
  const messages = room ? state.sampleMessages?.[room.id] || [] : state.messages;
  return `<section class="conversation">
    <header class="conversation-head">
      <button data-go="chats" aria-label="${t('채팅 목록', 'チャット一覧')}">${icon('back')}</button>
      ${avatar(who, room?.avatar ?? (state.role === 'jp' ? 'seoyeon' : 'mio'), 'conversation-avatar')}
      <div>
        <h1>${esc(who)}</h1>
        <small>${room ? esc(room.title[langIdx]) : esc(title(data.find(x => x.id === (state.activity || state.selected)) || data[0]))}</small>
      </div>
      <button data-go="chatInfo">${t('예약 정보', '予約情報')}</button>
    </header>
    <div class="conversation-log" role="log" aria-label="${t('대화 내용', 'メッセージ履歴')}">
      <p class="chat-date">${room ? t('호스트 안내 예시', 'ホスト案内サンプル') : t('예약 대화', '予約チャット')}</p>
      <div class="bubble">${room ? esc(room.message[langIdx]) : t('안녕하세요! 역 출구 앞에서 만나서 같이 이동할게요.', 'こんにちは！駅の出口前で待ち合わせて一緒に移動しましょう。')}</div>
      <div class="bubble mine">${t('감사합니다! 시간에 맞춰 도착할게요.', 'ありがとうございます！時間に合わせて伺います。')}</div>
      ${messages.map(m => `<div class="bubble mine">${esc(m)}</div>`).join('')}
    </div>
    <form id="chatForm" class="conversation-compose">
      <input name="message" aria-label="${t('메시지', 'メッセージ')}" placeholder="${t('메시지 입력', 'メッセージを入力')}" autocomplete="off" required maxlength="500">
      <button class="primary" type="submit">${t('전송', '送信')}</button>
    </form>
  </section>`;
}

function chatInfo() {
  const langIdx = state.lang === 'ja' ? 1 : 0;
  if (selectedChat !== 'current') {
    const room = sampleRooms.find(x => x.id === selectedChat);
    if (!room) return chats();
    return `<section class="screen">${backButton()}<h1>${esc(room.title[langIdx])}</h1><div class="panel"><p>${t(`${room.name[0]}와의 예약 안내 대화 예시입니다.`, `${room.name[1]}との予約案内チャットサンプルです。`)}</p></div><button class="secondary" data-go="chat">${t('대화로 돌아가기', 'チャットに戻る')}</button></section>`;
  }
  if (!canChat()) return chats();
  return `<section class="screen narrow">${backButton()}<h1>${t('예약 정보', '予約情報')}</h1><div class="panel"><div class="section-title"><h3>${t('예약 상세', '予約詳細')}</h3><span class="pill">v${state.version}</span></div>${plan()}</div><button class="primary wide" data-go="applications">${t('신청·예약 내역 확인하기', '申請・予約履歴を確認する')}</button><button class="inline-link" style="margin-top:18px" data-go="safety">${t('취소·안전 도움', 'キャンセル・安全サポート')}</button></section>`;
}

function guide() {
  const x = item();
  return `<section class="screen narrow">
    ${backButton()}
    ${intro('EXPERIENCE · LOCAL GUIDE', t('처음이어도<br>함께라면 괜찮아요.', '初めてでも、<br>一緒なら大丈夫。'), title(x))}
    <div class="timeline">${(state.lang === 'ja' ? x.jpguide : x.guide).map((s, i) => `<article><div class="eyebrow">STEP 0${i + 1}</div><p>${s}</p></article>`).join('')}</div>
    <div class="panel purple">
      <div class="eyebrow">A LITTLE CONVERSATION</div>
      <h3 style="margin-top:13px">${t('“어떤 메뉴를 제일 좋아해요?”', '「どのメニューが一番好きですか？」')}</h3>
      <p class="muted">${t('どのメニューが一番好きですか？', '어떤 메뉴를 제일 좋아해요?')}</p>
      <p class="small" style="margin-top:13px">${t('호스트가 한국어·일본어로 주문을 돕고 자연스러운 대화를 이어 드려요.', 'ホストが韓国語・日本語で注文をサポートし、自然な会話を広げます。')}</p>
    </div>
    <button class="primary wide" data-action="join">${t(`${formatWon(x.price)} · 이 체험 예약하기`, `${formatWon(x.price)} · この体験を予約する`)}</button>
  </section>`;
}

function memory() {
  return `<section class="screen narrow">${intro('MEMORY · SEOUL, WITH YOU', t('함께한 서울의<br>한 페이지.', '一緒に過ごしたソウルの、<br>一ページ。'), t('작은 일상이 특별한 추억이 되었어요.', '小さな日常が、特別な思い出になりました。'))}<div class="panel"><div class="card-art wire-media" style="height:220px"><span>MEMORY IMAGE</span></div><div class="eyebrow" style="margin-top:20px">${esc(state.date)} · ${areaOf(item())}</div><h2 style="margin-top:12px">${title(item())}</h2><p class="muted" style="margin-top:6px">with ${partner()} · ${'★'.repeat(state.rating || 5)}</p><p class="review-body" style="margin-top:20px">${esc(recordReviewOf(state.record) || t('함께한 첫걸음을 기록했어요.', '一緒に踏み出した最初の一歩を記録しました。'))}</p><span class="pill" style="margin-top:20px">${t('나만 보기', '自分のみ')}</span></div><button class="primary wide" data-go="discover">${t('다음 첫걸음 발견하기', '次の一歩を見つける')}</button></section>`;
}

function saved() {
  const savedItems = data.filter(x => state.saved.includes(x.id));
  return `<section class="screen archive-screen">
    ${backButton()}
    ${intro('YOUR LIBRARY', t('꺼내 보고 싶은 서울.', 'また開きたいソウル。'), t('저장한 체험을 나만의 폴더에 모았어요.', '保存した体験を自分のフォルダに。'))}
    <div class="archive-folder">
      <div class="archive-tab">${t(`저장한 체험 ${savedItems.length}개`, `保存した体験 ${savedItems.length}件`)}</div>
      ${savedItems.length
        ? `<div class="archive-stack">${savedItems.map((x, i) => `<article class="archive-item" style="--archive-order:${i}">
          <button class="archive-open" data-item="${x.id}">
            ${experiencePhoto(x.id, 'archive-photo', '')}
            <span class="archive-copy"><small>${areaOf(x)} · ${formatWon(x.price)}</small><strong>${title(x)}</strong></span>
          </button>
          ${saveButton(x.id)}
        </article>`).join('')}</div>`
        : `<div class="archive-empty"><span aria-hidden="true">✳</span><h2>${t('아직 비어 있는 폴더', 'まだ空のフォルダ')}</h2><p>${t('마음에 드는 서울의 체험을 저장해 보세요.', '気になるソウルの体験を保存しよう。')}</p></div>`}
    </div>
    <button class="secondary wide" data-go="discover">${t('체험 둘러보기', '体験を探す')}</button>
  </section>`;
}

function my() {
  const activeAxis = hobbyAxisById(state.hobby);
  return `<section class="screen narrow">
    <div class="my-header">
    ${intro(
      'MY · YOUR FIRST STEPS',
      t('안녕하세요,<br>' + esc(state.profile ? state.nickname : '새로운 여행자') + ' 님.', 'こんにちは、<br>' + esc(state.profile ? state.nickname : '旅人') + 'さん。'),
      t('당신의 속도로, 당신만의 서울을 만나세요.', '自分のペースで、自分だけのソウルに出会おう。')
    )}
    ${avatar(state.profile ? state.nickname : t('여행자', '旅人'), boardPreview ? 'mio' : '', 'my-avatar')}
    </div>
    <div class="panel">
      <div class="plan-row"><span>${t('참여자', '参加者')}</span><strong>${state.role === 'jp' ? t('일본인 여행자', '日本人旅行者') : t('한국인 참여자', '韓国人参加者')}</strong></div>
      <div class="plan-row"><span>${t('프로필', 'プロフィール')}</span><strong>${state.profile ? (live ? t('프로필 설정됨', '設定済み') : t('데모 프로필 설정됨', 'デモ設定済み')) : t('둘러보는 중', '閲覧中')}</strong></div>
      <div class="plan-row"><span>${t('맞춤 취향 정렬', 'おすすめ並び替え')}</span><strong>${activeAxis ? hobbyLabel(activeAxis) : t('기본 순서', 'デフォルト順')}</strong></div>
      <div class="actions">
        ${
          live && !state.authenticated
            ? `<button class="secondary" data-go="login">${t('이메일로 로그인', 'メールでログイン')}</button>`
            : `<button class="secondary" data-go="profile">${t('프로필 설정', 'プロフィール設定')}</button>${live ? `<button class="secondary" data-action="logout">${t('로그아웃', 'ログアウト')}</button>` : ''}`
        }
      </div>
    </div>
    <div class="panel">
      <h3>${t('언어 설정', '表示言語')}</h3>
      <div class="locale">
        <button data-lang="ko" class="${state.lang === 'ko' ? 'selected' : ''}">한국어</button>
        <button data-lang="ja" class="${state.lang === 'ja' ? 'selected' : ''}">日本語</button>
      </div>
    </div>
    ${state.record ? `<button class="secondary wide" data-go="memory">${t('나의 경험 기록 보기', '自分の体験記録')}</button>` : ''}
    <div class="actions">
      <button class="secondary wide" data-go="applications">${t('신청·예약 내역', '申請・予約履歴')}</button>
      <button class="secondary wide" data-go="saved">${t('스크랩한 체험', '保存した体験')}</button>
    </div>
  </section>`;
}

function safety() {
  return `<section class="screen narrow">${backButton()}${intro('SAFETY · YOUR CHOICE COMES FIRST', t('언제든 멈춰도<br>괜찮아요.', 'いつでも、<br>やめて大丈夫。'), t('불편하다면 활동을 중단하고 안전한 장소로 이동하세요.', '不安なら体験を中止し、安全な場所へ移動してください。'))}<div class="panel"><h3>${t('예약 취소 안내', '予約キャンセル案内')}</h3><p class="small muted" style="margin-top:10px">${t('예약 취소 및 변경은 마이의 신청·예약 내역에서 확인할 수 있어요.', '予約のキャンセル・変更はマイページの申請・予約履歴から確認できます。')}</p><button class="secondary wide" style="margin-top:18px" data-go="applications">${t('신청·예약 내역으로 이동', '申請・予約履歴へ戻る')}</button></div><form id="reportForm" class="panel"><h3>${t('신고 및 안전 문의', '通報・安全サポート')}</h3><label class="field"><span>${t('사유', '理由')}</span><select name="reason"><option>${t('불편한 언행', '不快な言動')}</option><option>${t('일정·비용 불일치', '日時・費用の不一致')}</option><option>${t('기타', 'その他')}</option></select></label><label class="field"><span>${t('내용 (선택)', '内容（任意）')}</span><textarea name="report" maxlength="500"></textarea></label><div class="notice">${t('시연 환경에서는 실제 운영팀으로 전송되지 않습니다.', 'デモ環境では実際の運営チームへは送信されません。')}</div><button class="danger wide" type="submit">${t('데모 문의 접수', 'デモ報告を送信')}</button></form></section>`;
}

const liveForms = new Set(['loginForm', 'verifyForm', 'profileForm']);
const accountViews = new Set(['profile', 'applicationDone', 'applications']);
const loginDestinations = new Set(['profile', 'experienceApply', 'applications']);
const loginReturnKey = 'sfs-login-return-v1';
let returningByEmail = live && (previewParams.has('code') || previewParams.has('error_code'));
let liveUserId = null,
  authRevision = 0,
  authReady = false,
  authError = false,
  watchingAuth = false;
let applicationRows = null,
  applicationError = false,
  loadingApplications = false,
  applicationRevision = 0;
let bookingDraft,
  bookingSending = false,
  cancellingBooking = null;
let paymentDraft;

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
    const { data: profileRow, error } = await client
      .from('profiles')
      .select('nickname,language,interest')
      .eq('user_id', user.id)
      .maybeSingle();
    if (revision !== authRevision) return false;
    authError = Boolean(error);
    if (profileRow) Object.assign(state, profileRow, { profile: true });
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
    const {
      data: { session },
      error,
    } = await client.auth.getSession();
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
    return `<section class="screen narrow">${backButton()}<div class="panel" role="status">${
      authError
        ? t('계정 정보를 불러오지 못했어요.', 'アカウント情報を読み込めませんでした。')
        : t('계정 정보를 확인하고 있어요.', 'アカウント情報を確認しています。')
    }</div>${authError ? `<button class="secondary" data-action="retryAccount">${t('다시 시도', '再試行')}</button>` : ''}</section>`;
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
    const { data: rows, error } = await client
      .from('experience_applications')
      .select('id,experience_id,requested_date,requested_time,people,status,slot_id,meeting_place,meeting_place_ja')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .order('id', { ascending: false });
    if (error) throw error;
    if (revision !== applicationRevision) return;
    applicationRows = rows.map(row => {
      const exp = data.find(x => x.id === row.experience_id);
      return {
        id: row.id,
        experienceId: row.experience_id,
        date: row.requested_date,
        time: row.requested_time,
        people: row.people,
        unitPrice: exp?.price || 0,
        totalPrice: (exp?.price || 0) * Number(row.people || 1),
        status: row.status,
        slotId: row.slot_id,
        place: row.meeting_place,
        placeJa: row.meeting_place_ja,
      };
    });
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
  const booking =
    destination === 'experienceApply' && bookingDraft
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
  if (!state.email) {
    go('login');
    return;
  }
  if (Date.now() < state.resendAt) {
    toast(t('잠시 후 다시 요청해 주세요.', 'しばらくしてから再送してください。'));
    return;
  }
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
      failure = t(
        '인증 메일을 보내지 못했어요. 이메일을 확인하고 잠시 후 다시 시도해 주세요.',
        '認証メールを送信できませんでした。アドレスを確認して再試行してください。'
      );
      await sendLiveCode(values.get('email').trim());
      if (route === 'login') go('verify');
      return;
    }
    if (form.id === 'verifyForm') {
      if (!state.email) {
        go('login');
        return;
      }
      failure = t('코드가 일치하지 않거나 만료됐어요. 다시 확인해 주세요.', 'コードが一致しないか、期限切れです。もう一度ご確認ください。');
      const client = await getSupabase();
      const {
        data: { user },
        error,
      } = await client.auth.verifyOtp({ email: state.email, token: values.get('code'), type: 'email' });
      if (error) throw error;
      try {
        localStorage.removeItem(loginReturnKey);
      } catch {}
      const ready = await loadAccount(client, user);
      if (route === 'verify') {
        const destination = state.afterLogin || 'discover';
        if (ready && state.profile) state.afterLogin = null;
        go(ready && state.profile ? destination : 'profile');
      }
      return;
    }

    if (!authReady || !liveUserId) {
      render();
      return;
    }
    if (form.id === 'profileForm') {
      if (profileStep === 0) {
        const nickname = values.get('nickname').trim();
        if (!nickname) {
          toast(t('이름을 입력해 주세요.', '名前を入力してください。'));
          return;
        }
        state.nickname = nickname;
      } else if (profileStep === 1) {
        state.language = values.get('language');
      } else {
        const userId = liveUserId;
        const interest = values.get('interest');
        const client = await getSupabase();
        const { error } = await client.from('profiles').upsert({
          user_id: userId,
          nickname: state.nickname,
          language: state.language,
          interest,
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
    toast(t('로그아웃하지 못했어요. 다시 시도해 주세요.', 'ログアウトできませんでした。もう一度お試しください。'));
  }
}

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

function homeCard(x, index) {
  return `<article class="home-experience cover-${experienceCovers[x.id] ?? 'gray'}">
    <button class="home-card-open" data-item="${x.id}">
      <div class="home-card-copy">
        <div class="card-top-meta">
          <span class="small">${t(x.category === 'food' ? '먹기' : x.category === 'make' ? '만들기' : '놀기', x.category === 'food' ? '食べる' : x.category === 'make' ? '作る' : '遊ぶ')} · ${areaOf(x)}</span>
          <span class="card-lang-pill">${esc(languageOf(x.language))}</span>
        </div>
        <h2>${title(x)}</h2>
        <p>${desc(x)}</p>
        <div class="card-included">${t('포함', '含む')}: ${includedOf(x)}</div>
        <div class="card-price-row">
          <strong class="card-price">${formatWon(x.price)}<small>${t(' / 1인', ' / 1名')}</small></strong>
          <span class="card-seat-inline">${durationOf(x)} · ${seatBadgeText(x.seatsLeft, x.capacity)}</span>
        </div>
      </div>
      ${experiencePhoto(x.id, 'home-image', '', { eager: index === 0 })}
    </button>
    ${saveButton(x.id)}
  </article>`;
}

function discover() {
  const filtered = featuredExperiences.filter(x => state.category === 'all' || x.category === state.category);
  const list = sortExperiences(filtered);
  const activeAxis = hobbyAxisById(state.hobby);
  const sortBadgeLabel = activeAxis
    ? t(`${hobbyLabel(activeAxis)} 순 정렬`, `${hobbyLabel(activeAxis)} 順`)
    : t('취향별 맞춤 정렬 설정하기', '好みに合わせて並び替え');

  return `<section class="screen discover-screen">
    <div class="screen-title-row"><h1>${t('오늘, 서울의<br>어떤 장면을 만날까요?', '今日、ソウルの<br>どんな場面に出会う？')}</h1></div>
    <p class="discover-lede">${t('평범한 일상을 특별한 한 장으로.', 'いつもの日常を、特別な一枚に。')}</p>
    <div class="sort-badge-row">
      <button type="button" class="sort-badge ${activeAxis ? 'has-hobby' : ''}" data-action="openOnboarding" aria-label="${t('취향 정렬 변경', '好みの並び替えを変更')}">
        <span class="sort-badge-main">${icon('sliders')}<span>${esc(sortBadgeLabel)}</span></span>
        ${activeAxis ? `<span class="sort-badge-change">${t('변경', '変更')}</span>` : ''}
      </button>
    </div>
    <div class="chips" role="group" aria-label="${t('체험 카테고리', '体験カテゴリー')}">
      ${[
        ['all', '전체', 'すべて'],
        ['food', '먹기', '食べる'],
        ['play', '놀기', '遊ぶ'],
        ['make', '만들기', '作る'],
      ]
        .map(
          ([id, k, j]) =>
            `<button class="chip ${state.category === id ? 'active' : ''}" data-category="${id}" aria-pressed="${state.category === id}">${t(k, j)}</button>`
        )
        .join('')}
    </div>
    <div class="home-carousel editorial-rail" tabindex="0" role="region" aria-label="${t('옆으로 넘겨보는 서울 체험', '横にスワイプして見るソウル体験')}">
      ${list.map(homeCard).join('')}
    </div>
    <div class="editorial-pagination" role="group" aria-label="${t('체험 카드 선택', '体験カードの選択')}">
      ${list.map((x, index) => `<button type="button" class="editorial-dot" data-carousel-index="${index}" aria-label="${esc(title(x))}"></button>`).join('')}
    </div>
    <section class="home-personal">
      <div class="section-title">
        <h2>${t('함께한 순간', '一緒に過ごした時間')}</h2>
        <button class="inline-link" data-action="openCommunityFeed">${t('모두 보기', 'すべて見る')}</button>
      </div>
      <div class="feed-gallery">${outingPosts().slice(0, 4).map(outingCard).join('')}</div>
    </section>
    <div class="notice">${t('모든 체험은 한국인 진행자 1명과 유료 정원 최대 4명의 소규모 예약제로 운영됩니다. 예약 확정 후 집합 장소와 이용 방법을 일본어·한국어로 안내해요.', 'すべての体験は韓国人ホスト1名＋最大4名の少人数予約制です。予約確定後、集合場所と利用方法を日本語・韓国語でご案内します。')}</div>
  </section>`;
}

let featuredExperienceId;

function scrollToCover(rail, cover, behavior = 'instant') {
  rail.scrollTo({
    left: cover.offsetLeft - (rail.clientWidth - cover.offsetWidth) / 2,
    behavior,
  });
}

function setupExperienceCarousel() {
  const rail = $('.editorial-rail');
  const covers = [...rail.querySelectorAll('.home-experience')];
  const dots = [...document.querySelectorAll('.editorial-dot')];
  if (!covers.length) return;
  const coverId = cover => cover.firstElementChild.dataset.item;
  const selected = covers.find(cover => coverId(cover) === featuredExperienceId) || covers[0];
  let frame;
  const updatePagination = () => {
    frame = null;
    if (!rail.isConnected) return;
    const center = rail.scrollLeft + rail.clientWidth / 2;
    const distance = cover => Math.abs(cover.offsetLeft + cover.offsetWidth / 2 - center);
    const nearest = covers.reduce((a, b) => distance(a) <= distance(b) ? a : b);
    featuredExperienceId = coverId(nearest);
    const current = covers.indexOf(nearest);
    dots.forEach((dot, index) => dot.setAttribute('aria-current', String(index === current)));
  };
  scrollToCover(rail, selected);
  updatePagination();
  rail.addEventListener('scroll', () => {
    frame ??= requestAnimationFrame(updatePagination);
  }, { passive: true });
}

function outingPosts(includePersonal = true) {
  const posts = [
    {
      name: 'Sora',
      avatar: 'sora',
      experienceId: 'market',
      activity: ['망원시장 간식 산책', '望遠市場でおやつ食べ歩き'],
      date: '2026-11-22',
      body: [
        '진행자 추천 떡볶이와 꽈배기를 함께 맛보며 시장 주문법도 익혔어요.',
        'ホストおすすめのトッポッキとクァベギを味わい、市場での注文も体験できました。',
      ],
      tag: ['체험 후기 예시', '体験レポート例'],
    },
    {
      name: 'Mina',
      avatar: 'mina',
      experienceId: 'key',
      activity: ['동대문 키링 만들기', '東大門キーリング作り'],
      date: '2026-11-21',
      body: [
        '좋아하는 색 파츠를 고르고 서로의 취향 이야기를 나누며 완성했어요.',
        '好きな色のパーツを選びながら、お互いの好みを話して仕上げました。',
      ],
      tag: ['체험 후기 예시', '体験レポート例'],
    },
    {
      name: 'Yuki',
      avatar: 'yuki',
      experienceId: 'pc',
      activity: ['홍대 PC방 팀 게임 & 라면', '弘大PCバンでチーム戦＆ラーメン'],
      date: '2026-11-20',
      body: [
        '자리에서 직접 라면을 주문해 본 게 제일 신기하고 재미있었어요!',
        '席からそのままラーメンを注文できたのが新鮮で一番楽しかったです！',
      ],
      tag: ['체험 후기 예시', '体験レポート例'],
    },
    {
      name: 'Ren',
      avatar: 'ren',
      experienceId: 'pottery',
      activity: ['성수 도자기 컵 공방', '聖水 陶芸カップ作り'],
      date: '2026-11-19',
      body: [
        '조금 삐뚤빼뚤하지만 직접 만든 컵이라 서울 여행 최고의 기념품이 됐어요.',
        '少し不格好でも自分で作ったカップはソウル旅行最高の思い出になりました。',
      ],
      tag: ['체험 후기 예시', '体験レポート例'],
    },
    {
      name: 'Hana',
      avatar: 'hana',
      experienceId: 'meal',
      activity: ['망원 동네 백반집 한 끼', '望遠の街の定食屋ランチ'],
      date: '2026-11-18',
      body: [
        '혼자서는 들어가기 망설였던 동네 백반집에서 집밥처럼 든든하게 먹었어요.',
        '一人では入りづらかった地元の定食屋で、家庭料理のように美味しくいただきました。',
      ],
      tag: ['체험 후기 예시', '体験レポート例'],
    },
  ];
  const langIdx = state.lang === 'ja' ? 1 : 0;
  const localized = posts.map(p => ({
    ...p,
    activity: p.activity[langIdx],
    body: p.body[langIdx],
    tag: p.tag[langIdx],
  }));
  return includePersonal && state.record
    ? [
        {
          name: state.nickname || 'Mio',
          avatar: boardPreview ? 'mio' : '',
          experienceId: state.record.activity,
          activity: title(data.find(x => x.id === state.record.activity) || item()),
          date: state.record.date || seoulDay(),
          body: recordReviewOf(state.record) || t('함께 나눈 순간을 기록했어요.', '一緒に過ごした瞬間を記録しました。'),
          tag: t('나의 기록', '自分の記録'),
        },
        ...localized,
      ]
    : localized;
}

function outingCard(post, index) {
  return `<article class="panel outing-card">
    <a class="feed-open" href="#feedDetail" data-feed="${index}" aria-label="${esc(post.activity)} ${t('게시물 읽기', '記事を読む')}">
      ${experiencePhoto(post.experienceId, 'outing-image', '')}
      <div class="feed-card-copy">
        <div class="feed-author-row">
          ${avatar(post.name, post.avatar)}
          <div><strong>${esc(post.name)}</strong><small>${esc(post.date)} · ${esc(post.tag)}</small></div>
        </div>
        <h3>${esc(post.activity)}</h3>
        <p>${esc(post.body)}</p>
      </div>
    </a>
  </article>`;
}

function community() {
  const sampleQuestions = [
    {
      title: t('예약 확정 후 집합 장소는 어떻게 안내받나요?', '予約確定後、集合場所はどのように案内されますか？'),
      body: t(
        '처음 가는 동네라 길을 헤맬까 걱정돼요. 일본어로도 안내해 주시나요?',
        '初めてのエリアなので迷わないか心配です。日本語でも案内してもらえますか？'
      ),
      label: t('예약 안내 질문', '予約案内についての質問'),
    },
    {
      title: t('PC방 팀 게임 체험은 게임 초보자도 참여할 수 있나요?', 'PCバンチーム戦はゲーム初心者でも参加できますか？'),
      body: t(
        '자리에서 라면 주문하는 걸 꼭 해보고 싶은데 게임 실력이 부족해도 괜찮을까요?',
        '席からラーメンを注文してみたいのですが、ゲーム初心者でも大丈夫でしょうか？'
      ),
      label: t('체험 질문', '体験についての質問'),
    },
  ];
  const questions = [
    ...state.questions.map(x => ({
      title: esc(x.title),
      body: esc(x.body),
      label: t('내 질문', '自分の質問'),
    })),
    ...sampleQuestions,
  ];
  return `<section class="screen">
    ${intro('COMMUNITY', t('서로의 경험을 나눠요', 'みんなの体験をシェア'), t('질문을 올리거나, 함께 체험했던 순간을 둘러보세요.', '質問を投稿したり、体験レポートを見てみよう。'))}
    <div class="tab-line">
      ${[
        ['feed', t('피드', 'フィード')],
        ['questions', t('질문', '質問')],
      ]
        .map(([id, label]) => `<button data-community-tab="${id}" class="${communityTab === id ? 'active' : ''}">${label}</button>`)
        .join('')}
    </div>
    ${
      communityTab === 'feed'
        ? `<div class="section-title"><h2>${t('같이 체험한 피드', '体験フィード')}</h2></div><div class="feed-gallery">${outingPosts().map(outingCard).join('')}</div>`
        : `<div class="section-title"><h2>${t('최근 질문', '最近の質問')}</h2></div>${questions
            .map(
              q =>
                `<article class="panel question-card"><span class="small muted">${q.label}</span><h3 style="margin-top:8px">${q.title}</h3><p style="margin-top:8px">${q.body}</p><div class="small muted" style="margin-top:12px">${t('답변 0 · 질문 예시', '回答 0 · 質問サンプル')}</div></article>`
            )
            .join('')}`
    }
  </section>`;
}

function questionWrite() {
  return `<section class="screen narrow question-write">
    <button class="back" data-go="community">${icon('back')} ${t('질문 목록', '質問一覧')}</button>
    ${intro('COMMUNITY', t('질문 작성', '質問を書く'), t('서울 체험에서 궁금했던 것을 물어보세요.', 'ソウル体験で気になることを聞いてみましょう。'))}
    <form id="questionForm" class="panel">
      <label class="field"><span>${t('질문 제목', '質問タイトル')}</span><input name="title" maxlength="80" required placeholder="${t('예: 도자기 컵은 일본으로 배송할 수 있나요?', '例：陶芸カップは日本へ配送できますか？')}"></label>
      <label class="field"><span>${t('질문 내용', '質問内容')}</span><textarea name="body" maxlength="400" required placeholder="${t('궁금한 내용을 적어주세요', '気になることを書いてください')}"></textarea></label>
      <button class="primary wide" type="submit">${t('질문 올리기', '質問を投稿する')}</button>
    </form>
  </section>`;
}

function feedDetail() {
  const post = outingPosts()[state.selectedFeed || 0];
  if (!post) return community();
  return `<article class="screen feed-detail">
    ${backButton()}
    <p class="eyebrow">${t('함께 체험했던 순간', '一緒に体験した瞬間')}</p>
    <h1>${esc(post.activity)}</h1>
    <div class="feed-author-row">${avatar(post.name, post.avatar)}<p class="muted">${esc(post.name)} · ${esc(post.date)}</p></div>
    ${experiencePhoto(post.experienceId, 'feed-cover', post.activity, { eager: true })}
    <div class="feed-prose">
      <p>${esc(post.body)}</p>
      <h2>${t('함께 발견한 것들', '一緒に見つけたこと')}</h2>
      <p>${t('처음에는 낯선 주문 방식이 걱정됐지만, 한국인 진행자가 옆에서 일본어로 차근차근 설명해 주어 금세 편안해졌어요. 소규모라 서로의 취향을 자연스럽게 이야기할 수 있었습니다.', '最初は注文方法に少し緊張しましたが、韓国人ホストが日本語で丁寧に案内してくれたのですぐにリラックスできました。少人数なので自然に会話が弾みました。')}</p>
      <h2>${t('다음에 참여한다면', 'これから参加する方へ')}</h2>
      <p>${t('기본 포함 항목 외에도 추가 주문하고 싶은 메뉴가 있는지 미리 생각해 가면 더 알차게 즐길 수 있어요. 회차 시작 10분 전까지 집합 장소에 도착하면 여유롭습니다.', '基本項目以外にも追加で頼みたいものがあるか考えておくとさらに楽しめます。開始10分前までに集合場所へ着くと安心です。')}</p>
    </div>
    <button class="secondary" data-go="community">${t('피드 목록 보기', 'フィード一覧を見る')}</button>
  </article>`;
}

/* === Booking Calendar, Slots, Cancellation & Payment Demo (v2 + 11/29 finalized operations sync) === */
function setBookingDraft(experienceId, restored = {}) {
  const current = monthOf(seoulDay());
  const month =
    /^\d{4}-(0[1-9]|1[0-2])-01$/.test(restored?.month) && restored.month >= current
      ? restored.month
      : current;
  const date = typeof restored?.date === 'string' && monthOf(restored.date) === month ? restored.date : '';
  const count = restored?.people;
  const people = Number.isInteger(count) && count >= 1 && count <= demoSessionCapacity ? count : 1;
  bookingDraft = {
    experienceId,
    month,
    date,
    people,
    slotId: date && typeof restored.slotId === 'string' ? restored.slotId : '',
    slots: null,
    error: false,
  };
}

function keepAvailableSelection(draft) {
  if (!draft.slots?.length) {
    draft.date = '';
    draft.slotId = '';
    return;
  }
  if (!draft.date || !draft.slots.some(slot => slotDay(slot) === draft.date)) {
    const firstOpen = draft.slots.find(slot => slot.remaining >= draft.people) || draft.slots[0];
    draft.date = firstOpen ? slotDay(firstOpen) : '';
  }
  if (!draft.slots.some(slot => slot.id === draft.slotId && slotDay(slot) === draft.date && slot.remaining >= draft.people)) {
    const firstSlot = draft.slots.find(slot => slotDay(slot) === draft.date && slot.remaining >= draft.people);
    draft.slotId = firstSlot ? firstSlot.id : '';
  }
}

async function readBookingSlots(draft) {
  draft.loading = true;
  try {
    const client = await getSupabase();
    const { data: slots, error } = await client.rpc('list_experience_slots', {
      p_experience_id: draft.experienceId,
      p_from: draft.month,
      p_to: monthOffset(draft.month, 1),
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
  const accountStep = boardPreview ? 'checkout' : !state.authenticated ? 'login' : !state.profile ? 'profile' : 'book';
  return `<section class="screen narrow booking-screen">
    ${backButton()}
    <h1>${t('예약 가능한 일정', '予約できる日程')}</h1>
    <div class="panel apply-summary-card" style="margin-top:8px">
      <div class="apply-summary-head">
        <h2>${title(experience)}</h2>
        <strong>${formatWon(experience.price)}<small>${t(' / 1인', ' / 1名')}</small></strong>
      </div>
      <p class="small muted">${areaOf(experience)} · ${durationOf(experience)} · ${esc(languageOf(experience.language))} · ${t('서울 시간 기준', 'ソウル時間基準')}</p>
      <div class="apply-included-pill">${t('참가비 포함', '参加費に含まれるもの')}: <strong>${includedOf(experience)}</strong></div>
    </div>
    ${bookingCalendar(bookingDraft, state.lang, accountStep, bookingSending, experience)}
  </section>`;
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
  if (!boardPreview && (!state.authenticated || (live && !liveUserId) || !state.profile)) {
    state.afterLogin = 'experienceApply';
    go(state.authenticated ? 'profile' : 'login');
    return;
  }

  const experience = data.find(x => x.id === draft.experienceId) || item();

  if (!live) {
    if (state.applications?.some(row => row.slotId === slot.id && ['pending', 'confirmed'].includes(row.status))) {
      toast(t('이미 같은 일정에 신청했어요.', '同じ日程に申し込み済みです。'));
      return;
    }
    const selection = {
      experienceId: draft.experienceId,
      date: slotDay(slot),
      time: `${slotTime(slot.starts_at)}:00`,
      endTime: slotTime(slot.ends_at),
      people: draft.people,
      unitPrice: experience.price,
      totalPrice: experience.price * draft.people,
      slotId: slot.id,
      place: slot.meeting_place,
      placeJa: slot.meeting_place_ja,
    };
    if (boardPreview) {
      paymentDraft = selection;
      go('paymentDemo');
    } else {
      recordDemoBooking(selection, 'pending');
      go('applicationDone');
    }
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
    state.lastApplication = {
      experienceId: draft.experienceId,
      date: slotDay(slot),
      time: `${slotTime(slot.starts_at)}:00`,
      people: draft.people,
      unitPrice: experience.price,
      totalPrice: experience.price * draft.people,
      status: 'pending',
    };
    resetApplicationList();
    if (route === 'experienceApply' && bookingDraft === draft) go('applicationDone');
  } catch (error) {
    if (route !== 'experienceApply' || bookingDraft !== draft || userId !== liveUserId) return;
    let message = t('신청하지 못했어요. 잠시 후 다시 시도해 주세요.', '申し込めませんでした。しばらくしてから再試行してください。');
    if (error.code === '23505') message = t('이미 같은 일정에 신청했어요.', '同じ日程に申し込み済みです。');
    if (error.message === 'INVALID_PEOPLE' && draft.people >= 3) {
      message = t(
        '현재 이 회차는 한 번에 최대 2명까지 신청할 수 있어요. 3~4명은 나누어 신청해 주세요.',
        '現在この回は1回あたり最大2名までお申し込みいただけます。3〜4名様は分けてお申し込みください。'
      );
    }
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
  const last = state.lastApplication || (state.applications && state.applications[0]) || null;
  const experience = last ? data.find(x => x.id === last.experienceId) || item() : item();
  const total = last ? last.totalPrice || experience.price * Number(last.people || 1) : experience.price;
  return `<section class="screen narrow booking-screen">
    <h1>${t('예약 신청을 접수했어요', '予約申し込みを<br>受け付けました')}</h1>
    <p class="booking-feedback">${t('운영자가 일정을 확인한 뒤 확정해요. 신청·예약 내역에서 확인해 주세요.', '運営が日程を確認して予約を確定します。申請・予約履歴をご確認ください。')}</p>
    ${
      last
        ? `<div class="panel" style="margin:14px 0">
            <h2 style="margin-bottom:8px">${title(experience)}</h2>
            <div class="plan-row"><span>${t('예약 일정', '予約日時')}</span><strong>${esc(formatBookingDay(last.date, state.lang))} · ${esc(last.time.slice(0, 5))}</strong></div>
            <div class="plan-row"><span>${t('인원', '人数')}</span><strong>${esc(last.people)}${t('명', '名')}</strong></div>
            <div class="plan-row"><span>${t('포함 항목', '含まれるもの')}</span><strong>${includedOf(experience)}</strong></div>
            <div class="plan-row apply-total-row"><span>${t('참가비 합계', '参加費合計')}</span><strong class="apply-total-price">${formatWon(total)}</strong></div>
          </div>`
        : ''
    }
    <div class="actions application-done-actions">
      <button class="primary wide" data-go="applications">${t('신청·예약 내역 보기', '申請・予約履歴を見る')}</button>
      <button class="secondary wide" data-go="discover">${t('다른 체험 둘러보기', 'ほかの体験を探す')}</button>
    </div>
  </section>`;
}

function bookingRow(id) {
  return (live ? applicationRows : state.applications)?.find(row => row.id === id);
}

function recordDemoBooking(selection, status) {
  const rows = state.applications ??= [];
  const booking = { ...selection, id: `demo-booking-${rows.length + 1}`, status };
  rows.unshift(booking);
  state.lastApplication = booking;
  state.activity = selection.experienceId;
  state.date = selection.date;
  state.time = selection.time.slice(0, 5);
  if (selection.place) state.place = selection.place;
  if (selection.placeJa) state.placeJa = selection.placeJa;
  if (status === 'confirmed') state.status = 'confirmed';
  return booking;
}

function paymentDemo() {
  const experience = data.find(exp => exp.id === paymentDraft.experienceId);
  return paymentPreview(paymentDraft, experience, state.lang);
}

function completeDemoPayment() {
  if (!boardPreview || route !== 'paymentDemo' || !paymentDraft || paymentDraft.status === 'confirmed') return;
  const { experienceId, date, slotId, people } = paymentDraft;
  const slot = demoSlots(experienceId, monthOf(date), state.applications).find(slot => slot.id === slotId);
  if (!slot || slot.remaining < people) {
    paymentDraft = null;
    back();
    toast(t('이 시간은 마감됐어요. 다른 시간을 선택해 주세요.', 'この時間は受付を終了しました。別の時間を選んでください。'));
    return;
  }
  paymentDraft = recordDemoBooking(paymentDraft, 'confirmed');
  render();
}

async function cancelBooking(row) {
  if (cancellingBooking || !row.slotId || !['pending', 'confirmed'].includes(row.status) || bookingHasStarted(row)) return;
  if (!window.confirm(t('이 예약을 취소할까요?', 'この予約をキャンセルしますか？'))) return;
  if (!live) {
    row.status = 'cancelled';
    if (paymentDraft === row) paymentDraft = null;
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
    if (userId === liveUserId) {
      toast(t('취소하지 못했어요. 내역을 새로고침한 뒤 확인해 주세요.', 'キャンセルできませんでした。履歴を更新して確認してください。'));
    }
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
      if (bookingDraft.date !== value) {
        bookingDraft.date = value;
        const firstSlot = bookingDraft.slots?.find(s => slotDay(s) === value && s.remaining >= bookingDraft.people);
        bookingDraft.slotId = firstSlot ? firstSlot.id : '';
      }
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
    case 'pay':
      completeDemoPayment();
      break;
  }
}

function applicationTicket(row) {
  const experience = data.find(exp => exp.id === row.experienceId);
  const labels = {
    pending: row.slotId ? t('확정 대기', '確定待ち') : t('접수 완료', '受付済み'),
    confirmed: row.slotId ? t('예약 확정', '予約確定') : t('확정', '確定'),
    declined: t('확정 불가', '確定できませんでした'),
    cancelled: t('취소', 'キャンセル済み'),
  };
  const place = state.lang === 'ja' ? row.placeJa || row.place : row.place;
  const status = labels[row.status] ?? row.status;
  const total = row.totalPrice || (experience ? experience.price * Number(row.people || 1) : 0);
  const action = (name, label) =>
    `<button class="secondary" data-booking-action="${name}" data-value="${esc(row.id)}"${cancellingBooking === row.id ? ' disabled' : ''}>${label}</button>`;
  const actions = [];
  if (row.slotId && ['pending', 'confirmed'].includes(row.status) && !bookingHasStarted(row)) {
    actions.push(action('cancelBooking', t('취소하기', 'キャンセル')));
  }
  if (row.slotId && ['declined', 'cancelled'].includes(row.status)) {
    actions.push(action('pickAnother', t('다른 일정 보기', '別の日程を見る')));
  }
  return `<article class="booking-ticket">
    <div class="booking-ticket-head">
      <span class="booking-status ${Object.hasOwn(labels, row.status) ? row.status : ''}">${esc(status)}</span>
      ${total ? `<strong class="booking-ticket-price">${formatWon(total)}</strong>` : ''}
    </div>
    <h2>${experience ? title(experience) : t('체험', '体験')}</h2>
    <p>${esc(formatBookingDay(row.date, state.lang))} · ${esc(row.time.slice(0, 5))} · ${esc(row.people)}${t('명', '名')}</p>
    ${experience ? `<p style="margin-top:4px">${t('포함', '含む')}: ${includedOf(experience)} · ${esc(languageOf(experience.language))}</p>` : ''}
    ${row.status === 'confirmed' && place ? `<p style="margin-top:4px">${t('만남 장소', '集合場所')}: ${esc(place)}</p>` : ''}
    ${boardPreview && row.status === 'confirmed' ? `<p>${t('모의 결제 완료', '模擬決済完了')}</p>` : ''}
    ${row.slotId ? '' : `<p style="margin-top:4px">${t('희망 일정 신청', '希望日程での申請')}</p>`}
    ${actions.length ? `<div class="booking-ticket-actions">${actions.join('')}</div>` : ''}
  </article>`;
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

const views = {
  experienceApply,
  applicationDone,
  applications,
  paymentDemo,
  feedDetail,
  chatInfo,
  questionWrite,
  chats,
  community,
  login,
  verify,
  discover,
  detail,
  profile,
  chat,
  guide,
  memory,
  saved,
  my,
  safety,
};

let renderedRoute;
function render() {
  if (!Object.hasOwn(views, route)) route = 'discover';
  if (route === 'paymentDemo' && (!boardPreview || !paymentDraft)) replaceRoute(boardPreview ? 'experienceApply' : 'applications');
  if (renderedRoute === 'applications' && route !== 'applications') resetApplicationList();
  const keepCalendarPosition = renderedRoute === route && route === 'experienceApply';
  const focused = keepCalendarPosition ? document.activeElement?.id : null;
  const keepScroll = renderedRoute === route && ['experienceApply', 'discover', 'saved'].includes(route);
  const scrollTop = keepScroll ? $('.shell')?.scrollTop : 0;
  const content = accountView() ?? views[route]();
  renderedRoute = route;
  document.documentElement.lang = state.lang;
  document.title = 'Seoul First Step';

  const activeTab = ['my', 'applications', 'applicationDone', 'paymentDemo', 'saved', 'profile', 'login', 'verify', 'safety', 'memory'].includes(route)
    ? 'my'
    : ['chats', 'chat', 'chatInfo'].includes(route)
      ? 'chats'
      : ['community', 'questionWrite', 'feedDetail'].includes(route)
        ? 'community'
        : 'discover';

  const showOnboarding = route === 'discover' && (onboardingOpen || (!state.onboarded && !boardPreview));

  appContent.innerHTML = shell(content, activeTab);
  if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
  if (scrollTop) $('.shell').scrollTop = scrollTop;
  $('#app').classList.toggle('in-conversation', route === 'chat' && (selectedChat !== 'current' || canChat()));
  $('#app').classList.toggle('in-checkout', route === 'paymentDemo');
  $('#app').classList.toggle('in-experience-detail', route === 'detail');
  $('#app').classList.toggle('has-onboarding', showOnboarding);

  if (route === 'chat') {
    const log = $('.conversation-log');
    if (log) log.scrollTop = log.scrollHeight;
  }
  if (route === 'community' && communityTab === 'questions') {
    appContent.insertAdjacentHTML('beforeend', `<button class="question-fab" data-go="questionWrite" aria-label="${t('질문 작성', '質問を書く')}">+</button>`);
  }
  if (showOnboarding) {
    appContent.insertAdjacentHTML('beforeend', onboardingSheet());
  }
  if (route === 'discover') setupExperienceCarousel();
  save();
}

document.addEventListener('change', event => {
  if (event.target.id !== 'booking-people' || route !== 'experienceApply') return;
  const people = Number(event.target.value);
  if (!Number.isInteger(people) || people < 1 || people > demoSessionCapacity) return;
  bookingDraft.people = people;
  keepAvailableSelection(bookingDraft);
  render();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#app')?.classList.contains('has-onboarding')) {
    state.onboarded = true;
    onboardingOpen = false;
    save();
    render();
  }
});

document.addEventListener('click', e => {
  if (e.target.matches('.onboarding-backdrop')) {
    state.onboarded = true;
    onboardingOpen = false;
    save();
    render();
    return;
  }
  const b = e.target.closest('button,a');
  if (!b) return;

  if (b.dataset.detailAnchor) {
    const heading = document.getElementById(b.dataset.detailAnchor);
    if (!heading) return;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({
      block: 'start',
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
    return;
  }
  if (b.dataset.bookingAction) {
    bookingAction(b, e.detail > 0);
    return;
  }
  if (b.dataset.onboardingLang) {
    state.lang = b.dataset.onboardingLang;
    save();
    render();
    return;
  }
  if (b.dataset.hobby) {
    state.hobby = b.dataset.hobby;
    featuredExperienceId = null;
    save();
    render();
    return;
  }
  if (b.dataset.feed !== undefined) {
    e.preventDefault();
    state.selectedFeed = Number(b.dataset.feed);
    go('feedDetail');
    return;
  }
  if (b.dataset.chatRoom) {
    selectedChat = b.dataset.chatRoom;
    go('chat');
    return;
  }
  if (b.dataset.go) {
    if (b.dataset.go === 'chat' && route !== 'chatInfo') selectedChat = 'current';
    go(b.dataset.go);
    return;
  }
  if (b.dataset.carouselIndex !== undefined) {
    const rail = $('.editorial-rail');
    const cover = rail?.children[Number(b.dataset.carouselIndex)];
    if (cover) scrollToCover(rail, cover, matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth');
    return;
  }
  if (b.dataset.item) {
    const open = () => {
      state.selected = b.dataset.item;
      go('detail');
    };
    const cover = b.closest('.home-experience');
    if (cover) featuredExperienceId = b.dataset.item;
    if (cover && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cover.classList.add('opening-cover');
      document.startViewTransition(open);
    } else {
      open();
    }
    return;
  }
  if (b.dataset.save) {
    const id = b.dataset.save;
    const willSave = !state.saved.includes(id);
    state.saved = willSave ? [...state.saved, id] : state.saved.filter(x => x !== id);
    if (route === 'saved') {
      render();
    } else {
      b.classList.toggle('saved', willSave);
      b.setAttribute('aria-pressed', String(willSave));
      b.setAttribute('aria-label', willSave ? t('저장 취소', '保存を解除') : t('경험 저장', '体験を保存'));
      save();
    }
    toast(t('저장 목록을 업데이트했어요.', '保存リストを更新しました。'));
    return;
  }
  if (b.dataset.lang) {
    state.lang = b.dataset.lang;
    render();
    return;
  }
  if (b.dataset.category) {
    const changed = state.category !== b.dataset.category;
    state.category = b.dataset.category;
    if (changed) featuredExperienceId = null;
    render();
    return;
  }
  if (b.dataset.tab) {
    togetherTab = b.dataset.tab;
    render();
    return;
  }
  if (b.dataset.manageTab) {
    manageTab = b.dataset.manageTab;
    render();
    return;
  }
  if (b.dataset.communityTab) {
    communityTab = b.dataset.communityTab;
    render();
    return;
  }

  switch (b.dataset.action) {
    case 'openOnboarding':
      onboardingOpen = true;
      render();
      break;
    case 'skipOnboarding':
      state.onboarded = true;
      onboardingOpen = false;
      save();
      render();
      break;
    case 'confirmOnboarding':
      state.onboarded = true;
      onboardingOpen = false;
      save();
      render();
      break;
    case 'openCommunityFeed':
      communityTab = 'feed';
      go('community');
      break;
    case 'retryAccount':
      void restoreAccount();
      break;
    case 'resend':
      if (live) {
        void resendLiveCode(b);
        break;
      }
      if (Date.now() < state.resendAt) {
        toast(t('잠시 후 다시 요청해 주세요.', 'しばらくしてから再度お試しください。'));
        return;
      }
      state.codeExpiry = Date.now() + 300000;
      state.resendAt = Date.now() + 30000;
      toast(t('새 데모 코드: 123456 · 5분 유효', '新しいデモコード: 123456 · 5分間有効'));
      break;
    case 'logout':
      if (live) {
        void signOutLive();
        break;
      }
      state.authenticated = false;
      go('login');
      break;
    case 'back':
      back();
      break;
    case 'toggleLang':
      state.lang = state.lang === 'ko' ? 'ja' : 'ko';
      render();
      break;
    case 'join':
      setBookingDraft(state.selected);
      go('experienceApply');
      break;
    case 'reset':
      state = fresh();
      historyStack = [];
      emptyMode = false;
      go('discover');
      toast(t('데모 기록을 초기화했어요.', 'デモ記録をリセットしました。'));
      break;
  }
});

document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  if (!f.checkValidity()) return;
  if (f.id === 'bookingForm') {
    void submitBooking();
    return;
  }
  const values = new FormData(f);
  if (live && liveForms.has(f.id)) {
    void submitLiveForm(f, values);
    return;
  }
  switch (f.id) {
    case 'questionForm':
      if (!values.get('title').trim() || !values.get('body').trim()) {
        toast(t('제목과 내용을 입력해 주세요.', 'タイトルと内容を入力してください。'));
        return;
      }
      state.questions.unshift({
        title: values.get('title').trim(),
        body: values.get('body').trim(),
      });
      communityTab = 'questions';
      go('community');
      break;
    case 'loginForm':
      state.email = values.get('email').trim();
      state.codeExpiry = Date.now() + 300000;
      state.resendAt = Date.now() + 30000;
      go('verify');
      break;
    case 'verifyForm':
      if (Date.now() > state.codeExpiry) {
        toast(t('코드가 만료됐어요. 다시 받아주세요.', 'コードの有効期限が切れました。再送信してください。'));
        return;
      }
      if (values.get('code') !== '123456') {
        toast(t('인증 코드가 일치하지 않아요.', '認証コードが一致しません。'));
        return;
      }
      state.authenticated = true;
      go(state.profile ? state.afterLogin || 'discover' : 'profile');
      break;
    case 'profileForm':
      if (profileStep === 0) {
        state.nickname = values.get('nickname').trim() || 'Mio';
        profileStep = 1;
        render();
      } else if (profileStep === 1) {
        state.language = values.get('language');
        profileStep = 2;
        render();
      } else {
        state.interest = values.get('interest');
        state.profile = true;
        profileStep = 0;
        const destination = state.afterLogin || 'discover';
        state.afterLogin = null;
        go(destination);
      }
      break;
    case 'chatForm': {
      const message = values.get('message').trim();
      if (!message) return;
      if (selectedChat === 'current') {
        if (!canChat()) return;
        state.messages.push(message);
      } else {
        state.sampleMessages ||= {};
        state.sampleMessages[selectedChat] ||= [];
        state.sampleMessages[selectedChat].push(message);
      }
      render();
      document.querySelector('.conversation-compose input')?.focus();
      break;
    }
    case 'reportForm':
      toast(t('데모 문의 접수 완료 · 실제 전송되지 않습니다.', 'デモ報告完了 · 実際には送信されません。'));
      go('my');
      break;
  }
});

window.addEventListener('hashchange', () => {
  const r = location.hash.slice(1) || 'discover';
  if (r !== route) {
    route = r;
    render();
    window.scrollTo(0, 0);
  }
});

if (live) void restoreAccount();
else render();

if (route === 'discover' && !returningByEmail) playSplash($('#app'), appContent);
