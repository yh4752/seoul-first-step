const seoul = 'Asia/Seoul';
const dayFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: seoul, dateStyle: 'short' });
const timeFormat = new Intl.DateTimeFormat('en-GB', { timeZone: seoul, hour: '2-digit', minute: '2-digit' });
const isoDay = date => date.toISOString().slice(0, 10);
const utcDay = date => new Date(date + 'T00:00:00Z');
const localize = (lang, ko, ja) => (lang === 'ja' ? ja : ko);
const formatWon = amount => `₩${Number(amount || 0).toLocaleString('en-US')}`;
const esc = value =>
  String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[character]));

export const seoulDay = (instant = Date.now()) => dayFormat.format(new Date(instant));
export const monthOf = day => day.slice(0, 7) + '-01';

export function monthOffset(month, offset) {
  const date = utcDay(month);
  date.setUTCMonth(date.getUTCMonth() + offset);
  return isoDay(date);
}

export function slotDay(slot) {
  return seoulDay(new Date(slot.starts_at));
}

export function slotTime(instant) {
  return timeFormat.format(new Date(instant));
}

export function formatBookingDay(day, lang) {
  const date = utcDay(day);
  return Number.isFinite(date.getTime())
    ? new Intl.DateTimeFormat(lang, { dateStyle: 'full', timeZone: 'UTC' }).format(date)
    : day;
}

export function bookingHasStarted(row) {
  return Date.parse(`${row.date}T${row.time}+09:00`) <= Date.now();
}

const OPERATIONAL_SCHEDULES = {
  bakery: {
    times: ['11:30', '15:00'],
    durationMin: 60,
    slotSeats: { '11:30': 2, '15:00': 4 },
    place: ['망원역 2번 출구 앞', '望遠駅 2番出口前'],
  },
  noodle: {
    times: ['11:30', '13:00', '17:30'],
    durationMin: 60,
    slotSeats: { '11:30': 3, '13:00': 2, '17:30': 4 },
    place: ['종로3가역 4번 출구 앞', '鍾路3街駅 4番出口前'],
  },
  meal: {
    times: ['12:00', '13:30', '18:00'],
    durationMin: 60,
    slotSeats: { '12:00': 2, '13:30': 4, '18:00': 3 },
    place: ['합정역 8번 출구 앞', '合井駅 8番出口前'],
  },
  pc: {
    times: ['11:30', '13:30', '15:30', '18:30'],
    durationMin: 90,
    slotSeats: { '11:30': 3, '13:30': 2, '15:30': 4, '18:30': 2 },
    place: ['홍대입구역 3번 출구 앞', '弘大入口駅 3番出口前'],
  },
  market: {
    times: ['11:30', '14:30', '17:30'],
    durationMin: 90,
    slotSeats: { '11:30': 3, '14:30': 2, '17:30': 4 },
    place: ['망원시장 정문 입구', '望遠市場 正門入口'],
  },
  key: {
    times: ['13:00', '16:00'],
    durationMin: 90,
    slotSeats: { '13:00': 2, '16:00': 4 },
    place: ['동대문역 9번 출구 앞', '東大門駅 9番出口前'],
  },
  beads: {
    times: ['13:30', '16:30'],
    durationMin: 90,
    slotSeats: { '13:30': 3, '16:30': 4 },
    place: ['동대문역 9번 출구 앞', '東大門駅 9番出口前'],
  },
  pottery: {
    times: ['14:00', '17:30'],
    durationMin: 120,
    slotSeats: { '14:00': 1, '17:30': 4 },
    place: ['성수역 3번 출구 앞', '聖水駅 3番出口前'],
  },
};

function addMinutesIso(day, hhmm, durationMin) {
  const [h, m] = hhmm.split(':').map(Number);
  const total = h * 60 + m + durationMin;
  const endH = String(Math.floor(total / 60)).padStart(2, '0');
  const endM = String(total % 60).padStart(2, '0');
  return `${day}T${endH}:${endM}:00+09:00`;
}

export function demoSlots(experienceId, month, bookings = []) {
  const config = OPERATIONAL_SCHEDULES[experienceId];
  if (!config) return [];

  const today = utcDay(seoulDay());
  const [meeting_place, meeting_place_ja] = config.place;
  // Generate realistic open dates across the current and next month
  const offsets = [1, 2, 4, 6, 8, 11, 14, 17, 20, 24, 28, 32, 36, 41];
  return offsets.flatMap((offset, dayIdx) => {
    const date = new Date(today);
    date.setUTCDate(date.getUTCDate() + offset);
    const day = isoDay(date);
    if (monthOf(day) !== month) return [];
    return config.times.map((hhmm, slotIdx) => {
      const id = `${experienceId}-${day}-${hhmm.replace(':', '')}`;
      const baseSeats = config.slotSeats[hhmm] ?? 3;
      // Vary one later day slot slightly while keeping first open day matching spec demo seats
      const initialSeats = dayIdx === 0 ? baseSeats : (dayIdx + slotIdx) % 5 === 4 ? 0 : Math.min(4, Math.max(1, ((baseSeats + dayIdx) % 4) + 1));
      const confirmed = bookings
        .filter(row => row.slotId === id && row.status === 'confirmed')
        .reduce((sum, row) => sum + Number(row.people || 0), 0);
      return {
        id,
        meeting_place,
        meeting_place_ja,
        capacity: 4,
        remaining: Math.max(0, initialSeats - confirmed),
        starts_at: `${day}T${hhmm}:00+09:00`,
        ends_at: addMinutesIso(day, hhmm, config.durationMin),
      };
    });
  });
}

function renderDays({ month, date, people, slots }, lang) {
  const firstDay = utcDay(month).getUTCDay();
  const end = new Date(utcDay(monthOffset(month, 1)).getTime() - 1).getUTCDate();
  const weekdays = lang === 'ja' ? ['日', '月', '火', '水', '木', '金', '土'] : ['일', '월', '화', '수', '목', '금', '토'];
  const byDay = new Map();
  for (const slot of slots ?? []) {
    const key = slotDay(slot);
    const existing = byDay.get(key) ?? [];
    existing.push(slot);
    byDay.set(key, existing);
  }

  const days = Array.from({ length: end }, (_, index) => {
    const number = index + 1;
    const day = month.slice(0, 8) + String(number).padStart(2, '0');
    const sessions = byDay.get(day);
    const available = sessions?.some(slot => slot.remaining >= people);
    const status = available
      ? localize(lang, '예약 가능', '予約可')
      : sessions
        ? localize(lang, '마감', '満席')
        : localize(lang, '일정 없음', '開催なし');
    const tag = sessions ? `<span class="booking-day-mark ${available ? 'has-space' : 'is-full'}" aria-hidden="true"></span>` : '';
    return `<button type="button" id="booking-day-${day}" class="booking-day" data-booking-action="day" data-value="${day}"
      aria-label="${esc(formatBookingDay(day, lang))} ${status}" aria-pressed="${date === day}"${sessions ? '' : ' disabled'}>${number}${tag}</button>`;
  });
  return `<div class="booking-days">${weekdays.map(day => `<span class="booking-weekday">${day}</span>`).join('')}
    ${'<span aria-hidden="true"></span>'.repeat(firstDay)}${days.join('')}</div>`;
}

export function bookingCalendar(draft, lang, accountStep, sending, experience) {
  const { month, date, slotId, people, slots, error } = draft;
  const label = new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(utcDay(month));
  const sessions = slots?.filter(slot => slotDay(slot) === date) ?? [];
  const selected = sessions.find(slot => slot.id === slotId && slot.remaining >= people);
  const tr = (ko, ja) => localize(lang, ko, ja);
  const unitPrice = experience?.price || 0;
  const totalPrice = unitPrice * Number(people || 1);
  const includedText = experience?.included ? experience.included[lang === 'ja' ? 1 : 0] : '';

  const submitLabel = {
    login: tr(`로그인하고 ${formatWon(totalPrice)} 예약 신청`, `ログインして ${formatWon(totalPrice)} で予約申込`),
    profile: tr(`프로필 설정하고 ${formatWon(totalPrice)} 예약 신청`, `プロフィール設定して ${formatWon(totalPrice)} で予約申込`),
    book: tr(`${formatWon(totalPrice)} 예약 신청하기`, `${formatWon(totalPrice)} で予約を申し込む`),
  }[accountStep];

  const times = sessions
    .map(slot => {
      const available = slot.remaining >= people;
      const cap = slot.capacity || 4;
      const detail = !slot.remaining
        ? tr('마감', '満席')
        : tr(`잔여 ${slot.remaining}/${cap}자리`, `残り${slot.remaining}席`);
      return `<button type="button" id="booking-slot-${esc(slot.id)}" class="booking-time" data-booking-action="slot" data-value="${esc(slot.id)}"
        aria-pressed="${slotId === slot.id}"${available ? '' : ' disabled'}>
        <strong>${slotTime(slot.starts_at)}–${slotTime(slot.ends_at)}</strong><span>${detail}</span></button>`;
    })
    .join('');

  return `<form id="bookingForm" class="booking-flow">
    <div class="booking-calendar">
      <div class="booking-month">
        <button type="button" id="booking-prev" data-booking-action="month" data-value="-1" aria-label="${tr('이전 달', '前の月')}"${month <= monthOf(seoulDay()) ? ' disabled' : ''}>‹</button>
        <h2 aria-live="polite">${esc(label)}</h2>
        <button type="button" id="booking-next" data-booking-action="month" data-value="1" aria-label="${tr('다음 달', '次の月')}">›</button>
      </div>
      ${renderDays(draft, lang)}
      <p class="booking-legend"><span><i class="booking-day-mark has-space" aria-hidden="true"></i>${tr('예약 가능', '予約可')}</span><span><i class="booking-day-mark is-full" aria-hidden="true"></i>${tr('마감', '満席')}</span></p>
    </div>
    ${
      error
        ? `<p class="booking-feedback" role="status">${tr('일정을 불러오지 못했어요.', '日程を読み込めませんでした。')}</p><button class="secondary" type="button" data-booking-action="retry">${tr('다시 시도', '再試行')}</button>`
        : !slots
          ? `<p class="booking-feedback" role="status">${tr('일정을 불러오고 있어요.', '日程を読み込んでいます。')}</p>`
          : !slots.length
            ? `<p class="booking-feedback" role="status">${tr('이번 달에 열린 일정이 없어요. 다른 달을 확인해 주세요.', '今月は開催予定がありません。別の月をご確認ください。')}</p>`
            : ''
    }
    ${
      sessions.length
        ? `<div class="booking-sessions">
      <div class="booking-session-heading">
        <h2>${esc(formatBookingDay(date, lang))}</h2>
        <label for="booking-people">${tr('인원 (최대 4명)', '人数（最大4名）')}</label>
        <select id="booking-people" name="people">
          ${[1, 2, 3, 4]
            .map(n => `<option value="${n}"${people === n ? ' selected' : ''}>${tr(`${n}명`, `${n}名`)}</option>`)
            .join('')}
        </select>
      </div>
      ${times}
      ${
        sessions.some(slot => slot.remaining >= people)
          ? ''
          : `<p class="booking-feedback" role="status">${tr('선택한 인원으로 예약 가능한 회차가 없어요. 다른 인원이나 날짜를 선택해 주세요.', '選択した人数で予約できる回がありません。別の人数または日付を選んでください。')}</p>`
      }
    </div>`
        : ''
    }
    ${
      unitPrice
        ? `<div class="panel apply-price-box" aria-live="polite">
      <div class="plan-row"><span>${tr('1인 참가비 × 인원', '1名参加費 × 人数')}</span><strong>${formatWon(unitPrice)} × ${people}${tr('명', '名')}</strong></div>
      ${includedText ? `<div class="plan-row"><span>${tr('기본 포함 항목', '含まれるもの')}</span><strong>${esc(includedText)}</strong></div>` : ''}
      <div class="plan-row apply-total-row"><span>${tr('총 예상 결제액', '合計お支払い予定額')}</span><strong class="apply-total-price">${formatWon(totalPrice)}</strong></div>
    </div>`
        : ''
    }
    <p class="notice" style="margin:0">${tr('참가비에 한국인 진행자 동행과 기본 항목이 포함됩니다. 추가 주문·추가 재료·도자기 배송비는 별도 안내됩니다.', '参加費には韓国人ホストの同行と基本項目が含まれます。追加注文・追加材料・配送費は別途ご案内します。')}</p>
    <button id="booking-submit" class="primary wide" type="submit"${!selected || sending ? ' disabled' : ''}>${sending ? tr('신청 중…', '申請中…') : submitLabel}</button>
  </form>`;
}

export function paymentPreview(booking, experience, lang, complete) {
  const tr = (ko, ja) => localize(lang, ko, ja);
  const experienceTitle = experience?.title ? experience.title[lang === 'ja' ? 1 : 0] : tr('체험', '体験');
  const unitPrice = experience?.price || booking.unitPrice || 29000;
  const totalAmount = formatWon(unitPrice * Number(booking.people || 1));
  const includedText = experience?.included ? experience.included[lang === 'ja' ? 1 : 0] : '';
  return `<section class="screen narrow booking-screen">
    <button class="back" data-go="applications">${tr('신청·예약 내역', '申請・予約履歴')}</button>
    <p class="booking-demo-label">${tr('결제 데모', '決済デモ')}</p>
    <h1 aria-live="polite">${complete ? tr('모의 결제 완료', '模擬決済が完了しました') : tr('결제 금액 확인', 'お支払い金額の確認')}</h1>
    <div class="booking-ticket"><span class="booking-status confirmed">${tr('예약 확정', '予約確定')}</span>
      <h2>${esc(experienceTitle)}</h2>
      <p>${esc(formatBookingDay(booking.date, lang))} · ${esc(booking.time.slice(0, 5))} · ${tr(`${booking.people}명`, `${booking.people}名`)}</p>
      ${includedText ? `<p style="margin-top:4px">${tr('포함', '含む')}: ${esc(includedText)}</p>` : ''}
    </div>
    <dl class="booking-costs">
      <div><dt>${tr(`참가비 (${formatWon(unitPrice)} × ${booking.people}명)`, `参加費（${formatWon(unitPrice)} × ${booking.people}名）`)}</dt><dd>${esc(totalAmount)}</dd></div>
      <div style="margin-top:6px"><dt>${tr('실제 청구 금액 (데모)', '実際の請求額（デモ）')}</dt><dd>₩0</dd></div>
    </dl>
    <p class="booking-feedback">${tr('참가비에 한국인 진행자 동행과 기본 항목이 포함됩니다. 추가 주문·추가 재료·도자기 배송비는 별도 안내됩니다.', '参加費には韓国人ホストの同行と基本項目が含まれます。追加注文・追加材料・配送費は別途ご案内します。')}</p>
    ${
      complete
        ? `<button class="primary wide" data-go="applications">${tr('신청·예약 내역 보기', '申請・予約履歴を見る')}</button>`
        : `<button class="primary wide" data-booking-action="pay">${tr(`${totalAmount} 모의 결제하기`, `${totalAmount} で模擬決済を試す`)}</button>`
    }
  </section>`;
}
